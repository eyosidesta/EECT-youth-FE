import { initLayout, onLang, T, $ } from "./layout.js";
import { eventCard, upcoming, setRerender } from "./events-ui.js";

let filter = "all";
function render() {
  const list = upcoming().filter((e) => filter === "all" || e.audience === filter || e.audience === "all");
  $("#eventList").innerHTML = list.length ? list.map(eventCard).join("") : `<p class="events__empty">${T("noEvents")}</p>`;
}
$("#eventFilters").addEventListener("click", (ev) => {
  const btn = ev.target.closest(".chip"); if (!btn) return;
  filter = btn.dataset.filter;
  document.querySelectorAll("#eventFilters .chip").forEach((c) => c.classList.toggle("is-active", c === btn));
  render();
});
onLang(render);
setRerender(render);
await initLayout("events.html");
render();
