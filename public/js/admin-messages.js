/* =========================================================
   LEADERS DASHBOARD · Messages from the Connect page
   (admins only: they can hold prayer requests)
   ========================================================= */
import { esc } from "./store.js";
import { formatDate } from "./time.js";
import { TEAMS } from "./content.js";
import { $, ask, confirmLeave, toast } from "./admin-shared.js";

const TOPICS = { visit: "New / planning to visit", team: "Join a team", bible: "Bible study", prayer: "Prayer request", christ: "Wants to follow Jesus", other: "Something else" };
const topicText = (m) => TOPICS[m.topic] + (m.topic === "team" ? `: ${TEAMS.find((t) => t.id === m.team)?.name.en ?? m.team}` : "");

export function initMessages({ store, onOpen }) {
  let list = [];
  const menu = $("#openMessages");
  menu.hidden = false;

  async function refresh() {
    list = await store.listMessages();
    const waiting = list.filter((m) => !m.done).length;
    menu.innerHTML = `Messages${waiting ? ` <span class="pill pill--star">${waiting} new</span>` : ""}`;
  }

  menu.addEventListener("click", async () => {
    if (!(await confirmLeave())) return;
    onOpen();
    try { await refresh(); render(); }
    catch (x) { $("#panel").innerHTML = `<div class="empty"><p>${esc(x.message)}</p></div>`; }
  });

  function render() {
    $("#panel").innerHTML = `
      <p class="eyebrow eyebrow--dark">Connect page</p>
      <h2>Messages</h2>
      <p class="muted">Bible study requests, people joining a team, prayer requests and first visits. Please keep prayer requests private.</p>
      <div id="messageList" style="margin-top:1.4rem">${list.map((m) => `
        <article class="box message ${m.done ? "message--done" : ""}" data-id="${esc(m.id)}">
          <div class="message__head"><h3>${esc(m.name)}</h3><span class="pill pill--reg">${esc(topicText(m))}</span><small class="muted">${esc(formatDate(m.created_at, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}</small></div>
          <p><a href="mailto:${esc(m.email)}">${esc(m.email)}</a>${m.phone ? ` · <a href="tel:${esc(m.phone.replace(/[^\d+]/g, ""))}">${esc(m.phone)}</a>` : ""}</p>
          ${m.message ? `<p class="message__text">${esc(m.message)}</p>` : ""}
          <div class="row-btns">
            <button class="btn btn--light btn--sm" data-act="done">${m.done ? "Move back to new" : "✓ Mark as done"}</button>
            <button class="btn btn--danger btn--sm" data-act="delete">Delete</button>
          </div>
        </article>`).join("") || '<div class="empty">No messages yet.</div>'}</div>`;
    $("#messageList").addEventListener("click", async (e) => {
      const act = e.target.dataset.act; if (!act) return;
      const m = list.find((x) => x.id === e.target.closest("[data-id]").dataset.id);
      if (act === "delete" && !(await ask(`Delete the message from ${m.name}? This cannot be undone.`, "Delete"))) return;
      try {
        await (act === "done" ? store.setMessageDone(m.id, !m.done) : store.deleteMessage(m.id));
        await refresh(); render();
      } catch (x) { toast(x.message, 5000); }
    });
  }

  return { refresh };
}
