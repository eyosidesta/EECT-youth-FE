/* =========================================================
   SHARED LAYOUT for every public page:
   top bar (countdown, socials, language), header/nav, footer,
   English/Amharic switching, and the data load.
   Each page's HTML has <div id="site-header"></div> and <div id="site-footer"></div>.
   ========================================================= */
import { getStore, countdownTarget, esc } from "./store.js";
import { AM, UI_EN } from "./i18n.js";
import { DEMO_MODE } from "./config.js";
import { SOCIAL, CONTACT } from "./content.js";

export let lang = (() => { try { return localStorage.getItem("lang") || "en"; } catch { return "en"; } })();
export const T = (k) => (lang === "am" && AM[k]) || UI_EN[k] || k;
export const L = (v) => (v && typeof v === "object" ? (lang === "am" && v.am) || v.en : v ?? "");
export const $ = (s, r = document) => r.querySelector(s);

export const ICONS = {
  instagram: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.8 5.8 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
};

const NAV = [
  ["index.html", "navHome", "Home"],
  ["about.html", "navAbout", "About"],
  ["events.html", "navEvents", "Events"],
  ["teams.html", "navTeams", "Teams"],
  ["retreats.html", "navRetreats", "Retreats"],
];

function headerHtml(page) {
  return `
  ${DEMO_MODE ? '<div class="reviewbar">Sample site for team review · events, names and photos are placeholders</div>' : ""}
  <div class="topbar">
    <div class="container topbar__inner">
      <a class="live" href="events.html" id="liveLink" hidden><span class="live__dot"></span><span id="cdLabel"></span> <span id="countdown"></span></a>
      <nav class="topbar__links">
        <a href="${SOCIAL.instagram.url}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.instagram}</a>
        <a href="${SOCIAL.tiktok.url}" target="_blank" rel="noopener" aria-label="TikTok">${ICONS.tiktok}</a>
        <button class="lang" id="langToggle" aria-label="Switch language">አማርኛ</button>
      </nav>
    </div>
  </div>
  <header class="header">
    <div class="container header__inner">
      <a href="index.html" class="brand">
        <span class="brand__mark" aria-hidden="true">✝</span>
        <span class="brand__text"><strong>EECT Youth</strong><small>Ethiopian Evangelical Church · Toronto</small></span>
      </a>
      <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav class="nav" id="nav">
        ${NAV.map(([href, key, label]) => `<a href="${href}" class="${page === href ? "is-current" : ""}" data-i18n="${key}">${label}</a>`).join("")}
        <a href="connect.html" class="btn btn--sm ${page === "connect.html" ? "is-current" : ""}" data-i18n="navConnect">Connect</a>
      </nav>
    </div>
  </header>`;
}

function footerHtml() {
  return `
  <footer class="footer">
    <div class="container footer__grid">
      <div>
        <div class="brand brand--footer"><span class="brand__mark">✝</span><span class="brand__text"><strong>EECT Youth</strong><small>Ethiopian Evangelical Church · Toronto</small></span></div>
        <p data-i18n="footBlurb">Follow us on Instagram and TikTok to stay updated and grow in faith with us.</p>
        <div class="social">
          <a href="${SOCIAL.instagram.url}" target="_blank" rel="noopener" aria-label="Instagram">${ICONS.instagram}</a>
          <a href="${SOCIAL.tiktok.url}" target="_blank" rel="noopener" aria-label="TikTok">${ICONS.tiktok}</a>
        </div>
      </div>
      <div>
        <h4 data-i18n="footLinks">Explore</h4>
        ${NAV.map(([href, key, label]) => `<a href="${href}" data-i18n="${key}">${label}</a>`).join("")}
        <a href="connect.html" data-i18n="navConnect">Connect</a>
      </div>
      <div>
        <h4 data-i18n="footAddr">Find us</h4>
        <p>${esc(CONTACT.address)}</p>
        <p><a href="mailto:${esc(CONTACT.email)}">${esc(CONTACT.email)}</a><br /><a href="tel:${esc(CONTACT.phone.replace(/[^\d+]/g, ""))}">${esc(CONTACT.phone)}</a></p>
        <a href="admin.html" class="footer__admin" data-i18n="leadersLogin">Leaders login</a>
      </div>
    </div>
    <div class="footer__bottom container">© ${new Date().getFullYear()} Ethiopian Evangelical Church Toronto · Young Adults Ministry</div>
  </footer>`;
}

