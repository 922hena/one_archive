import { getLocale, t } from "../i18n.js";
import { h, actionMenu, confirmDialog, createDialog, errorMessage, notify, setBusy } from "../ui.js";
import { connectPlan, partNumber, sortedParts, withOrder } from "../music-parts.js";
import { formatLongDate, formatTime, todayIso } from "../format.js";

// Missa music rows keep Latin when present; Korean UI prefers name_ko over English when Latin is missing.
export function roleLabel(role) {
  if (!role) return "";
  if (getLocale() === "ko") return role.name_la || role.name_ko || role.name_en || "";
  return role.name_la || role.name_en || role.name_ko || "";
}

// Music Parts checklist "보기": Korean first.
const ROLE_VIEW_KO = {
  prelude: "전주",
  entrance: "입당성가",
  kyrie: "자비송",
  gloria: "대영광송",
  responsorial_psalm: "화답송",
  gospel_acclamation: "복음환호송",
  universal_prayer_response: "보편지향기도 응답",
  offertory: "봉헌성가",
  sanctus: "거룩하시도다",
  mystery_of_faith: "신앙의 신비여",
  great_amen: "아멘",
  pater_noster: "주님의 기도",
  quia_tuum_est_regnum: "주님께 나라와",
  agnus_dei: "하느님의 어린양",
  post_communion: "영성체 후 특별찬미가(특송)",
  communion: "성체성가",
  meditation: "영성체 후 묵상",
  recessional: "파견",
  postlude: "후주"
};

export function roleViewLabel(role) {
  if (!role) return "";
  return ROLE_VIEW_KO[role.code] || role.name_ko || roleLabel(role);
}

// Rename box default: Latin only (name_la). Do not invent Latin when missing.
function renameDefault(role) {
  return roleLabel(role);
}

// List / confirm / Missa row label default: Korean view name in ko UI.
function defaultPartName(role) {
  if (!role) return "";
  return getLocale() === "ko" ? roleViewLabel(role) : roleLabel(role);
}

function isOfficialPartName(role, value) {
  const name = String(value ?? "").trim();
  if (!name || !role) return false;
  return [role.name_la, role.name_ko, role.name_en, ROLE_VIEW_KO[role.code], roleLabel(role), roleViewLabel(role)]
    .filter(Boolean)
    .some((official) => String(official).trim() === name);
}

function readDisplayName(inputValue, role) {
  const value = String(inputValue ?? "").trim();
  if (!value || isOfficialPartName(role, value)) return null;
  return value;
}

function inputValueFor(role, displayName) {
  const custom = String(displayName ?? "").trim();
  if (custom && !isOfficialPartName(role, custom)) return custom;
  return renameDefault(role);
}

// List / confirm / Missa row label: custom memo, else Korean view name in ko UI.
export function partListLabel(role, displayName) {
  const custom = String(displayName ?? "").trim();
  if (custom && !isOfficialPartName(role, custom)) return custom;
  return defaultPartName(role);
}

