/* =========================================================
   LEADERS DASHBOARD
   Create events, build their registration forms, choose which
   ones the countdown shows, and see/export who registered.
   ========================================================= */
import { getStore, esc, uid, DAYS, FIELD_TYPES, HAS_OPTIONS, TEMPLATES, registrationState } from "./store.js";
import { formatDate, fromInput, fromToronto, toInput, torontoParts } from "./time.js";
import { $, S, can, clone, toast, confirmLeave, markDirty, ask } from "./admin-shared.js";
import { initAccount } from "./admin-account.js";
import { initTeam } from "./admin-team.js";
import { initMessages } from "./admin-messages.js";
import { initRetreats } from "./admin-retreats.js";

let store, events = [], counts = {}, current = null, tab = "details", retreatsUI;
// An editor can look at what is published, but not change it
const isLocked = (ev) => !can("admin") && Boolean(events.find((e) => e.id === ev.id)?.published);

/* ---------- helpers ---------- */
const fmt = (iso) => formatDate(iso, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function nextSaturday(hour = 18) { const p = torontoParts(new Date()); return fromToronto(p.year, p.month, p.day + ((6 - p.weekday + 7) % 7 || 7), hour).toISOString(); }
const blankEvent = () => ({
  id: null, title: "", category: "event", description: "", starts_at: nextSaturday(18), ends_at: nextSaturday(21), location: "", audience: "all",
  published: can("admin"), featured: false, registration_enabled: true, registration_deadline: null, capacity: null, form_fields: TEMPLATES.basic(),
});

/* ---------- sidebar ---------- */
async function refresh() {
  events = await store.listEvents({ all: true });
  counts = await store.counts({ all: true });
  renderSide();
}
function renderSide() {
  const now = new Date();
  const item = (e) => `<button class="side__item ${current && current.id === e.id ? "is-active" : ""}" data-id="${e.id}">
      <b>${esc(e.title || "Untitled")}${e.featured ? '<span class="pill pill--star">★ countdown</span>' : ""}${!e.published ? '<span class="pill pill--draft">draft</span>' : ""}</b>
      <small>${esc(fmt(e.starts_at))}${e.registration_enabled ? ` · <span class="pill pill--reg">${counts[e.id] || 0}${e.capacity ? "/" + e.capacity : ""} registered</span>` : ""}</small>
    </button>`;
  const upcoming = events.filter((e) => new Date(e.ends_at || e.starts_at) >= now);
  const past = events.filter((e) => new Date(e.ends_at || e.starts_at) < now).reverse();
  $("#listUpcoming").innerHTML = upcoming.map(item).join("") || '<p class="muted">No upcoming events.</p>';
  $("#listPast").innerHTML = past.map(item).join("") || '<p class="muted">None yet.</p>';
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest(".side__item[data-id]"); if (!b || !(await confirmLeave())) return;
  openEvent(events.find((x) => x.id === b.dataset.id), "details");
});
$("#newEvent").addEventListener("click", async () => { if (await confirmLeave()) openEvent(blankEvent(), "details"); });
$("#openWeekly").addEventListener("click", async () => { if (await confirmLeave()) openWeekly(); });

