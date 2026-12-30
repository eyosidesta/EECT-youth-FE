import { initLayout, onLang, T, L, $, data } from "./layout.js";
import { eventCard, upcoming, setRerender } from "./events-ui.js";
import { esc } from "./store.js";
let RETREATS = [];

/* ---------- Next retreat (events marked "Retreat" in the Leaders Dashboard) ---------- */
function renderNext() {
  const list = upcoming().filter((e) => e.category === "retreat");
  $("#nextRetreat").hidden = !list.length;
  $("#nextRetreatList").innerHTML = list.map(eventCard).join("");
}

/* ---------- Past retreats ---------- */
const avatar = (g) => g.photo
  ? `<img class="guest__photo" src="${esc(g.photo)}" alt="${esc(g.name)}" />`
  : `<div class="guest__photo">${esc(g.name.split(" ").map((w) => w[0]).join("").slice(0, 2))}</div>`;

function renderPast() {
  const sorted = [...RETREATS].sort((a, b) => (b.year || 0) - (a.year || 0));
  sortedCache = sorted;
  if (!sorted.length) {
    $("#yearNav").hidden = true;
    $("#retreats").innerHTML = `<section class="retreat"><div class="container"><p class="events__empty" style="color:var(--muted)">${T("noRetreats")}</p></div></section>`;
    return;
  }
  $("#yearNav").hidden = false;
  $("#yearNav").innerHTML = `<div class="container"><span>${T("pastRetreats")}:</span>${sorted.map((r, i) => `<a href="#r${i}">${esc(r.title)}</a>`).join("")}</div>`;
  $("#retreats").innerHTML = sorted.map((r, i) => `
  <section class="retreat ${i % 2 ? "retreat--tint" : ""}" id="r${i}">
    <div class="container">
      <div class="retreat__head">
        <div class="retreat__year">${esc(r.year ?? "")}</div>
        <div>
          ${r.theme ? `<p class="eyebrow eyebrow--dark">${T("theme")}: ${esc(L(r.theme))}</p>` : ""}
          <h2>${esc(L(r.title))}</h2>
          <div class="retreat__facts">
            ${r.dates ? `<span>🗓 ${esc(r.dates)}</span>` : ""}${r.location ? `<span>📍 ${esc(r.location)}</span>` : ""}${r.attendees ? `<span>👥 ${r.attendees} ${T("attended")}</span>` : ""}
          </div>
        </div>
      </div>

      <div class="retreat__grid">
        <div>
          ${r.verse ? `<blockquote class="retreat__verse">${esc(L(r.verse))}</blockquote>` : ""}
          <p class="retreat__summary">${esc(L(r.summary))}</p>
          ${r.highlights?.length ? `<h3>${T("highlights")}</h3><ul class="checks checks--compact">${r.highlights.map((h) => `<li>${esc(L(h))}</li>`).join("")}</ul>` : ""}
        </div>
        <div>
          ${r.guests?.length ? `<h3>${T("guests")}</h3><div class="guests">${r.guests.map((g) => `<div class="guest">${avatar(g)}<div><b>${esc(g.name)}</b><small>${esc(L(g.role))}</small></div></div>`).join("")}</div>` : ""}
          ${r.testimonies?.length ? r.testimonies.map((q) => `<figure class="quote"><blockquote>“${esc(L(q.quote))}”</blockquote><figcaption>${esc(q.name)}</figcaption></figure>`).join("") : ""}
        </div>
      </div>

      ${r.photos?.length ? `<h3>${T("photos")}</h3>
      <div class="gallery">${r.photos.map((p, j) => p.src
        ? `<button class="gallery__item" data-r="${i}" data-p="${j}"><img src="${esc(p.src)}" alt="${esc(p.caption || "")}" loading="lazy" />${p.caption ? `<span>${esc(p.caption)}</span>` : ""}</button>`
        : `<div class="gallery__item gallery__item--empty"><span>📷</span><small>${esc(p.caption || T("photoSoon"))}</small></div>`).join("")}</div>` : ""}

      ${r.videos?.length ? `<h3>${T("videos")}</h3>
      <div class="videos">${r.videos.map(videoHtml).join("")}</div>` : ""}
    </div>
  </section>`).join("");
}

function videoHtml(v) {
  if (v.youtube) return `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}" title="${esc(v.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe><p>${esc(v.title)}</p></div>`;
  if (v.url && /^https?:\/\//i.test(v.url)) {
    const site = /tiktok/i.test(v.url) ? "TikTok" : /instagram/i.test(v.url) ? "Instagram" : "";
    return `<a class="video video--link" href="${esc(v.url)}" target="_blank" rel="noopener"><span>▶</span><p>${esc(v.title)}</p><small>${T("watchOn")} ${site || T("link")} ↗</small></a>`;
  }
  return `<div class="video video--empty"><span>▶</span><p>${esc(v.title)} · ${T("videoSoon")}</p></div>`;
}

/* ---------- Lightbox ---------- */
let sortedCache = [], lbR = 0, lbP = 0;
const lb = $("#lightbox");
function photosOf(r) { return sortedCache[r].photos.filter((p) => p.src); }
function showLb() {
  const all = sortedCache[lbR].photos, p = all[lbP];
  $("#lbMedia").innerHTML = `<img src="${esc(p.src)}" alt="${esc(p.caption || "")}" />`;
  $("#lbCaption").textContent = `${p.caption || ""}`;
}
function step(dir) {
  const all = sortedCache[lbR].photos;
  do { lbP = (lbP + dir + all.length) % all.length; } while (!all[lbP].src);
  showLb();
}
document.addEventListener("click", (e) => {
  const b = e.target.closest(".gallery__item[data-r]"); if (!b) return;
  lbR = +b.dataset.r; lbP = +b.dataset.p; showLb(); lb.showModal();
});
lb.querySelector(".modal__close").addEventListener("click", () => lb.close());
lb.querySelector(".lightbox__prev").addEventListener("click", () => step(-1));
lb.querySelector(".lightbox__next").addEventListener("click", () => step(1));
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
document.addEventListener("keydown", (e) => {
  if (!lb.open || photosOf(lbR).length < 2) return;
  if (e.key === "ArrowLeft") step(-1);
  if (e.key === "ArrowRight") step(1);
});

const renderAll = () => { renderNext(); renderPast(); };
onLang(renderAll);
setRerender(renderNext);
$("#retreats").innerHTML = '<p class="events__empty">…</p>';
await initLayout("retreats.html");
try { RETREATS = await data.store.listRetreats(); } catch (x) { console.error(x); }
renderAll();