// Music Parts editor: the official candidates in the official order.
// Rows: check | number | Korean view name | rename box (Latin default; custom memo optional).
// The chosen parts are saved in that order, numbered 1..n. selected: Map(role_id -> display_name|null).
export function roleChecklist(roles, { selected = new Map(), locked = new Set(), labels = {}, title = null } = {}) {
  const text = { hint: "roles.hint", selectAll: "roles.selectAll", clearAll: "roles.clearAll", ...labels };
  const rows = roles.map((role) => {
    const isLocked = locked.has(role.id);
    const viewName = roleViewLabel(role);
    const defaultName = renameDefault(role);
    const checkbox = h("input", {
      type: "checkbox",
      checked: selected.has(role.id) || isLocked,
      disabled: isLocked,
      "aria-label": viewName
    });
    const nameInput = h("input", {
      type: "text",
      class: "role-rename",
      maxlength: 100,
      placeholder: defaultName,
      value: inputValueFor(role, selected.get(role.id)),
      "aria-label": t("roles.renameLabel", { name: viewName })
    });
    nameInput.disabled = !checkbox.checked;
    checkbox.addEventListener("change", () => {
      nameInput.disabled = !checkbox.checked;
      if (checkbox.checked && !nameInput.value.trim()) nameInput.value = defaultName;
      renderCount();
    });
    const element = h(
      "div",
      { class: checkbox.checked ? "role-row" : "role-row is-off" },
      h("label", { class: "role-check" }, checkbox),
      h("span", { class: "role-no num", text: String(role.slot_no + 1).padStart(2, "0") }),
      h("span", { class: "role-name", translate: "no", text: viewName }),
      nameInput,
      isLocked ? h("small", { class: "role-lock", text: t("roles.locked") }) : null
    );
    checkbox.addEventListener("change", () => element.classList.toggle("is-off", !checkbox.checked));
    return { role, checkbox, nameInput, element };
  });
  const chosenRows = () => rows.filter((row) => row.checkbox.checked);
  const selectedCount = h("span", { class: "parts-count" });

  function renderCount() {
    selectedCount.textContent = t("parts.selectedCount", { count: chosenRows().length });
  }

  function applySelection(map) {
    for (const row of rows) {
      if (row.checkbox.disabled) continue;
      row.checkbox.checked = map.has(row.role.id);
      row.nameInput.value = map.has(row.role.id) ? inputValueFor(row.role, map.get(row.role.id)) : renameDefault(row.role);
      row.nameInput.disabled = !row.checkbox.checked;
      row.element.classList.toggle("is-off", !row.checkbox.checked);
    }
    renderCount();
  }

  function setAll(checked) {
    for (const row of rows) {
      if (row.checkbox.disabled || row.checkbox.checked === checked) continue;
      row.checkbox.checked = checked;
      row.checkbox.dispatchEvent(new Event("change"));
    }
  }

  const headLabel = title
    ? `${title}(${roles.length})`
    : t("parts.candidatesHead", { count: roles.length });
  const element = h(
    "div",
    { class: "parts-editor" },
    h("div", { class: "role-checklist" },
      h("h3", { class: "parts-step" }, h("span", { text: headLabel }), selectedCount),
      h("div", { class: "role-tools" },
        h("span", { class: "hint", text: text.hint ? t(text.hint) : "" }),
        h("button", { type: "button", class: "link-button", onclick: () => setAll(true) }, t(text.selectAll)),
        h("button", { type: "button", class: "link-button", onclick: () => setAll(false) }, t(text.clearAll))
      ),
      rows.map((row) => row.element)
    )
  );

  applySelection(selected);

  return {
    element,
    // Only the chosen parts, in the official order, numbered 1..n.
    read() {
      return withOrder(
        chosenRows().map((row) => ({
          role_id: row.role.id,
          display_name: readDisplayName(row.nameInput.value, row.role)
        }))
      );
    },
    setSelection: applySelection
  };
}

// Final check before a selection is saved: the parts exactly as they will be numbered.
export function confirmParts(items, roles, { title = t("parts.confirmTitle"), lead = t("parts.confirmLead"), confirmLabel = t("parts.saveConfiguration") } = {}) {
  const roleById = new Map(roles.map((role) => [role.id, role]));
  return new Promise((resolve) => {
    const { body, footer, close, dialog } = createDialog(title);
    let answer = false;
    body.append(
      h("p", { class: "sheet-message", text: lead }),
      items.length
        ? h("ol", { class: "parts-order-list is-preview" },
            items.map((item, index) =>
              h("li", { class: "parts-order-row" },
                h("span", { class: "music-no num", text: partNumber(index) }),
                h("span", { class: "parts-order-name", translate: "no", text: partListLabel(roleById.get(item.role_id), item.display_name) })
              )
            )
          )
        : h("p", { class: "empty", text: t("parts.orderEmpty") })
    );
    footer.append(
      h("button", { type: "button", class: "ghost-button", onclick: close }, t("parts.backToEdit")),
      h("button", { type: "button", class: "solid-button", onclick: () => { answer = true; close(); } }, confirmLabel)
    );
    dialog.addEventListener("close", () => resolve(answer));
  });
}

// A saved selection as Map(role_id -> display_name) in the official order.
export function layoutSelection(layout, roles = []) {
  const roleById = new Map(roles.map((role) => [role.id, role]));
  return new Map(sortedParts(layout?.user_mass_layout_items, roleById).map((item) => [item.role_id, item.display_name ?? ""]));
}

