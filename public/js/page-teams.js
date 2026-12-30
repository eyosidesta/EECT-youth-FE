import { initLayout, onLang, T, L, $ } from "./layout.js";
import { esc } from "./store.js";
import { TEAMS } from "./content.js";

function render() {
  $("#teams").innerHTML = TEAMS.map((t) => `
    <article class="teamcard ${t.color}" id="${t.id}">
      <div class="teamcard__head">
        <span class="teamcard__icon">${t.icon}</span>
        <div><h3>${esc(L(t.name))}</h3><p>${esc(L(t.tagline))}</p></div>
      </div>
      <div class="teamcard__body">
        <p>${esc(L(t.about))}</p>
        <h4>${T("whatWeDo")}</h4>
        <ul>${t.does.map((d) => `<li>${esc(L(d))}</li>`).join("")}</ul>
        <div class="teamcard__foot">
          <span>🗓 ${esc(L(t.meets))}</span><span class="verse verse--dark">${esc(t.verse)}</span>
        </div>
        <a class="btn btn--sm" href="connect.html?team=${encodeURIComponent(t.id)}">${T("joinTeam")}</a>
      </div>
    </article>`).join("");
}
onLang(render);
render();
await initLayout("teams.html");
