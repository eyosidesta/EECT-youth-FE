import { initLayout, $, data, weeklyTime } from "./layout.js";
import { esc } from "./store.js";
import { LEADERS, VIDEOS } from "./content.js";
import { backgroundVideo } from "./bg-video.js";

backgroundVideo($(".about-hero"), VIDEOS.about);

$("#leaders").innerHTML = LEADERS.map((p) => {
  const initials = p.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
  const avatar = p.photo ? `<img class="member__avatar" src="${esc(p.photo)}" alt="${esc(p.name)}" />` : `<div class="member__avatar">${esc(initials)}</div>`;
  return `<div class="member">${avatar}<h3>${esc(p.name)}</h3>${p.role ? `<p>${esc(p.role)}</p>` : ""}</div>`;
}).join("");
await initLayout("about.html");
if (data.settings?.weekly_end_time) $("#saturdayTime").textContent = weeklyTime(data.settings);
