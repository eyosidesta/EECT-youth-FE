import { initLayout, onLang, T, $ } from "./layout.js";
import { eventCard, upcoming, setRerender } from "./events-ui.js";

function render() {
  const list = upcoming();
  $("#eventList").innerHTML = list.length ? list.map(eventCard).join("") : `<p class="events__empty">${T("noEvents")}</p>`;
}
onLang(render);
setRerender(render);
await initLayout("events.html");
render();