const NEW_LAYOUT = "new";
// Remembered while the screen redraws after a save.
let chosenLayoutId = null;
let connectDate = null;

const massName = (mass) => mass?.title?.trim() || t("mass.untitled");

// Connects a saved selection to an existing Missa. With parts already there, the member chooses
// Replace or Add; parts with linked Scores are never removed. The official list is not touched.
function openConnect(ctx, layout, roles) {
  const roleById = new Map(roles.map((role) => [role.id, role]));
  const layoutItems = sortedParts(layout.user_mass_layout_items, roleById).map((item) => ({
    role_id: item.role_id,
    display_name: item.display_name ?? null
  }));
  const { body, footer, close, setStatus } = createDialog(t("connect.title", { name: layout.name }));
  const dateId = "connect-date";
  const dateInput = h("input", { id: dateId, type: "date", value: connectDate ?? todayIso() });
  const massBox = h("div", { class: "connect-masses" });
  const modeOptions = ["replace", "add"].map((value) => {
    const input = h("input", { type: "radio", name: "connect-mode", value });
    input.addEventListener("change", () => {
      mode = value;
      update();
    });
    return h("label", { class: "connect-option" },
      input,
      h("span", { class: "list-main" },
        h("strong", { text: t(`connect.mode.${value}`) }),
        h("span", { class: "meta", text: t(`connect.modeHint.${value}`) })
      )
    );
  });
  const modeBox = h("fieldset", { class: "connect-mode", hidden: true },
    h("legend", { text: t("connect.modeLegend") }),
    modeOptions
  );
  const preview = h("div", { class: "connect-preview", hidden: true });
  const connectButton = h("button", { type: "button", class: "solid-button", disabled: true }, t("connect.connect"));
  footer.append(h("button", { type: "button", class: "ghost-button", onclick: close }, t("common.cancel")), connectButton);
  body.append(
    h("div", { class: "field" }, h("label", { for: dateId, text: t("connect.dateLabel") }), dateInput),
    massBox,
    modeBox,
    preview
  );

  let chosen = null;
  let mode = null;
  let token = 0;

  function existingSlots() {
    return (chosen?.mass_music_slots ?? []).map((slot) => ({
      role_id: slot.role_id,
      display_name: slot.display_name,
      sort_order: slot.sort_order,
      linked: (slot.mass_music_entries ?? []).length > 0
    }));
  }

  function currentPlan() {
    if (!chosen) return null;
    const existing = existingSlots();
    if (!existing.length) return connectPlan(existing, layoutItems, "replace", roleById);
    return mode ? connectPlan(existing, layoutItems, mode, roleById) : null;
  }

  function update() {
    modeBox.hidden = !chosen?.mass_music_slots?.length;
    const plan = currentPlan();
    const nothingNew = plan && mode === "add" && !plan.added.length;
    connectButton.disabled = !plan || nothingNew;
    preview.hidden = !plan;
    if (!plan) {
      preview.replaceChildren();
      return;
    }
    preview.replaceChildren(
      h("h3", { class: "parts-step", text: t("connect.previewHead") }),
      h("ol", { class: "parts-order-list is-preview" },
        plan.items.map((item, index) =>
          h("li", { class: "parts-order-row" },
            h("span", { class: "music-no num", text: partNumber(index) }),
            h("span", { class: "parts-order-name", translate: "no", text: partListLabel(roleById.get(item.role_id), item.display_name) })
          )
        )
      ),
      nothingNew ? h("p", { class: "hint", text: t("connect.nothingToAdd") }) : null,
      plan.removed.length ? h("p", { class: "hint", text: t("connect.removedNote", { count: plan.removed.length }) }) : null,
      plan.kept.length ? h("p", { class: "hint", text: t("connect.keptNote", { count: plan.kept.length }) }) : null
    );
  }

  async function pick(id) {
    const mine = ++token;
    chosen = null;
    mode = null;
    for (const option of modeOptions) option.querySelector("input").checked = false;
    update();
    try {
      const full = await ctx.db.mass(id);
      if (mine !== token) return;
      chosen = full;
      update();
    } catch (error) {
      if (mine === token) setStatus(errorMessage(error, "connect.loadFailed"));
    }
  }

  async function loadMasses() {
    const mine = ++token;
    chosen = null;
    mode = null;
    setStatus("");
    update();
    const date = dateInput.value;
    if (!date) {
      massBox.replaceChildren();
      return;
    }
    connectDate = date;
    massBox.replaceChildren(h("p", { class: "meta", text: t("common.loading") }));
    try {
      const masses = await ctx.db.massesOn(date);
      if (mine !== token) return;
      if (!masses.length) {
        massBox.replaceChildren(h("p", { class: "empty", text: t("connect.noMasses") }));
        return;
      }
      massBox.replaceChildren(
        h("fieldset", { class: "connect-list" },
          h("legend", { text: t("connect.chooseMass") }),
          masses.map((mass) => {
            const slots = mass.mass_music_slots ?? [];
            const linked = slots.reduce((sum, slot) => sum + (slot.mass_music_entries?.length ?? 0), 0);
            const input = h("input", { type: "radio", name: "connect-mass", value: mass.id });
            input.addEventListener("change", () => pick(mass.id));
            return h("label", { class: "connect-option" },
              input,
              h("span", { class: "time num", text: formatTime(mass.start_time) || t("calendar.noTime") }),
              h("span", { class: "list-main" },
                h("strong", { translate: "no", text: massName(mass) }),
                h("span", { class: "meta", text: t("calendar.itemSummary", { items: slots.length, linked }) })
              )
            );
          })
        )
      );
    } catch (error) {
      if (mine === token) massBox.replaceChildren(h("p", { class: "sheet-status", text: errorMessage(error, "connect.loadFailed") }));
    }
  }

  function done(mass) {
    body.replaceChildren(
      h("p", { class: "sheet-message", text: t("connect.done", { title: massName(mass), date: formatLongDate(mass.local_date) }) })
    );
    footer.replaceChildren(
      h("button", { type: "button", class: "ghost-button", onclick: close }, t("connect.doneButton")),
      h("button", {
        type: "button",
        class: "solid-button",
        onclick: () => {
          close();
          ctx.navigate(`#/mass/${mass.id}`);
        }
      }, t("connect.open"))
    );
  }

  connectButton.addEventListener("click", async () => {
    const plan = currentPlan();
    if (!plan) return;
    const target = chosen;
    setBusy([connectButton], true);
    setStatus("");
    try {
      await ctx.db.saveSlots(target.id, plan.items, target.mass_music_slots ?? []);
      if (mode !== "add") await ctx.db.updateMass(target.id, { layout_id: layout.id });
      done(target);
    } catch (error) {
      setStatus(errorMessage(error, "connect.failed", { slot_has_entries: "roles.locked" }));
      setBusy([connectButton], false);
    }
  });

  dateInput.addEventListener("change", loadMasses);
  loadMasses();
}

