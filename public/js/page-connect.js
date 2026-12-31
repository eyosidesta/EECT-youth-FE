import { initLayout, onLang, T, L, $, ICONS, data, weeklyTime } from "./layout.js";
import { esc, getStore } from "./store.js";
import { TEAMS, SOCIAL } from "./content.js";

const topic = $("#topic"), teamPick = $("#teamPick"), teamSelect = $("#teamSelect");
function renderTeams() {
  const cur = teamSelect.value;
  teamSelect.innerHTML = TEAMS.map((t) => `<option value="${t.id}">${esc(L(t.name))}</option>`).join("");
  if (cur) teamSelect.value = cur;
}
const syncTopic = () => { teamPick.hidden = topic.value !== "team"; };
topic.addEventListener("change", syncTopic);

// connect.html?topic=bible preselects the topic, and ?team=media the team
const query = new URLSearchParams(location.search), qTeam = query.get("team"), qTopic = query.get("topic");
renderTeams();
if (qTeam && TEAMS.some((t) => t.id === qTeam)) { topic.value = "team"; teamSelect.value = qTeam; }
else if ([...topic.options].some((o) => o.value === qTopic)) {
  topic.value = qTopic;
  $("#connectForm").scrollIntoView({ block: "center" });
}
syncTopic();

document.querySelectorAll("[data-topic]").forEach((a) => a.addEventListener("click", () => { topic.value = a.dataset.topic; syncTopic(); }));

$("#connectForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target, f = Object.fromEntries(new FormData(form)), button = $("button[type=submit]", form);
  $("#formOk").hidden = $("#formErr").hidden = true;
  button.disabled = true;
  try {
    const store = await getStore();
    await store.sendMessage({ name: `${f.first} ${f.last}`, email: f.email, phone: f.phone, topic: f.topic, team: f.topic === "team" ? f.team : "", message: f.message });
    form.reset(); syncTopic();
    $("#formOk").hidden = false;
  } catch (x) { $("#formErr").textContent = x.message; $("#formErr").hidden = false; }
  button.disabled = false;
});

$("#socialBtns").innerHTML = ["instagram", "tiktok"].map((k) =>
  `<a class="sbtn sbtn--${k}" href="${SOCIAL[k].url}" target="_blank" rel="noopener">${ICONS[k]}<span><b>${k === "instagram" ? "Instagram" : "TikTok"}</b><small>${esc(SOCIAL[k].handle)}</small></span></a>`).join("");

function renderWeekly() {
  const s = data.settings;
  if (!s?.weekly_enabled) { $("#weeklyBox").hidden = true; return; }
  const time = weeklyTime(s);
  $("#weeklyBox").innerHTML = `<b>${esc(s.weekly_title)}</b><span>${esc(T("every"))} ${esc(T("day" + s.weekly_day))} · ${esc(time)}${s.weekly_location ? " · " + esc(s.weekly_location) : ""}</span>`;
}
onLang(() => { renderTeams(); renderWeekly(); });
await initLayout("connect.html");
renderWeekly();
