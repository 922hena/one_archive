import { t } from "../i18n.js";
import {
  addMonths,
  colorSwatch,
  formatLongDate,
  formatTime,
  liturgyLabel,
  massLiturgyTitle,
  monthGrid,
  observanceTitle,
  parseIsoDate,
  sundayCycleCode,
  todayIso,
  weekdayShort
} from "../format.js";
import { h, colorDot, notify, createDialog, errorMessage, sourceLink } from "../ui.js";
import { openMassForm, massTitle, liturgyLine, liturgyText, openMassPerformance } from "./mass.js";
import { linkedCount } from "../performance.js";

// Several Missae on one date: the member picks one. meta(mass) is the line under the title.
function chooseMass(masses, { title, meta, onChoose }) {
  const { body, footer, close } = createDialog(title);
  body.append(
    h("ul", { class: "plain-list" },
      masses.map((mass) =>
        h("li", {},
          h("button", {
            type: "button",
            class: "list-row is-link choose-row",
            onclick: () => {
              close();
              onChoose(mass);
            }
          },
            h("span", { class: "time num", text: formatTime(mass.start_time) || t("calendar.noTime") }),
            h("div", { class: "list-main" },
              h("strong", { translate: "no", text: massTitle(mass) }),
              h("span", { class: "meta", text: meta(mass) })
            ),
            h("span", { class: "row-chevron", "aria-hidden": "true", text: "›" })
          )
        )
      )
    )
  );
  footer.append(h("button", { type: "button", class: "ghost-button", onclick: close }, t("common.cancel")));
}

// Performance Mode for a date: only Missae with linked scores qualify. One opens at once, several are listed.
async function performDate(ctx, masses, roles) {
  const ready = masses.filter((mass) => linkedCount(mass) > 0);
  if (!ready.length) {
    notify(t("perform.noScoresOnDate"), "error");
    return;
  }
  const open = async (mass) => {
    try {
      openMassPerformance(ctx, await ctx.db.mass(mass.id), roles);
    } catch (error) {
      notify(errorMessage(error, "library.openFailed"), "error");
    }
  };
  if (ready.length === 1) {
    await open(ready[0]);
    return;
  }
  chooseMass(ready, {
    title: t("perform.chooseMass"),
    meta: (mass) => t("perform.linkedScores", { count: linkedCount(mass) }),
    onChoose: open
  });
}

// Tapping a date twice opens its Missa (one) or a list (several); a date without one just stays selected.
// The first tap selects the date and redraws the grid, so the last tap is kept here, not on the element.
const DOUBLE_TAP_MS = 450;
let lastDayTap = null;

async function openDate(ctx, iso, ids) {
  if (!ids.length) return;
  if (ids.length === 1) {
    ctx.navigate(`#/mass/${ids[0]}`);
    return;
  }
  try {
    const masses = await ctx.db.massesOn(iso);
    chooseMass(masses, {
      title: t("calendar.chooseMass"),
      meta: (mass) => {
        const slots = mass.mass_music_slots ?? [];
        const linked = slots.reduce((sum, slot) => sum + (slot.mass_music_entries?.length ?? 0), 0);
        return t("calendar.itemSummary", { items: slots.length, linked });
      },
      onChoose: (mass) => ctx.navigate(`#/mass/${mass.id}`)
    });
  } catch (error) {
    notify(errorMessage(error, "calendar.openFailed"), "error");
  }
}

function onDayTap(ctx, event, iso, ids) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
  const now = Date.now();
  const again = lastDayTap?.iso === iso && now - lastDayTap.time < DOUBLE_TAP_MS;
  lastDayTap = again ? null : { iso, time: now };
  if (!again) return;
  event.preventDefault();
  openDate(ctx, iso, ids);
}

function groupBy(rows, key) {
  const map = new Map();
  for (const row of rows) {
    const list = map.get(row[key]) ?? [];
    list.push(row);
    map.set(row[key], list);
  }
  return map;
}