const samePlaceName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

function layoutOptions(layouts, selectedId) {
  return [
    h("option", { value: "", selected: !selectedId }, t("places.noLayout")),
    layouts.map((item) => h("option", { value: item.id, selected: item.id === selectedId, translate: "no" }, item.name))
  ];
}

function renamePlace(ctx, place, places) {
  const { body, footer, close, setStatus } = createDialog(t("places.renameTitle"));
  const inputId = `place-name-${place.id}`;
  const input = h("input", { id: inputId, type: "text", maxlength: 100, value: place.name });
  body.append(
    h("div", { class: "field" }, h("label", { for: inputId, text: t("places.name") }), input),
    h("p", { class: "hint", text: t("places.renameHint") })
  );
  const saveButton = h("button", { type: "button", class: "solid-button" }, t("common.save"));
  footer.append(h("button", { type: "button", class: "ghost-button", onclick: close }, t("common.cancel")), saveButton);
  saveButton.addEventListener("click", async () => {
    const name = input.value.trim();
    if (!name) {
      setStatus(t("places.nameRequired"));
      input.focus();
      return;
    }
    if (places.some((item) => item.id !== place.id && samePlaceName(item.name, name))) {
      setStatus(t("places.duplicate"));
      input.focus();
      return;
    }
    setBusy([saveButton], true);
    try {
      await ctx.db.updateVenue(place, { name });
      close();
      notify(t("places.saved"), "success");
      ctx.refresh();
    } catch (error) {
      setStatus(errorMessage(error, "places.saveFailed", { 23505: "places.duplicate" }));
      setBusy([saveButton], false);
    }
  });
  input.select();
}

