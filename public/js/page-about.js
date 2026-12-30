import { initLayout, $ } from "./layout.js";
import { esc } from "./store.js";
import { LEADERS } from "./content.js";

$("#leaders").innerHTML = LEADERS.map((p) => {
  const initials = p.name.split(" ").map((w) => w[0]).join("").slice(0, 2);
  const avatar = p.photo ? `<img class="member__avatar" src="${esc(p.photo)}" alt="${esc(p.name)}" />` : `<div class="member__avatar">${esc(initials)}</div>`;
  return `<div class="member">${avatar}<h3>${esc(p.name)}</h3><p>${esc(p.role)}</p></div>`;
}).join("");
await initLayout("about.html");