// base: which screen the dates link to ("date" list screen or "home"). footer: nodes shown beside/below the grid.
export function calendarCard(ctx, { year, month, selected, today, observancesByDate, massesByDate, base = "date", footer = null, heading = null }) {
  const previous = addMonths(year, month, -1);
  const next = addMonths(year, month, 1);
  const monthLink = (target) => {
    const day = Math.min(parseIsoDate(selected).day, 28);
    return `#/${base}/${target.year}-${String(target.month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  };

  const cycle = t(`liturgy.sundayCycle.${sundayCycleCode(selected)}`);
  const titleText = heading ? t("home.calendarTitleWithCycle", { cycle }) : null;
  const title = titleText
    ? (() => {
        const el = h("h2", { class: "cal-title" });
        el.innerHTML = `<svg class="cal-title-icon tab-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>`;
        el.append(document.createTextNode(titleText));
        return el;
      })()
    : null;
  const top = h("div", { class: "cal-top" },
    h("div", { class: "cal-top-lead" },
      title,
      h("span", { class: "cal-year num", lang: "ko", text: t("format.yearTitle", { year }) })
    )
  );

  // Same 7 columns as the date grid, so the month sits exactly above Wednesday.
  const head = h("div", { class: "cal-head" },
    h("span", { class: "cal-arrows" },
      h("a", { href: monthLink(previous), class: "icon-button", "aria-label": t("calendar.previousMonth") }, "‹"),
      h("a", { href: monthLink(next), class: "icon-button", "aria-label": t("calendar.nextMonth") }, "›")
    ),
    h("h2", { class: "cal-month num", lang: "ko" },
      h("span", { class: "visually-hidden", text: `${t("format.yearTitle", { year })} ` }),
      t("format.monthOnly", { month })
    ),
    h("a", { href: `#/${base}/${today}`, class: "ghost-button cal-today" }, t("calendar.today"))
  );

  const weekdays = h("div", { class: "cal-row cal-weekdays", lang: "ko", "aria-hidden": "true" },
    [0, 1, 2, 3, 4, 5, 6].map((index) => h("span", { class: index === 0 ? "is-sunday" : "", text: weekdayShort(index) }))
  );

  const weeks = monthGrid(year, month).map((week) =>
    h("div", { class: "cal-row" },
      week.map((cell, index) => {
        const observances = observancesByDate.get(cell.iso) ?? [];
        const massIds = (massesByDate.get(cell.iso) ?? []).map((row) => row.id);
        const massCount = massIds.length;
        const classes = ["cal-day"];
        if (!cell.inMonth) classes.push("is-outside");
        if (index === 0) classes.push("is-sunday");
        if (cell.iso === selected) classes.push("is-selected");
        if (cell.iso === today) classes.push("is-today");
        const label = [
          formatLongDate(cell.iso),
          observances.map((observance) => liturgyLabel(observanceTitle(observance).text, observance.color_code)).join(", "),
          massCount ? t(massCount === 1 ? "calendar.massCountOne" : "calendar.massCount", { count: massCount }) : ""
        ].filter(Boolean).join(", ");
        return h("a", {
          href: `#/${base}/${cell.iso}`,
          class: classes.join(" "),
          "aria-label": label,
          "aria-current": cell.iso === selected ? "date" : null,
          onclick: (event) => onDayTap(ctx, event, cell.iso, massIds)
        },
          h("span", { class: "cal-num num", text: String(cell.day) }),
          h("span", { class: "cal-marks" },
            observances.length ? colorDot(observances[0].color_code, colorSwatch(observances[0].color_code)) : null,
            massCount ? h("span", { class: "cal-count num", text: String(massCount) }) : null
          )
        );
      })
    )
  );

  // cal-top (title/year) sits above both columns so TODAY starts on the month row line.
  return h("section", { class: base === "home" ? "cal-card is-home" : "cal-card", "aria-label": t("calendar.title") },
    top,
    h("div", { class: "cal-body" },
      h("div", { class: "cal-grid" }, head, weekdays, weeks, h("p", { class: "hint", text: t("calendar.legend") })),
      footer
    )
  );
}