async function removePlace(ctx, place) {
  const ok = await confirmDialog(t("places.deleteConfirm", { name: place.name }), { confirmLabel: t("common.delete"), danger: true });
  if (!ok) return;
  try {
    await ctx.db.deleteVenue(place.id);
    notify(t("places.deleted"), "success");
    ctx.refresh();
  } catch (error) {
    notify(errorMessage(error, "places.deleteFailed"), "error");
  }
}

// My Places (decision D3): each place opens a Missa with one saved selection of Music Parts.
function placesSection(ctx, places, layouts) {
  const rows = places.map((place) => {
    const select = h("select", { "aria-label": t("places.layoutFor", { name: place.name }) }, layoutOptions(layouts, place.layout_id));
    select.addEventListener("change", async () => {
      select.disabled = true;
      try {
        await ctx.db.updateVenue(place, { layout_id: select.value || null });
        place.layout_id = select.value || null;
        notify(t("places.saved"), "success");
      } catch (error) {
        select.value = place.layout_id ?? "";
        notify(errorMessage(error, "places.saveFailed"), "error");
      } finally {
        select.disabled = false;
      }
    });
    return h("li", { class: "place-row" },
      h("span", { class: "place-name", translate: "no", text: place.name }),
      select,
      actionMenu(t("places.moreFor", { name: place.name }), [
        { label: t("places.rename"), onSelect: () => renamePlace(ctx, place, places) },
        { label: t("places.delete"), danger: true, onSelect: () => removePlace(ctx, place) }
      ])
    );
  });

  const nameId = "place-new-name";
  const layoutId = "place-new-layout";
  const nameInput = h("input", { id: nameId, type: "text", maxlength: 100, placeholder: t("places.namePlaceholder") });
  const layoutSelect = h("select", { id: layoutId }, layoutOptions(layouts, null));
  const addButton = h("button", { type: "button", class: "ghost-button" }, t("places.add"));
  const status = h("p", { class: "sheet-status", role: "status", hidden: true });
  const setStatus = (message) => {
    status.textContent = message ?? "";
    status.hidden = !message;
  };
  async function addPlace() {
    const name = nameInput.value.trim();
    if (!name) {
      setStatus(t("places.nameRequired"));
      nameInput.focus();
      return;
    }
    if (places.some((item) => samePlaceName(item.name, name))) {
      setStatus(t("places.duplicate"));
      nameInput.focus();
      return;
    }
    setBusy([addButton], true);
    setStatus("");
    try {
      await ctx.db.createVenue(name, layoutSelect.value || null);
      notify(t("places.added"), "success");
      ctx.refresh();
    } catch (error) {
      setStatus(errorMessage(error, "places.saveFailed"));
      setBusy([addButton], false);
    }
  }
  addButton.addEventListener("click", addPlace);
  nameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) addPlace();
  });

  return h("section", { class: "layout-card places-card", "aria-labelledby": "places-heading" },
    h("h2", { id: "places-heading", text: t("places.heading") }),
    h("p", { class: "hint", text: t("places.lead") }),
    rows.length ? h("ul", { class: "place-list" }, rows) : h("p", { class: "empty", text: t("places.empty") }),
    h("div", { class: "place-add" },
      h("div", { class: "field" }, h("label", { for: nameId, text: t("places.name") }), nameInput),
      h("div", { class: "field" }, h("label", { for: layoutId, text: t("places.layout") }), layoutSelect),
      addButton
    ),
    status
  );
}

