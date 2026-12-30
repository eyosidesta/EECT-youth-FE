/* =========================================================
   Event cards + registration modal (used on Home, Events, Retreats)
   ========================================================= */
import { registrationState, esc } from "./store.js";
import { formatDate, torontoDay, torontoParts } from "./time.js";
import { data, T, $ } from "./layout.js";

const fmtTime = (d) => formatDate(d, { hour: "numeric", minute: "2-digit" });
export const fmtDay = (d) => formatDate(d, { weekday: "short", month: "short", day: "numeric" });
const sameDay = (a, b) => torontoDay(a) === torontoDay(b);
export function whenText(ev) {
  if (ev.ends_at && !sameDay(ev.starts_at, ev.ends_at)) return `${fmtDay(ev.starts_at)} – ${fmtDay(ev.ends_at)}`;
  return `${fmtDay(ev.starts_at)} · ${fmtTime(ev.starts_at)}${ev.ends_at ? " – " + fmtTime(ev.ends_at) : ""}`;
}
const audienceLabel = (a) => ({ youth: T("aYouth"), ya: T("aYA"), all: T("everyone") }[a] || T("everyone"));

export const upcoming = (list = data.events) => list.filter((e) => new Date(e.ends_at || e.starts_at) >= new Date());

export function regBlock(ev, { big = false } = {}) {
  const st = registrationState(ev, data.counts[ev.id] || 0);
  if (st.reason === "none") return "";
  if (!st.open) return `<span class="reg-status reg-status--off">${st.reason === "full" ? T("full") : T("closed")}</span>`;
  const bits = [];
  if (st.spotsLeft !== null) bits.push(`${st.spotsLeft} ${T("spotsLeft")}`);
  if (ev.registration_deadline) bits.push(`${T("deadline")} ${fmtDay(ev.registration_deadline)}`);
  return `<div class="reg-row"><button class="btn ${big ? "" : "btn--sm"}" data-register="${ev.id}">${T("register")}</button>${bits.length ? `<small>${esc(bits.join(" · "))}</small>` : ""}</div>`;
}

export function eventCard(e) {
  return `<article class="event${e.featured ? " event--featured" : ""}">
    <div class="event__top">
      <div class="event__date"><b>${torontoParts(e.starts_at).day}</b><small>${formatDate(e.starts_at, { month: "short" }).replace(".", "").toUpperCase()}</small></div>
      <div><span class="event__tag">${e.category === "retreat" ? "⛺ " + T("retreat") + " · " : ""}${esc(audienceLabel(e.audience))}</span><h3>${esc(e.title)}</h3></div>
    </div>
    <div class="event__body">
      <p class="event__meta">${esc(whenText(e))}${e.location ? " · " + esc(e.location) : ""}</p>
      <p>${esc(e.description)}</p>
      ${regBlock(e)}
    </div>
  </article>`;
}

/* ---------- Registration modal ---------- */
let rerender = () => {};
export function setRerender(fn) { rerender = fn; }

function ensureModal() {
  let m = $("#regModal");
  if (m) return m;
  document.body.insertAdjacentHTML("beforeend", `<dialog class="modal" id="regModal"><button class="modal__close" aria-label="Close">×</button><div id="regBody"></div></dialog>`);
  m = $("#regModal");
  m.querySelector(".modal__close").addEventListener("click", () => m.close());
  m.addEventListener("click", (e) => { if (e.target === m) m.close(); });
  return m;
}

function fieldHtml(f) {
  const req = f.required ? "required" : "";
  const star = f.required ? ' <span class="req">*</span>' : "";
  const name = `f_${f.id}`;
  const opts = (f.options || []).filter(Boolean);
  switch (f.type) {
    case "textarea": return `<label>${esc(f.label)}${star}<textarea name="${name}" rows="3" ${req}></textarea></label>`;
    case "select": return `<label>${esc(f.label)}${star}<select name="${name}" ${req}><option value="">${T("choose")}</option>${opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select></label>`;
    case "radio":
    case "checkbox":
      return `<fieldset class="choice" data-type="${f.type}" data-required="${f.required ? 1 : ""}" data-label="${esc(f.label)}"><legend>${esc(f.label)}${star}</legend>${opts
        .map((o) => `<label class="choice__opt"><input type="${f.type}" name="${name}" value="${esc(o)}" ${f.type === "radio" ? req : ""}/> ${esc(o)}</label>`).join("")}</fieldset>`;
    default: {
      const type = { email: "email", phone: "tel", number: "number", date: "date" }[f.type] || "text";
      return `<label>${esc(f.label)}${star}<input type="${type}" name="${name}" ${type === "number" ? 'min="0"' : ""} ${req} /></label>`;
    }
  }
}

export function openRegistration(ev) {
  const modal = ensureModal(), body = $("#regBody");
  body.innerHTML = `
    <p class="eyebrow eyebrow--dark">${T("register")}</p>
    <h2>${esc(ev.title)}</h2>
    <p class="modal__meta">${esc(whenText(ev))}${ev.location ? " · " + esc(ev.location) : ""}</p>
    <form class="form" id="regForm" novalidate>
      ${ev.form_fields.map(fieldHtml).join("")}
      <p class="form__err" id="regErr" hidden></p>
      <button class="btn btn--full" type="submit">${T("submit")}</button>
    </form>`;
  modal.showModal();
  $("#regForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target, err = $("#regErr");
    err.hidden = true;
    for (const fs of form.querySelectorAll('fieldset.choice[data-type="checkbox"][data-required="1"]')) {
      if (!fs.querySelector("input:checked")) { err.textContent = `${T("pleaseAnswer")}: ${fs.dataset.label}`; err.hidden = false; return; }
    }
    if (!form.reportValidity()) return;
    const fd = new FormData(form), answers = {};
    ev.form_fields.forEach((f) => { answers[f.id] = f.type === "checkbox" ? fd.getAll(`f_${f.id}`) : (fd.get(`f_${f.id}`) || "").toString().trim(); });
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      await data.store.register(ev, answers);
      data.counts[ev.id] = (data.counts[ev.id] || 0) + 1;
      body.innerHTML = `<div class="modal__done"><div class="modal__check">✓</div><h2>${T("thanks")}</h2><p>${esc(ev.title)}<br/>${esc(whenText(ev))}</p><button class="btn" id="doneBtn">OK</button></div>`;
      $("#doneBtn").addEventListener("click", () => modal.close());
      rerender();
    } catch (x) {
      err.textContent = x.message || T("tryAgain"); err.hidden = false; btn.disabled = false;
    }
  });
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-register]"); if (!b) return;
  const ev = data.events.find((x) => x.id === b.dataset.register);
  if (ev) openRegistration(ev);
});
