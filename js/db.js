import { CACHE_SECONDS, SCORE_BUCKET } from "./upload-prepared.js";
import { compareMasses, liturgicalDayKey, todayIso } from "./format.js";
import { getLocale } from "./i18n.js";
import { comparePages } from "./pages.js";
import { liturgyFields, needsLiturgyRefresh, occurrenceDates, occurrenceWindow } from "./recurrence.js";
import { isMissingRelation } from "./errors.js";
import { playedEntries } from "./played.js";
import { sortedParts } from "./music-parts.js";

export { isMissingRelation };

export const SIGNED_URL_SECONDS = 300;
export const SEARCH_PAGE_SIZE = 50;

const SCORE_FIELDS =
  "id,title,composer_name,provisional_title,status,created_at,last_edited_at," +
  "composition_year,composition_year_approx,period_code,key_tonic,key_mode,key_text,note,thumbnail_path," +
  "publisher,edition,scorebook,scorebook_page,physical_location,external_url,duration_seconds,difficulty";
// Optional Score information (PRD RIGHT-001): typed text is trimmed (blank = none); the others are kept as given.
const SCORE_TEXT_FIELDS = ["key_text", "note", "publisher", "edition", "scorebook", "scorebook_page", "physical_location", "external_url"];
const SCORE_VALUE_FIELDS = [
  "composition_year", "composition_year_approx", "period_code", "key_tonic", "key_mode", "duration_seconds", "difficulty"
];
const FILE_FIELDS = "id,storage_path,mime_type,byte_size,original_filename,page_no,created_at";
const OBSERVANCE_FIELDS =
  "id,calendar_date,sort_order,name_ko,name_en,name_la,season_code,color_code,rank_code,source_url,verification_status";
const MASS_OBSERVANCE = "observance:liturgical_observances(name_ko,name_en)";