export async function renderLayouts(container, ctx) {
  const [roles, layouts, places] = await Promise.all([ctx.db.roles(), ctx.db.layouts(), ctx.db.venues()]);
  let layout = layouts.find((item) => item.id === chosenLayoutId) ?? layouts[0] ?? null;
  chosenLayoutId = layout?.id ?? NEW_LAYOUT;

  const select = h(
    "select",
    { "aria-label": t("layouts.choose") },
    layouts.map((item) => h("option", { value: item.id, selected: item.id === layout?.id, translate: "no" }, item.name)),
    h("option", { value: NEW_LAYOUT, selected: !layout }, t("layouts.newOption"))
  );
  const nameInput = h("input", {
    type: "text",
    required: true,
    maxlength: 100,
    value: layout?.name ?? "",
    placeholder: t("layouts.namePlaceholder")
  });
  const status = h("p", { class: "sheet-status", role: "status", hidden: true });
  const partsBox = h("div", { class: "layout-parts-box" });
  let checklist = null;

  function showChecklist() {
    checklist = roleChecklist(roles, {
      selected: layout ? layoutSelection(layout, roles) : new Map(roles.map((role) => [role.id, ""])),
      title: t("layouts.partes")
    });
    partsBox.replaceChildren(checklist.element);
  }

  // Unsaved changes in the editor (connecting always uses the saved selection).
  function isDirty() {
    if (!layout) return true;
    const saved = withOrder([...layoutSelection(layout, roles)].map(([role_id, display_name]) => ({ role_id, display_name: display_name || null })));
    return nameInput.value.trim() !== layout.name || JSON.stringify(saved) !== JSON.stringify(checklist.read());
  }

  function setStatus(message) {
    status.textContent = message ?? "";
    status.hidden = !message;
  }

  select.addEventListener("change", () => {
    layout = layouts.find((item) => item.id === select.value) ?? null;
    chosenLayoutId = layout?.id ?? NEW_LAYOUT;
    nameInput.value = layout?.name ?? "";
    deleteButton.hidden = !layout;
    connectButton.hidden = !layout;
    setStatus("");
    showChecklist();
  });

  const saveButton = h("button", { type: "button", class: "solid-button" }, t("parts.saveConfiguration"));
  const connectButton = h("button", { type: "button", class: "ghost-button", hidden: !layout }, t("connect.button"));
  const deleteButton = h("button", { type: "button", class: "ghost-button is-danger", hidden: !layout }, t("layouts.delete"));

  saveButton.addEventListener("click", async () => {
    const name = nameInput.value.trim();
    if (!name) {
      setStatus(t("layouts.nameRequired"));
      nameInput.focus();
      return;
    }
    const items = checklist.read();
    if (!items.length) {
      setStatus(t("layouts.partsRequired"));
      return;
    }
    setStatus("");
    if (!(await confirmParts(items, roles, { lead: t("layouts.confirmLead", { name }) }))) return;
    setBusy([saveButton, connectButton, deleteButton], true);
    try {
      if (layout) await ctx.db.updateLayout(layout, name, items);
      else chosenLayoutId = await ctx.db.createLayout(name, items);
      notify(t("layouts.saved"), "success");
      ctx.refresh();
    } catch (error) {
      setStatus(errorMessage(error, "layouts.saveFailed"));
      setBusy([saveButton, connectButton, deleteButton], false);
    }
  });

  connectButton.addEventListener("click", () => {
    if (!layout) return;
    if (isDirty()) {
      setStatus(t("connect.saveFirst"));
      saveButton.focus();
      return;
    }
    setStatus("");
    openConnect(ctx, layout, roles);
  });

  deleteButton.addEventListener("click", async () => {
    if (!layout) return;
    const ok = await confirmDialog(t("layouts.deleteConfirm", { name: layout.name }), {
      confirmLabel: t("common.delete"),
      danger: true
    });
    if (!ok) return;
    try {
      await ctx.db.deleteLayout(layout.id);
      chosenLayoutId = null;
      notify(t("layouts.deleted"), "success");
      ctx.refresh();
    } catch (error) {
      notify(errorMessage(error, "layouts.deleteFailed"), "error");
    }
  });

  showChecklist();

  container.append(
    h("section", { class: "page-head" },
      h("h1", { text: t("layouts.heading") })
    ),
    h("section", { class: "layout-card" },
      h("div", { class: "layout-fields" },
        h("label", { class: "field" }, h("span", { text: t("layouts.choose") }), select),
        h("label", { class: "field" }, h("span", { text: t("layouts.name") }), nameInput)
      ),
      h("p", { class: "hint", text: t("layouts.lead") }),
      h("div", { class: "layout-parts" }, partsBox),
      status,
      h("div", { class: "layout-actions" }, saveButton, connectButton, deleteButton)
    ),
    placesSection(ctx, places, layouts)
  );
}