/* ---------- Language ---------- */
const EN = {};
const langListeners = [];
export const onLang = (fn) => langListeners.push(fn);
export function captureEnglish(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => { if (!(el.dataset.i18n in EN)) EN[el.dataset.i18n] = el.innerHTML; });
}
export function applyLang(root = document) {
  captureEnglish(root);
  const dict = lang === "am" ? AM : EN;
  document.documentElement.lang = lang;
  root.querySelectorAll("[data-i18n]").forEach((el) => { const v = dict[el.dataset.i18n] ?? EN[el.dataset.i18n]; if (v !== undefined) el.innerHTML = v; });
  const b = $("#langToggle"); if (b) b.textContent = lang === "am" ? "English" : "አማርኛ";
}

/* ---------- Data (events, registrations count, weekly program) ---------- */
/** "6:30 p.m. – 9:00 p.m." */
export function weeklyTime({ weekly_time, weekly_end_time }) {
  const show = (time) => { const [h, m] = time.split(":").map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" }); };
  return [weekly_time, weekly_end_time].filter(Boolean).map(show).join(" – ");
}
export const data = { store: null, events: [], counts: {}, settings: null };
async function loadData() {
  try {
    data.store = await getStore();
    [data.events, data.counts, data.settings] = await Promise.all([data.store.listEvents(), data.store.counts(), data.store.getSettings()]);
  } catch (x) { console.error(x); data.error = x; }
  return data;
}

/* ---------- Countdown ---------- */
let target = null;
const targetListeners = [];
export const onTarget = (fn) => targetListeners.push(fn);
export const getTarget = () => target;
export function parts(ms) {
  let s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60); s %= 60;
  return { d, h, m, s };
}
const p2 = (n) => String(n).padStart(2, "0");
function tick() {
  const now = new Date();
  if (!target || new Date(target.ends_at) <= now) {
    target = countdownTarget(data.events, data.settings, now);
    targetListeners.forEach((fn) => fn(target));
  }
  const link = $("#liveLink");
  if (!target) { link.hidden = true; return; }
  link.hidden = false;
  const live = new Date(target.starts_at) <= now;
  const title = target.title;
  $("#cdLabel").textContent = live ? `${title}:` : `${title} ${T("in")}`;
  const { d, h, m, s } = parts(new Date(target.starts_at) - now);
  $("#countdown").textContent = live ? T("happeningNow") : `${d}${T("dShort")} : ${p2(h)} : ${p2(m)} : ${p2(s)}`;
  document.querySelectorAll("[data-clock]").forEach((el) => {
    el.innerHTML = live
      ? `<div class="clock__live">● ${T("happeningNow")}</div>`
      : [[d, "days"], [h, "hrs"], [m, "min"], [s, "sec"]].map(([v, k]) => `<div><b>${k === "days" ? v : p2(v)}</b><small>${T(k)}</small></div>`).join("");
  });
}

/* Home page: the menu sits on the video until you scroll or open it (see .nav-over in styles.css) */
function menuOverVideo() {
  const topbar = $(".topbar"), header = $(".header");
  const measure = () => document.documentElement.style.setProperty("--head-h", `${topbar.offsetHeight + header.offsetHeight}px`);
  const solid = () => header.classList.toggle("is-solid", scrollY > topbar.offsetHeight || $("#nav").classList.contains("is-open"));
  const sizes = new ResizeObserver(measure);
  sizes.observe(topbar); sizes.observe(header);
  addEventListener("scroll", solid, { passive: true });
  $("#burger").addEventListener("click", solid);
  measure(); solid();
}

/* ---------- Init ---------- */
export async function initLayout(page) {
  $("#site-header").outerHTML = headerHtml(page);
  $("#site-footer").outerHTML = footerHtml();
  const burger = $("#burger"), nav = $("#nav");
  burger.addEventListener("click", () => burger.setAttribute("aria-expanded", nav.classList.toggle("is-open")));
  if (document.body.classList.contains("nav-over")) menuOverVideo();
  $("#langToggle").addEventListener("click", () => {
    lang = lang === "am" ? "en" : "am";
    try { localStorage.setItem("lang", lang); } catch {}
    applyLang();
    langListeners.forEach((fn) => fn(lang));
    tick();
  });
  applyLang();
  await loadData();
  tick(); setInterval(tick, 1000);
  return data;
}