function codedError(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

async function run(query) {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

function normalizeName(value) {
  const text = String(value ?? "").trim();
  return text ? text : null;
}

function sortFiles(score) {
  if (Array.isArray(score?.score_files)) score.score_files.sort(comparePages);
  return score;
}

function optionalScoreFields(fields) {
  const patch = {};
  for (const name of SCORE_VALUE_FIELDS) {
    if (name in fields) patch[name] = fields[name] ?? null;
  }
  for (const name of SCORE_TEXT_FIELDS) {
    if (name in fields) patch[name] = normalizeName(fields[name]);
  }
  return patch;
}

export function createDb(supabase) {
  let rolesCache = null;

  async function roles() {
    if (!rolesCache) {
      rolesCache = await run(
        supabase.from("liturgical_roles").select("id,code,slot_no,name_ko,name_la,name_en").order("slot_no")
      );
    }
    return rolesCache;
  }

  function observancesBetween(from, to) {
    return run(
      supabase
        .from("liturgical_observances")
        .select(OBSERVANCE_FIELDS)
        .eq("calendar_code", "KR")
        .gte("calendar_date", from)
        .lte("calendar_date", to)
        .order("calendar_date")
        .order("sort_order")
    );
  }

  function massDatesBetween(from, to) {
    return run(supabase.from("mass_events").select("id,local_date").gte("local_date", from).lte("local_date", to));
  }

  async function massesOn(date) {
    const rows = await run(
      supabase
        .from("mass_events")
        .select(
          "id,local_date,start_time,title,celebration_name,season_code,color_code,liturgy_source,venue_name,status,created_at," +
            `${MASS_OBSERVANCE},mass_music_slots(id,mass_music_entries(id))`
        )
        .eq("local_date", date)
    );
    return rows.sort(compareMasses);
  }

  async function mass(id) {
    const row = await run(
      supabase
        .from("mass_events")
        .select(
          `*,${MASS_OBSERVANCE},mass_music_slots(id,role_id,display_name,sort_order,` +
            `mass_music_entries(id,sort_order,created_at,owned_score_id,not_played_at,note,` +
            `owned_scores(${SCORE_FIELDS},score_files(${FILE_FIELDS}))))`
        )
        .eq("id", id)
        .maybeSingle()
    );
    if (!row) return null;
    for (const slot of row.mass_music_slots ?? []) {
      slot.mass_music_entries ??= [];
      slot.mass_music_entries.sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
      slot.mass_music_entries.forEach((entry) => sortFiles(entry.owned_scores));
    }
    return row;
  }

  // items come in the official order; their place becomes sort_order (1, 2, 3 ...).
  async function createMass(fields, items) {
    const created = await run(supabase.from("mass_events").insert(fields).select("id").single());
    if (items.length) {
      try {
        await run(
          supabase.from("mass_music_slots").insert(
            items.map((item, index) => ({
              mass_event_id: created.id,
              role_id: item.role_id,
              display_name: normalizeName(item.display_name),
              sort_order: item.sort_order ?? index + 1
            }))
          )
        );
      } catch (error) {
        await supabase.from("mass_events").delete().eq("id", created.id);
        throw error;
      }
    }
    return created.id;
  }

  function updateMass(id, fields) {
    return run(supabase.from("mass_events").update(fields).eq("id", id));
  }

  function deleteMass(id) {
    return run(supabase.from("mass_events").delete().eq("id", id));
  }

  async function forgetOccurrence(mass) {
    if (mass?.series_id) {
      const { error } = await supabase.from("mass_series_skips").insert({
        series_id: mass.series_id,
        skip_date: mass.local_date
      });
      if (error && error.code !== "23505" && !isMissingRelation(error)) throw error;
    }
    await deleteMass(mass.id);
  }

  function seriesRows() {
    return run(
      supabase
        .from("mass_series")
        .select("id,title,start_time,venue_name,venue_id,layout_id,weekday,interval_weeks,starts_on,ends_on")
    );
  }

  async function series(id) {
    if (!id) return null;
    try {
      return await run(supabase.from("mass_series").select("*").eq("id", id).maybeSingle());
    } catch (error) {
      if (isMissingRelation(error)) return null;
      throw error;
    }
  }

  function createSeries(fields) {
    return run(supabase.from("mass_series").insert(fields).select("id").single());
  }

  function updateSeries(id, fields) {
    return run(supabase.from("mass_series").update(fields).eq("id", id));
  }

  function deleteSeries(id) {
    return run(supabase.from("mass_series").delete().eq("id", id));
  }

  async function usedVenues() {
    const names = new Set();
    const masses = await run(supabase.from("mass_events").select("venue_name").limit(300));
    for (const row of masses) if (row.venue_name?.trim()) names.add(row.venue_name.trim());
    try {
      const seriesVenues = await run(supabase.from("mass_series").select("venue_name").limit(300));
      for (const row of seriesVenues) if (row.venue_name?.trim()) names.add(row.venue_name.trim());
    } catch (error) {
      if (!isMissingRelation(error)) throw error;
    }
    return [...names].sort((a, b) => a.localeCompare(b, "ko"));
  }

  async function ensureOccurrences(rangeFrom, rangeTo) {
    const today = todayIso();
    const range = occurrenceWindow(rangeFrom, rangeTo, today);
    if (!range) return;
    const { from, to } = range;
    let series;
    try {
      series = await seriesRows();
    } catch (error) {
      if (isMissingRelation(error)) return;
      throw error;
    }
    const active = series.filter((item) => !item.ends_on || item.ends_on >= from);
    if (!active.length) return;

    const [observances, skips, layoutRows] = await Promise.all([
      observancesBetween(from, to),
      run(supabase.from("mass_series_skips").select("series_id,skip_date").gte("skip_date", from).lte("skip_date", to)),
      layouts(),
      roles() // for the official order of items saved before there was a personal order
    ]);
    const observanceByDate = new Map();
    for (const row of observances) if (!observanceByDate.has(row.calendar_date)) observanceByDate.set(row.calendar_date, row);
    const skipSet = new Set(skips.map((row) => `${row.series_id}:${row.skip_date}`));
    const layoutById = new Map(layoutRows.map((layout) => [layout.id, layout]));

    for (const item of active) {
      const existing = await run(
        supabase
          .from("mass_events")
          .select("id,local_date,liturgy_source,series_locked")
          .eq("series_id", item.id)
          .gte("local_date", from)
          .lte("local_date", to)
      );
      for (const row of existing) {
        const observance = observanceByDate.get(row.local_date);
        if (observance && needsLiturgyRefresh(row, today)) await updateMass(row.id, liturgyFields(observance));
      }
      const dates = occurrenceDates(item, from, to).filter((date) => !skipSet.has(`${item.id}:${date}`));
      if (!dates.length) continue;
      const have = new Set(existing.map((row) => row.local_date));
      const slots = layoutItemsInOrder(layoutById.get(item.layout_id)).map((slot, index) => ({
        role_id: slot.role_id,
        display_name: slot.display_name,
        sort_order: index + 1
      }));
      for (const date of dates) {
        if (have.has(date)) continue;
        try {
          await createMass(
            {
              local_date: date,
              title: item.title,
              start_time: item.start_time,
              venue_name: item.venue_name,
              venue_id: item.venue_id ?? null,
              layout_id: item.layout_id,
              notes: null,
              series_id: item.id,
              series_locked: false,
              ...liturgyFields(observanceByDate.get(date) ?? null)
            },
            slots
          );
        } catch (error) {
          if (error?.code !== "23505") throw error;
        }
      }
    }
  }

  // fromDate null = every date of the series, past included. Dates edited with "This Mass only" stay as they are.
  async function syncSeriesMasses(seriesId, fromDate, patch, layoutItems) {
    let query = supabase
      .from("mass_events")
      .select("id,mass_music_slots(id,role_id,display_name,sort_order,mass_music_entries(id))")
      .eq("series_id", seriesId)
      .eq("series_locked", false);
    if (fromDate) query = query.gte("local_date", fromDate);
    const rows = await run(query);
    for (const row of rows) {
      await updateMass(row.id, patch);
      const linked = (row.mass_music_slots ?? []).some((slot) => (slot.mass_music_entries ?? []).length);
      if (!linked && layoutItems) await saveSlots(row.id, layoutItems, row.mass_music_slots ?? []);
    }
  }

  async function seriesMasses(seriesId, { from = null } = {}) {
    let query = supabase
      .from("mass_events")
      .select(
        "id,local_date,start_time,title,status,series_locked,created_at," +
          "mass_music_slots(id,mass_music_entries(id,not_played_at,performance_confirmations(id)))"
      )
      .eq("series_id", seriesId);
    if (from) query = query.gte("local_date", from);
    const rows = await run(query);
    const today = todayIso();
    return rows
      .map((row) => {
        const entries = (row.mass_music_slots ?? []).flatMap((slot) => slot.mass_music_entries ?? []);
        return {
          id: row.id,
          local_date: row.local_date,
          start_time: row.start_time,
          title: row.title,
          created_at: row.created_at,
          series_locked: Boolean(row.series_locked),
          linked: entries.length > 0,
          played: playedEntries(row, today).length,
          recorded: entries.some((entry) => (entry.performance_confirmations ?? []).length > 0)
        };
      })
      .sort((a, b) => a.local_date.localeCompare(b.local_date) || compareMasses(a, b));
  }

  async function deleteMasses(ids) {
    for (let index = 0; index < ids.length; index += 50) {
      await run(supabase.from("mass_events").delete().in("id", ids.slice(index, index + 50)));
    }
  }

  // Remember the dates so a later weekday change does not recreate them.
  async function forgetOccurrences(seriesId, masses) {
    const targets = (masses ?? []).filter((item) => item?.id);
    for (const item of targets) {
      if (seriesId && item.local_date) {
        const { error } = await supabase.from("mass_series_skips").insert({
          series_id: seriesId,
          skip_date: item.local_date
        });
        if (error && error.code !== "23505" && !isMissingRelation(error)) throw error;
      }
    }
    await deleteMasses(targets.map((item) => item.id));
  }

  // wanted: the Missa's Music Parts in the official order. Items with linked scores are never removed.
  async function saveSlots(massId, wanted, existing) {
    wanted = wanted.map((item, index) => ({ ...item, sort_order: item.sort_order ?? index + 1 }));
    const wantedByRole = new Map(wanted.map((item) => [item.role_id, item]));
    const removals = existing.filter((slot) => !wantedByRole.has(slot.role_id));
    if (removals.length) {
      const linked = await run(
        supabase
          .from("mass_music_entries")
          .select("id")
          .in("mass_music_slot_id", removals.map((slot) => slot.id))
          .limit(1)
      );
      if (linked.length) throw codedError("slot_has_entries");
      await run(supabase.from("mass_music_slots").delete().in("id", removals.map((slot) => slot.id)));
    }
    const additions = wanted.filter((item) => !existing.some((slot) => slot.role_id === item.role_id));
    if (additions.length) {
      await run(
        supabase.from("mass_music_slots").insert(
          additions.map((item) => ({
            mass_event_id: massId,
            role_id: item.role_id,
            display_name: normalizeName(item.display_name),
            sort_order: item.sort_order
          }))
        )
      );
    }
    for (const slot of existing) {
      const item = wantedByRole.get(slot.role_id);
      if (!item) continue;
      const patch = {};
      const nextName = normalizeName(item.display_name);
      if (nextName !== (slot.display_name ?? null)) patch.display_name = nextName;
      if (item.sort_order !== (slot.sort_order ?? 0)) patch.sort_order = item.sort_order;
      if (Object.keys(patch).length) await run(supabase.from("mass_music_slots").update(patch).eq("id", slot.id));
    }
  }

  // A saved selection's items in the official order.
  function layoutItemsInOrder(layout) {
    return sortedParts(layout?.user_mass_layout_items, new Map((rolesCache ?? []).map((role) => [role.id, role])));
  }

  function layouts() {
    return run(
      supabase
        .from("user_mass_layouts")
        .select("id,name,created_at,updated_at,user_mass_layout_items(id,role_id,display_name,sort_order)")
        .order("name")
    );
  }

  async function createLayout(name, items) {
    const created = await run(supabase.from("user_mass_layouts").insert({ name: name.trim() }).select("id").single());
    if (items.length) {
      try {
        await run(
          supabase.from("user_mass_layout_items").insert(
            items.map((item, index) => ({
              layout_id: created.id,
              role_id: item.role_id,
              display_name: normalizeName(item.display_name),
              sort_order: item.sort_order ?? index + 1
            }))
          )
        );
      } catch (error) {
        await supabase.from("user_mass_layouts").delete().eq("id", created.id);
        throw error;
      }
    }
    return created.id;
  }

  async function updateLayout(layout, name, items) {
    if (name.trim() !== layout.name) {
      await run(supabase.from("user_mass_layouts").update({ name: name.trim() }).eq("id", layout.id));
    }
    const existing = layout.user_mass_layout_items ?? [];
    items = items.map((item, index) => ({ ...item, sort_order: item.sort_order ?? index + 1 }));
    const wantedByRole = new Map(items.map((item) => [item.role_id, item]));
    const removals = existing.filter((item) => !wantedByRole.has(item.role_id));
    if (removals.length) {
      await run(supabase.from("user_mass_layout_items").delete().in("id", removals.map((item) => item.id)));
    }
    const additions = items.filter((item) => !existing.some((current) => current.role_id === item.role_id));
    if (additions.length) {
      await run(
        supabase.from("user_mass_layout_items").insert(
          additions.map((item) => ({
            layout_id: layout.id,
            role_id: item.role_id,
            display_name: normalizeName(item.display_name),
            sort_order: item.sort_order
          }))
        )
      );
    }
    for (const current of existing) {
      const item = wantedByRole.get(current.role_id);
      if (!item) continue;
      const patch = {};
      const nextName = normalizeName(item.display_name);
      if (nextName !== (current.display_name ?? null)) patch.display_name = nextName;
      if (item.sort_order !== (current.sort_order ?? 0)) patch.sort_order = item.sort_order;
      if (Object.keys(patch).length) await run(supabase.from("user_mass_layout_items").update(patch).eq("id", current.id));
    }
  }

  function deleteLayout(id) {
    return run(supabase.from("user_mass_layouts").delete().eq("id", id));
  }

  async function readyScores() {
    const rows = await run(
      supabase
        .from("owned_scores")
        .select(`${SCORE_FIELDS},score_files(${FILE_FIELDS}),mass_music_entries(id)`)
        .eq("status", "ready")
        .order("created_at", { ascending: false })
    );
    return rows.map(sortFiles);
  }

  async function score(id) {
    const row = await run(
      supabase
        .from("owned_scores")
        .select(`${SCORE_FIELDS},score_files(${FILE_FIELDS}),mass_music_entries(id)`)
        .eq("id", id)
        .maybeSingle()
    );
    return row ? sortFiles(row) : null;
  }

  // "Save Score Information Only" (PRD RIGHT-001): a ready Score with no file. Nothing is stored in Storage.
  async function createInfoScore(fields) {
    const title = normalizeName(fields.title);
    if (!title) throw codedError("title_required");
    const created = await run(
      supabase
        .from("owned_scores")
        .insert({
          ...optionalScoreFields(fields),
          title,
          composer_name: normalizeName(fields.composer_name),
          provisional_title: title,
          status: "ready"
        })
        .select("id")
        .single()
    );
    return created.id;
  }

  function scoreUsage(scoreId) {
    return run(
      supabase
        .from("mass_music_entries")
        .select("id,mass_music_slots(id,role_id,display_name,mass_events(id,local_date,start_time,title))")
        .eq("owned_score_id", scoreId)
    );
  }

  function updateScore(id, fields) {
    const patch = {
      title: normalizeName(fields.title),
      composer_name: normalizeName(fields.composer_name),
      ...optionalScoreFields(fields)
    };
    return run(supabase.from("owned_scores").update(patch).eq("id", id));
  }

  async function deleteScore(score) {
    const paths = (score.score_files ?? []).map((file) => file.storage_path);
    if (score.thumbnail_path) paths.push(score.thumbnail_path);
    await run(supabase.from("owned_scores").delete().eq("id", score.id));
    if (paths.length) {
      // A failure here leaves an unreferenced file; cleanupOrphans() retries later.
      await supabase.storage.from(SCORE_BUCKET).remove(paths);
    }
  }

  async function linkScore(slotId, scoreId) {
    const last = await run(
      supabase
        .from("mass_music_entries")
        .select("sort_order")
        .eq("mass_music_slot_id", slotId)
        .order("sort_order", { ascending: false })
        .limit(1)
    );
    const sortOrder = last.length ? last[0].sort_order + 1 : 0;
    return run(
      supabase.from("mass_music_entries").insert({ mass_music_slot_id: slotId, owned_score_id: scoreId, sort_order: sortOrder })
    );
  }

  function unlink(entryId) {
    return run(supabase.from("mass_music_entries").delete().eq("id", entryId));
  }

  async function signedUrl(path) {
    const { data, error } = await supabase.storage.from(SCORE_BUCKET).createSignedUrl(path, SIGNED_URL_SECONDS);
    if (error) throw error;
    return data.signedUrl;
  }

  // One-time backfill for a Score saved before thumbnails existed: stores a small image and its path only.
  async function addThumbnail(score, thumb, ownerId) {
    const path = `${ownerId}/${score.id}/thumb-${crypto.randomUUID()}.${thumb.ext}`;
    const { error } = await supabase.storage
      .from(SCORE_BUCKET)
      .upload(path, thumb.blob, { contentType: thumb.mime, cacheControl: CACHE_SECONDS, upsert: false });
    if (error) throw error;
    const { error: updateError } = await supabase.from("owned_scores").update({ thumbnail_path: path }).eq("id", score.id);
    if (updateError) {
      await supabase.storage.from(SCORE_BUCKET).remove([path]);
      throw updateError;
    }
    return path;
  }

  async function download(path) {
    const { data, error } = await supabase.storage.from(SCORE_BUCKET).download(path);
    if (error) throw error;
    return data;
  }

  async function scoreFiles(scoreId) {
    const rows = await run(supabase.from("score_files").select(FILE_FIELDS).eq("owned_score_id", scoreId));
    return rows.sort(comparePages);
  }

  async function setPageNumbers(changes) {
    for (const change of changes) {
      await run(supabase.from("score_files").update({ page_no: change.page_no }).eq("id", change.id));
    }
  }

  // Record first: the storage delete policy only allows files no record points to.
  async function removeScoreFiles(files) {
    if (!files.length) return;
    await run(supabase.from("score_files").delete().in("id", files.map((file) => file.id)));
    await supabase.storage.from(SCORE_BUCKET).remove(files.map((file) => file.storage_path));
  }

  // ---- Played songs (decision D1): only songs that were not played are stored.
  function setNotPlayed(entryId, notPlayed) {
    return run(
      supabase
        .from("mass_music_entries")
        .update({ not_played_at: notPlayed ? new Date().toISOString() : null })
        .eq("id", entryId)
    );
  }

  function setEntryNote(entryId, note) {
    return run(supabase.from("mass_music_entries").update({ note: normalizeName(note) }).eq("id", entryId));
  }

  function scorePerformances(scoreId) {
    return run(
      supabase
        .from("performed_entries")
        .select("entry_id,mass_event_id,local_date,start_time,role_id,part_display_name,venue_label,note")
        .eq("owned_score_id", scoreId)
        .order("local_date")
        .order("start_time", { nullsFirst: true })
    );
  }

  function performanceNotes(scoreIds) {
    if (!scoreIds.length) return Promise.resolve([]);
    return run(
      supabase
        .from("performed_entries")
        .select("entry_id,owned_score_id,local_date,note")
        .in("owned_score_id", scoreIds)
        .not("note", "is", null)
        .order("local_date", { ascending: false })
        .limit(500)
    );
  }

  // ---- My Places (decision D3)
  const VENUE_FIELDS = "id,name,layout_id,created_at";

  async function venues() {
    try {
      const rows = await run(supabase.from("user_venues").select(VENUE_FIELDS));
      return rows.sort((a, b) => a.name.localeCompare(b.name, "ko"));
    } catch (error) {
      if (isMissingRelation(error)) return [];
      throw error;
    }
  }

  async function createVenue(name, layoutId = null) {
    const clean = normalizeName(name);
    const { data, error } = await supabase
      .from("user_venues")
      .insert({ name: clean, layout_id: layoutId })
      .select(VENUE_FIELDS)
      .single();
    if (!error) return data;
    if (error.code !== "23505") throw error;
    const found = (await venues()).find((row) => row.name.trim().toLowerCase() === clean.toLowerCase());
    if (!found) throw error;
    return found;
  }

  // Missae linked to the place show its new name too.
  async function updateVenue(venue, fields) {
    const patch = {};
    if ("name" in fields) patch.name = normalizeName(fields.name);
    if ("layout_id" in fields) patch.layout_id = fields.layout_id || null;
    await run(supabase.from("user_venues").update(patch).eq("id", venue.id));
    if (patch.name && patch.name !== venue.name) {
      await run(supabase.from("mass_events").update({ venue_name: patch.name }).eq("venue_id", venue.id));
      await run(supabase.from("mass_series").update({ venue_name: patch.name }).eq("venue_id", venue.id));
    }
  }

  // Missae keep the place name; only the link to the place goes away.
  function deleteVenue(id) {
    return run(supabase.from("user_venues").delete().eq("id", id));
  }

  // ---- Search (PRD 4.13)
  let periodsCache = null;

  async function periods() {
    if (!periodsCache) {
      periodsCache = await run(
        supabase.from("musical_periods").select("code,name_en,start_year,end_year,sort_order").order("sort_order")
      ).catch((error) => {
        if (isMissingRelation(error)) return [];
        throw error;
      });
    }
    return periodsCache;
  }

  function searchScores(filters, { sort = "title", descending = false, offset = 0 } = {}) {
    return run(
      supabase.rpc("search_scores", {
        p_filters: filters,
        p_sort: sort,
        p_descending: descending,
        p_limit: SEARCH_PAGE_SIZE,
        p_offset: offset
      })
    );
  }

  function searchHistory(filters, { descending = true, offset = 0 } = {}) {
    return run(
      supabase.rpc("search_history", {
        p_filters: filters,
        p_descending: descending,
        p_limit: SEARCH_PAGE_SIZE,
        p_offset: offset
      })
    );
  }

  async function scoreComposers() {
    const rows = await run(supabase.from("owned_scores").select("composer_name").eq("status", "ready").limit(1000));
    const names = new Map();
    for (const row of rows) {
      const name = row.composer_name?.trim();
      if (name && !names.has(name.toLowerCase())) names.set(name.toLowerCase(), name);
    }
    return [...names.values()].sort((a, b) => a.localeCompare(b, "ko"));
  }

  async function observanceNames() {
    const rows = await run(
      supabase
        .from("liturgical_observances")
        .select("name_en,name_ko,season_code,calendar_date")
        .eq("calendar_code", "KR")
        .limit(2000)
    );
    const preferKo = getLocale() === "ko";
    const names = new Map();
    for (const row of rows) {
      // Korean UI lists official Korean titles; English locale keeps name_en when present.
      const name = preferKo
        ? (row.name_ko?.trim() || row.name_en?.trim())
        : (row.name_en?.trim() || row.name_ko?.trim());
      if (!name) continue;
      const sortKey = liturgicalDayKey(row.calendar_date);
      const existing = names.get(name);
      // Earliest liturgical-year date for this title (대림 제1주일 first).
      if (!existing || sortKey < existing.sortKey) {
        names.set(name, { name, season_code: row.season_code, sortKey });
      }
    }
    return [...names.values()].sort(
      (a, b) => a.sortKey - b.sortKey || a.name.localeCompare(b.name, preferKo ? "ko" : "en")
    );
  }

  async function searchView() {
    try {
      const rows = await run(supabase.from("saved_views").select("layout_config").eq("view_type", "search").limit(1));
      return rows[0]?.layout_config ?? null;
    } catch (error) {
      if (isMissingRelation(error)) return null;
      throw error;
    }
  }

  function saveSearchView(config) {
    return run(
      supabase.from("saved_views").upsert({ view_type: "search", layout_config: config }, { onConflict: "user_id,view_type" })
    );
  }

  return {
    roles,
    observancesBetween,
    massDatesBetween,
    massesOn,
    mass,
    createMass,
    updateMass,
    deleteMass,
    forgetOccurrence,
    series,
    createSeries,
    updateSeries,
    deleteSeries,
    usedVenues,
    ensureOccurrences,
    syncSeriesMasses,
    seriesMasses,
    deleteMasses,
    forgetOccurrences,
    saveSlots,
    layouts,
    createLayout,
    updateLayout,
    deleteLayout,
    readyScores,
    score,
    createInfoScore,
    scoreUsage,
    updateScore,
    deleteScore,
    linkScore,
    unlink,
    signedUrl,
    addThumbnail,
    download,
    scoreFiles,
    setPageNumbers,
    removeScoreFiles,
    setNotPlayed,
    setEntryNote,
    scorePerformances,
    performanceNotes,
    venues,
    createVenue,
    updateVenue,
    deleteVenue,
    periods,
    searchScores,
    searchHistory,
    scoreComposers,
    observanceNames,
    searchView,
    saveSearchView
  };
}