/* ---------- event editor ---------- */
function openEvent(ev, t = tab) {
  current = clone(ev); tab = t; S.dirty = false;
  retreatsUI?.clearActive();
  renderSide(); renderPanel();
}
function renderPanel() {
  const ev = current, n = counts[ev.id] || 0, locked = isLocked(ev);
  $("#panel").innerHTML = `
    <p class="eyebrow eyebrow--dark">${ev.id ? "Edit event" : "New event"}</p>
    <h2>${esc(ev.title || "Untitled event")}</h2>
    ${ev.id ? `<p class="muted">${esc(fmt(ev.starts_at))}</p>` : ""}
    <div class="tabs">
      <button class="tab ${tab === "details" ? "is-active" : ""}" data-tab="details">Details</button>
      <button class="tab ${tab === "form" ? "is-active" : ""}" data-tab="form">Registration form</button>
      ${ev.id && can("admin") ? `<button class="tab ${tab === "regs" ? "is-active" : ""}" data-tab="regs">Registrations (${n})</button>` : ""}
    </div>
    ${locked ? '<p class="note">This event is on the website, so only an admin can change it.</p>' : ""}
    <div id="tabBody" ${locked ? "inert" : ""}></div>
    ${tab !== "regs" && !locked ? `<div class="savebar">
      <span class="savebar__note" id="dirtyNote">${S.dirty ? "Unsaved changes" : ""}</span>
      ${ev.id && can("admin") ? '<button class="btn btn--danger btn--sm" id="delEvent">Delete event</button>' : ""}
      <button class="btn" id="saveEvent">${ev.id ? "Save changes" : can("admin") ? "Create event" : "Save draft"}</button>
    </div>` : ""}`;
  $("#panel").querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab; renderPanel(); }));
  if (tab === "details") renderDetails();
  if (tab === "form") renderBuilder();
  if (tab === "regs") renderRegs();
  $("#saveEvent")?.addEventListener("click", saveEvent);
  $("#delEvent")?.addEventListener("click", deleteEvent);
}

function renderDetails() {
  const ev = current;
  $("#tabBody").innerHTML = `
  <form class="form" id="detailsForm">
    <div class="box">
      <h3>About the event</h3>
      <label>Title<input name="title" value="${esc(ev.title)}" placeholder="e.g. Youth Winter Retreat 2027" required /></label>
      <label>Description<textarea name="description" rows="3" placeholder="What is it, what to bring, cost…">${esc(ev.description)}</textarea></label>
      <div class="grid2">
        <label>Starts<input type="datetime-local" name="starts_at" value="${toInput(ev.starts_at)}" required /></label>
        <label>Ends<input type="datetime-local" name="ends_at" value="${toInput(ev.ends_at)}" /></label>
        <label>Location<input name="location" value="${esc(ev.location)}" placeholder="e.g. Fellowship Hall" /></label>
        <label>Type<select name="category"><option value="event" ${ev.category !== "retreat" ? "selected" : ""}>Event</option><option value="retreat" ${ev.category === "retreat" ? "selected" : ""}>Retreat (also shown on the Retreats page)</option></select></label>
      </div>
    </div>
    <div class="box">
      <h3>On the website</h3>
      <label class="toggle"><input type="checkbox" name="published" ${ev.published ? "checked" : ""} ${can("admin") ? "" : "disabled"}/> <span>Show on the website<small>${can("admin") ? "Turn off to keep it as a draft only leaders can see." : "This stays a draft until an admin publishes it."}</small></span></label>
      <label class="toggle"><input type="checkbox" name="featured" ${ev.featured ? "checked" : ""}/> <span>★ Show in the countdown<small>On the week of this event, the homepage countdown counts down to it instead of the weekly program.</small></span></label>
    </div>
    <div class="box">
      <h3>Registration</h3>
      <label class="toggle"><input type="checkbox" name="registration_enabled" ${ev.registration_enabled ? "checked" : ""}/> <span>People must register for this event<small>Adds a Register button that opens the form from the “Registration form” tab.</small></span></label>
      <div class="grid2">
        <label>Registration closes<input type="datetime-local" name="registration_deadline" value="${toInput(ev.registration_deadline)}" /></label>
        <label>Maximum people (leave empty for no limit)<input type="number" min="1" name="capacity" value="${ev.capacity ?? ""}" /></label>
      </div>
    </div>
  </form>`;
  $("#detailsForm").addEventListener("submit", (e) => e.preventDefault());
  $("#detailsForm").addEventListener("input", (e) => {
    const { name, type, value, checked } = e.target;
    if (type === "checkbox") current[name] = checked;
    else if (type === "datetime-local") current[name] = fromInput(value);
    else if (name === "capacity") current.capacity = value ? Math.max(1, parseInt(value, 10)) : null;
    else current[name] = value;
    if (name === "title") $("#panel h2").textContent = value || "Untitled event";
    markDirty();
  });
}

