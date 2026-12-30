import { initLayout, onLang, T, L, $, ICONS, data } from "./layout.js";
import { esc } from "./store.js";
import { TEAMS, SOCIAL, CONTACT } from "./content.js";

const topic = $("#topic"), teamPick = $("#teamPick"), teamSelect = $("#teamSelect");
function renderTeams() {
  const cur = teamSelect.value;
  teamSelect.innerHTML = TEAMS.map((t) => `<option value="${t.id}">${esc(L(t.name))}</option>`).join("");
  if (cur) teamSelect.value = cur;
}
const syncTopic = () => { teamPick.hidden = topic.value !== "team"; };
topic.addEventListener("change", syncTopic);

// connect.html?team=media preselects the team
const qTeam = new URLSearchParams(location.search).get("team");
renderTeams();
if (qTeam && TEAMS.some((t) => t.id === qTeam)) { topic.value = "team"; teamSelect.value = qTeam; }
syncTopic();

document.querySelectorAll("[data-topic]").forEach((a) => a.addEventListener("click", () => { topic.value = a.dataset.topic; syncTopic(); }));

$("#connectForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const topicText = topic.options[topic.selectedIndex].text + (f.get("topic") === "team" ? `: ${teamSelect.options[teamSelect.selectedIndex].text}` : "");
  const subject = `EECT Youth: ${topicText} (${f.get("first")} ${f.get("last")})`;
  const body = `Name: ${f.get("first")} ${f.get("last")}\nEmail: ${f.get("email")}\nAbout: ${topicText}\n\n${f.get("message") || ""}`;
  $("#formOk").hidden = false;
  location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

$("#socialBtns").innerHTML = ["instagram", "tiktok"].map((k) =>
  `<a class="sbtn sbtn--${k}" href="${SOCIAL[k].url}" target="_blank" rel="noopener">${ICONS[k]}<span><b>${k === "instagram" ? "Instagram" : "TikTok"}</b><small>${esc(SOCIAL[k].handle)}</small></span></a>`).join("");

function renderWeekly() {
  const s = data.settings;
  if (!s?.weekly_enabled) { $("#weeklyBox").hidden = true; return; }
  const [h, m] = s.weekly_time.split(":").map(Number);
  const time = new Date(2000, 0, 1, h, m).toLocaleTimeString("en-CA", { hour: "numeric", minute: "2-digit" });
  $("#weeklyBox").innerHTML = `<b>${esc(s.weekly_title)}</b><span>${esc(T("every"))} ${esc(T("day" + s.weekly_day))} · ${esc(time)}${s.weekly_location ? " · " + esc(s.weekly_location) : ""}</span>`;
}
onLang(() => { renderTeams(); renderWeekly(); });
await initLayout("connect.html");
renderWeekly();