function dayPanel(ctx, { selected, observances, masses, roles, layouts, venues }) {
  const liturgy = observances.length
    ? observances.map((observance) => liturgyLine(observanceTitle(observance), observance.color_code))
    : [liturgyLine(null, null)];

  const source = observances.find((observance) => observance.source_url);
  const list = masses.length
    ? h("ul", { class: "plain-list" },
        masses.map((mass) => {
          const slots = mass.mass_music_slots ?? [];
          const linked = slots.reduce((sum, slot) => sum + (slot.mass_music_entries?.length ?? 0), 0);
          const liturgy = massLiturgyTitle(mass);
          return h("li", {},
            h("a", { href: `#/mass/${mass.id}`, class: "list-row is-link" },
              h("span", { class: "time num", text: formatTime(mass.start_time) || t("calendar.noTime") }),
              h("div", { class: "list-main" },
                h("strong", { translate: "no", text: massTitle(mass) }),
                h("span", { class: "meta" },
                  [
                    liturgy.text ? liturgyText(liturgy, mass.color_code) : t("liturgy.unknown"),
                    mass.venue_name ? h("span", { translate: "no", text: mass.venue_name }) : null,
                    mass.status && mass.status !== "planned" ? t(`mass.status.${mass.status}`) : null
                  ].filter(Boolean).flatMap((part, index) => (index ? [" · ", part] : [part]))
                )
              ),
              h("span", { class: "meta num", text: t("calendar.itemSummary", { items: slots.length, linked }) }),
              h("span", { class: "row-chevron", "aria-hidden": "true", text: "›" })
            )
          );
        })
      )
    : null;

  return h("section", { class: "day-panel" },
    h("h2", { class: "date-title num", lang: "ko", text: formatLongDate(selected) }),
    liturgy,
    source
      ? h("p", { class: "source" },
          t("liturgy.sourcePrefix"), " ",
          sourceLink(source.source_url, t("liturgy.sourceName"))
        )
      : null,
    h("div", { class: "section-bar" },
      h("h2", { text: t("calendar.massesHead") }),
      h("div", { class: "section-actions" },
        h("a", { href: "#/layouts", class: "ghost-button" }, t("calendar.layoutLink")),
        h("button", { type: "button", class: "ghost-button", onclick: () => performDate(ctx, masses, roles) }, t("perform.dateButton")),
        h("button", {
          type: "button",
          class: "solid-button",
          onclick: async () => {
            const places = await ctx.db.venues().catch(() => []);
            const savedId = await openMassForm(ctx, { date: selected, observances, roles, layouts, venues, places });
            if (savedId) {
              notify(t("mass.created"), "success");
              ctx.navigate(`#/mass/${savedId}`);
            }
          }
        }, t("calendar.newMass"))
      )
    ),
    list
  );
}

export async function renderCalendar(container, ctx, { date }) {
  const today = todayIso();
  const selected = parseIsoDate(date) ? date : today;
  const { year, month } = parseIsoDate(selected);
  const gridWeeks = monthGrid(year, month);
  const gridStart = gridWeeks[0][0].iso;
  const gridEnd = gridWeeks[gridWeeks.length - 1][6].iso;

  await ctx.db.ensureOccurrences(gridStart, gridEnd);
  const [observances, massDates, masses, roles, layouts, venues] = await Promise.all([
    ctx.db.observancesBetween(gridStart, gridEnd),
    ctx.db.massDatesBetween(gridStart, gridEnd),
    ctx.db.massesOn(selected),
    ctx.db.roles(),
    ctx.db.layouts(),
    ctx.db.usedVenues()
  ]);
  const observancesByDate = groupBy(observances, "calendar_date");
  const massesByDate = groupBy(massDates, "local_date");

  container.append(
    h("section", { class: "page-head" },
      h("h1", { text: t("calendar.pageTitle") })
    ),
    h("div", { class: "calendar-layout" },
      calendarCard(ctx, { year, month, selected, today, observancesByDate, massesByDate }),
      dayPanel(ctx, { selected, observances: observancesByDate.get(selected) ?? [], masses, roles, layouts, venues })
    )
  );
}