/* ---------- form builder ---------- */
function renderBuilder() {
  const ev = current;
  const fieldCard = (f, i) => `
    <div class="fb-field" data-i="${i}">
      <div class="fb-field__row">
        <label>Question<input data-k="label" value="${esc(f.label)}" placeholder="Question text" /></label>
        <label>Answer type<select data-k="type">${Object.entries(FIELD_TYPES).map(([k, v]) => `<option value="${k}" ${f.type === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        <div class="fb-field__tools">
          <button type="button" class="icon-btn" data-act="up" title="Move up" ${i === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="icon-btn" data-act="down" title="Move down" ${i === ev.form_fields.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="icon-btn icon-btn--danger" data-act="del" title="Remove question">✕</button>
        </div>
      </div>
      ${HAS_OPTIONS.includes(f.type) ? `<label class="fb-field__opts">Choices (one per line)<textarea data-k="options" rows="3">${esc((f.options || []).join("\n"))}</textarea></label>` : ""}
      <label class="form__req"><input type="checkbox" data-k="required" ${f.required ? "checked" : ""}/> Required</label>
    </div>`;
  $("#tabBody").innerHTML = `
  <div class="form" id="builder">
    ${ev.registration_enabled ? "" : '<div class="box"><b>Registration is turned off for this event.</b> <span class="muted">Turn it on in the Details tab so people can fill out this form.</span></div>'}
    <div class="box">
      <h3>Start from a template</h3>
      <div class="fb-add">
        <button type="button" class="btn btn--light btn--sm" data-tpl="basic">Basic (name, email, phone)</button>
        <button type="button" class="btn btn--light btn--sm" data-tpl="retreat">Retreat / camp</button>
        <button type="button" class="btn btn--light btn--sm" data-tpl="dinner">Dinner night</button>
      </div>
    </div>
    <div id="fields">${ev.form_fields.map(fieldCard).join("") || '<p class="muted">No questions yet.</p>'}</div>
    <div class="fb-add">
      <select id="newType">${Object.entries(FIELD_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
      <button type="button" class="btn btn--sm" id="addField">+ Add question</button>
    </div>
  </div>`;
  const b = $("#builder");
  b.addEventListener("input", (e) => {
    const card = e.target.closest(".fb-field"); if (!card) return;
    const f = ev.form_fields[card.dataset.i], k = e.target.dataset.k;
    if (k === "required") f.required = e.target.checked;
    else if (k === "options") f.options = e.target.value.split("\n").map((s) => s.trim()).filter(Boolean);
    else if (k === "label") f.label = e.target.value;
    markDirty();
  });
  b.addEventListener("change", (e) => {
    if (e.target.dataset.k !== "type") return;
    const f = ev.form_fields[e.target.closest(".fb-field").dataset.i];
    f.type = e.target.value;
    if (HAS_OPTIONS.includes(f.type) && !(f.options || []).length) f.options = ["Option 1", "Option 2"];
    markDirty(); renderBuilder();
  });
  b.addEventListener("click", async (e) => {
    const tpl = e.target.dataset.tpl;
    if (tpl) {
      if (ev.form_fields.length && !(await ask("Replace the current questions with this template?", "Replace"))) return;
      ev.form_fields = TEMPLATES[tpl](); markDirty(); renderBuilder(); return;
    }
    const act = e.target.dataset.act; if (!act) return;
    const i = Number(e.target.closest(".fb-field").dataset.i), arr = ev.form_fields;
    if (act === "del") arr.splice(i, 1);
    if (act === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    if (act === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    markDirty(); renderBuilder();
  });
  $("#addField").addEventListener("click", () => {
    const type = $("#newType").value;
    ev.form_fields.push({ id: uid(), label: "", type, required: false, options: HAS_OPTIONS.includes(type) ? ["Option 1", "Option 2"] : [] });
    markDirty(); renderBuilder();
    const inputs = document.querySelectorAll('#fields [data-k="label"]'); inputs[inputs.length - 1]?.focus();
  });
}

async function saveEvent() {
  const ev = current;
  if (!ev.title.trim()) { tab = "details"; renderPanel(); toast("Please give the event a title."); return; }
  if (!ev.starts_at) { toast("Please choose a start date and time."); return; }
  if (ev.ends_at && ev.ends_at < ev.starts_at) { toast("The end time is before the start time."); return; }
  if (ev.registration_enabled && !ev.form_fields.length) { tab = "form"; renderPanel(); toast("Add at least one question to the registration form."); return; }
  if (ev.form_fields.some((f) => !f.label.trim())) { tab = "form"; renderPanel(); toast("Every question needs text."); return; }
  if (ev.form_fields.some((f) => HAS_OPTIONS.includes(f.type) && !(f.options || []).length)) { tab = "form"; renderPanel(); toast("Choice questions need at least one choice."); return; }
  try {
    const saved = await store.saveEvent(clone(ev));
    S.dirty = false;
    await refresh();
    openEvent(saved, tab);
    toast("Saved ✓");
  } catch (x) { toast("Could not save: " + x.message); }
}
async function deleteEvent() {
  const n = counts[current.id] || 0;
  if (!(await ask(`Delete “${current.title}”${n ? ` and its ${n} registration(s)` : ""}? This cannot be undone.`, "Delete"))) return;
  try { await store.deleteEvent(current.id); S.dirty = false; current = null; await refresh(); showEmpty(); toast("Event deleted"); }
  catch (x) { toast("Could not delete: " + x.message); }
}

/* ---------- registrations ---------- */
async function renderRegs() {
  const ev = current;
  $("#tabBody").innerHTML = '<p class="muted">Loading…</p>';
  let regs;
  try { regs = await store.listRegistrations(ev.id); } catch (x) { $("#tabBody").innerHTML = `<p class="form__err">${esc(x.message)}</p>`; return; }
  const st = registrationState(ev, regs.length);
  const fields = ev.form_fields;
  const cell = (v) => esc(Array.isArray(v) ? v.join(", ") : v ?? "");
  $("#tabBody").innerHTML = `
    <div class="stats">
      <div class="stat"><b>${regs.length}${ev.capacity ? `<small> / ${ev.capacity}</small>` : ""}</b><small>registered</small></div>
      <div class="stat"><b style="font-size:1.1rem;padding:.45rem 0">${st.open ? "🟢 Open" : st.reason === "full" ? "🔴 Full" : st.reason === "none" ? "⚪ Off" : "🔴 Closed"}</b><small>registration</small></div>
      ${ev.registration_deadline ? `<div class="stat"><b style="font-size:1.1rem;padding:.45rem 0">${esc(fmt(ev.registration_deadline))}</b><small>closes</small></div>` : ""}
    </div>
    <div class="fb-add" style="margin:0 0 1rem">
      <button class="btn btn--sm" id="csv" ${regs.length ? "" : "disabled"}>⬇ Download spreadsheet (CSV)</button>
      <span class="muted">Opens in Excel or Google Sheets.</span>
    </div>
    ${regs.length ? `<div class="table-wrap"><table>
      <thead><tr><th>#</th><th>Registered</th>${fields.map((f) => `<th>${esc(f.label)}</th>`).join("")}<th></th></tr></thead>
      <tbody>${regs.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(fmt(r.created_at))}</td>${fields.map((f) => `<td>${cell(r.answers[f.id])}</td>`).join("")}
        <td><button class="icon-btn icon-btn--danger" data-del="${r.id}" title="Remove registration">✕</button></td></tr>`).join("")}</tbody>
    </table></div>` : '<div class="empty">No one has registered yet.</div>'}`;
  $("#csv")?.addEventListener("click", () => downloadCsv(ev, regs));
  $("#tabBody").querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", async () => {
    if (!(await ask("Remove this registration? This cannot be undone.", "Remove"))) return;
    try { await store.deleteRegistration(ev.id, b.dataset.del); await refresh(); renderPanel(); toast("Registration removed"); }
    catch (x) { toast("Could not remove: " + x.message); }
  }));
}
function downloadCsv(ev, regs) {
  const q = (v) => {
    let text = String(Array.isArray(v) ? v.join("; ") : v ?? "");
    // Anyone can fill out the form, so never let Excel run an answer as a formula. Phone numbers like +1 416… are fine.
    if (/^[=+\-@\t\r]/.test(text) && !/^[+-]?[\d\s().-]+$/.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  const head = ["Registered at", ...ev.form_fields.map((f) => f.label)];
  const rows = regs.map((r) => [formatDate(r.created_at), ...ev.form_fields.map((f) => r.answers[f.id])]);
  const csv = "﻿" + [head, ...rows].map((row) => row.map(q).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `${ev.title.replace(/[^\w\- ]+/g, "").trim() || "registrations"} - registrations.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ---------- weekly program ---------- */
async function openWeekly() {
  current = null; S.dirty = false; renderSide(); retreatsUI?.clearActive();
  const s = await store.getSettings();
  $("#panel").innerHTML = `
    <p class="eyebrow eyebrow--dark">Countdown</p>
    <h2>Weekly program</h2>
    <p class="muted">Normally the homepage countdown goes to the next weekly program. When an event marked ★ “Show in the countdown” (retreat, dinner night…) falls on or before the next weekly program’s day, the countdown switches to that event automatically, then goes back to the weekly program afterwards.</p>
    <form class="form box" id="weeklyForm" style="margin-top:1.4rem">
      <label class="toggle"><input type="checkbox" name="weekly_enabled" ${s.weekly_enabled ? "checked" : ""}/> <span>Count down to the weekly program</span></label>
      <div class="grid2">
        <label>Name<input name="weekly_title" value="${esc(s.weekly_title)}" required /></label>
        <label>Location<input name="weekly_location" value="${esc(s.weekly_location)}" /></label>
        <label>Day<select name="weekly_day">${DAYS.map((d, i) => `<option value="${i}" ${Number(s.weekly_day) === i ? "selected" : ""}>${d}</option>`).join("")}</select></label>
        <label>Start time<input type="time" name="weekly_time" value="${esc(s.weekly_time)}" required /></label>
        <label>End time<input type="time" name="weekly_end_time" value="${esc(s.weekly_end_time)}" required /></label>
      </div>
      <button class="btn">Save</button>
    </form>`;
  $("#weeklyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const next = { ...s, weekly_enabled: fd.has("weekly_enabled"), weekly_title: fd.get("weekly_title"), weekly_location: fd.get("weekly_location"), weekly_day: Number(fd.get("weekly_day")), weekly_time: fd.get("weekly_time"), weekly_end_time: fd.get("weekly_end_time") };
    try { await store.saveSettings(next); toast("Saved ✓"); } catch (x) { toast("Could not save: " + x.message); }
  });
}

function showEmpty() {
  $("#panel").innerHTML = `<div class="empty"><h2>Welcome, leader 👋</h2><p>Pick an event on the left, or create a new one.<br/>Each event can have its own registration form: a retreat, a dinner night, a trip…<br/>Under <b>Past retreats</b> you can add photos, videos and stories for the Retreats page.</p></div>`;
}

/* ---------- start ---------- */
const closeEditor = () => { current = null; S.dirty = false; renderSide(); retreatsUI.clearActive(); };

async function showDash(user) {
  S.user = user;
  $("#dash").hidden = false;
  $("#openWeekly").hidden = !can("admin");
  $("#leadersMenu").hidden = !can("super_admin") || store.demo;
  retreatsUI = initRetreats({
    store,
    onOpen: () => { current = null; renderSide(); },
    onClosed: showEmpty,
  });
  if (!store.demo) initTeam({ store, onOpen: closeEditor });
  const messagesUI = can("admin") ? initMessages({ store, onOpen: closeEditor }) : null;
  showEmpty();
  try { await Promise.all([refresh(), retreatsUI.refresh(), messagesUI?.refresh()]); }
  catch (x) { $("#panel").innerHTML = `<div class="empty"><p>${esc(x.message)}</p></div>`; }
}

store = await getStore();
$("#demoBadge").hidden = !store.demo;
await showDash(store.demo ? await store.session() : await initAccount({ store, onOpen: closeEditor }));
