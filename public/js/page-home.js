import { initLayout, onLang, onTarget, getTarget, T, $, ICONS, data, weeklyTime } from "./layout.js";
import { eventCard, upcoming, whenText, regBlock, setRerender } from "./events-ui.js";
import { esc, DAYS } from "./store.js";
import { SOCIAL, VIDEOS } from "./content.js";
import { backgroundVideo } from "./bg-video.js";

backgroundVideo($(".hero"), VIDEOS.home);

function renderFeature() {
  const t = getTarget(), card = $("#featureCard");
  if (!t) { card.hidden = true; return; }
  card.hidden = false;
  card.innerHTML = `
    <p class="feature__label">${t.weekly ? T("nextUp") : "★ " + T("featured")}</p>
    <h3>${esc(t.title)}</h3>
    <p class="feature__meta">${esc(whenText(t))}${t.location ? " · " + esc(t.location) : ""}</p>
    <div class="clock" data-clock></div>
    ${t.weekly ? "" : regBlock(t, { big: true })}`;
}

function renderWeekly() {
  const s = data.settings, el = $("#weeklyStrip");
  if (!s?.weekly_enabled) { el.hidden = true; return; }
  const time = weeklyTime(s);
  el.hidden = false;
  el.innerHTML = `<div class="container"><b>${esc(s.weekly_title)}</b> · ${esc(T("every"))} ${esc(T("day" + s.weekly_day))} · ${esc(time)}${s.weekly_location ? " · " + esc(s.weekly_location) : ""}</div>`;
}

function renderEvents() {
  const list = upcoming().slice(0, 3);
  $("#homeEvents").innerHTML = list.length ? list.map(eventCard).join("") : `<p class="events__empty">${T("noEvents")}</p>`;
}

function renderSocial() {
  $("#socialBtns").innerHTML = ["instagram", "tiktok"].map((k) =>
    `<a class="sbtn sbtn--${k}" href="${SOCIAL[k].url}" target="_blank" rel="noopener">${ICONS[k]}<span><b>${k === "instagram" ? "Instagram" : "TikTok"}</b><small>${esc(SOCIAL[k].handle)}</small></span></a>`).join("");
}

const renderAll = () => { renderFeature(); renderWeekly(); renderEvents(); };
renderSocial();
onTarget(renderFeature);
onLang(renderAll);
setRerender(renderAll);
await initLayout("index.html");
renderAll();
