/* =========================================================
   LEADERS DASHBOARD · Leaders & roles, activity log
   (super admin only)
   ========================================================= */
import { esc } from "./store.js";
import { formatDate } from "./time.js";
import { ROLE_NAMES } from "./admin-account.js";
import { $, ask, confirmLeave, toast } from "./admin-shared.js";

const day = (iso) => formatDate(iso, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const roleOptions = (selected) => ["editor", "admin"].map((r) => `<option value="${r}" ${r === selected ? "selected" : ""}>${ROLE_NAMES[r]}</option>`).join("");

export function initTeam({ store, onOpen }) {
  const open = (render) => async () => {
    if (!(await confirmLeave())) return;
    onOpen();
    try { await render(); } catch (x) { $("#panel").innerHTML = `<div class="empty"><p>${esc(x.message)}</p></div>`; }
  };
  $("#openTeam").addEventListener("click", open(() => renderTeam()));
  $("#openActivity").addEventListener("click", open(renderActivity));

  /** link: a new one-time link to show, as { token, text } */
  async function renderTeam(link) {
    const { members, invites } = await store.team();
    $("#panel").innerHTML = `
      <p class="eyebrow eyebrow--dark">Dashboard access</p>
      <h2>Leaders &amp; roles</h2>
      <p class="muted"><b>Editors</b> prepare drafts. <b>Admins</b> also publish, delete, see sign-ups and change the weekly program.</p>
      <form class="form box" id="teamInvite" style="margin-top:1.4rem">
        <h3>Invite a leader</h3>
        <div class="invite-row">
          <label>Email<input type="email" name="email" required /></label>
          <label>Role<select name="role">${roleOptions("editor")}</select></label>
          <button class="btn">Make invite link</button>
        </div>
      </form>
      ${link ? `<div class="box" id="newLink">
        <h3>${esc(link.text)}</h3>
        <p class="muted">Send this link only to them. It works once, and you will not be able to see it again.</p>
        <div class="link-row"><input readonly aria-label="One-time link" value="${esc(`${location.origin}${location.pathname}#invite=${link.token}`)}" /><button class="btn btn--sm" id="copyLink">Copy</button></div>
      </div>` : ""}
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last sign-in</th><th></th></tr></thead>
        <tbody>
          ${members.map((m) => `<tr data-id="${m.id}" data-name="${esc(m.name)}">
            <td>${esc(m.name)}</td><td>${esc(m.email)}</td>
            <td>${m.role === "super_admin" ? ROLE_NAMES[m.role] : `<select aria-label="Role for ${esc(m.name)}">${roleOptions(m.role)}</select>`}</td>
            <td>${m.last_login_at ? esc(day(m.last_login_at)) : "Never"}</td>
            <td>${m.role === "super_admin" ? "" : `<div class="row-btns"><button class="btn btn--light btn--sm" data-act="reset">Reset password</button><button class="btn btn--danger btn--sm" data-act="remove">Remove</button></div>`}</td>
          </tr>`).join("")}
          ${invites.map((i) => `<tr data-id="${i.id}" data-name="${esc(i.email)}">
            <td class="muted">Invited</td><td>${esc(i.email)}</td><td>${ROLE_NAMES[i.role]}</td><td class="muted">Link works until ${esc(day(i.expires_at))}</td>
            <td><button class="btn btn--light btn--sm" data-act="cancel">Cancel invite</button></td>
          </tr>`).join("")}
        </tbody>
      </table></div>`;

    const attempt = async (action) => {
      try { await action(); } catch (x) { toast(x.message, 5000); renderTeam().catch(() => {}); }
    };
    $("#teamInvite").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), email = fd.get("email").trim();
      attempt(async () => {
        const { token } = await store.invite(email, fd.get("role"));
        await renderTeam({ token, text: `Invite link for ${email}` });
      });
    });
    $("#copyLink")?.addEventListener("click", async () => {
      const input = $("#newLink input");
      try { await navigator.clipboard.writeText(input.value); toast("Link copied ✓"); }
      catch { input.select(); toast("Press Ctrl+C or ⌘C to copy the link."); }
    });
    const table = $("#panel table");
    table.addEventListener("change", (e) => {
      const { id, name } = e.target.closest("tr").dataset;
      attempt(async () => { await store.changeRole(id, e.target.value); toast(`${name} is now ${ROLE_NAMES[e.target.value]} ✓`); });
    });
    table.addEventListener("click", async (e) => {
      const act = e.target.dataset.act; if (!act) return;
      const { id, name } = e.target.closest("tr").dataset;
      if (act === "reset") attempt(async () => { const { token } = await store.resetLink(id); await renderTeam({ token, text: `Password reset link for ${name}` }); });
      if (act === "cancel") attempt(async () => { await store.cancelInvite(id); await renderTeam(); });
      if (act === "remove" && (await ask(`Remove ${name} from the dashboard? They are signed out right away. Events they made stay.`, "Remove"))) {
        attempt(async () => { await store.removeLeader(id); await renderTeam(); toast(`${name} was removed`); });
      }
    });
  }

  async function renderActivity() {
    const list = await store.activity();
    $("#panel").innerHTML = `
      <p class="eyebrow eyebrow--dark">Dashboard access</p>
      <h2>Activity log</h2>
      <p class="muted">The latest 200 changes leaders made.</p>
      ${list.length ? `<div class="table-wrap" style="margin-top:1.4rem"><table>
        <thead><tr><th>When</th><th>Who</th><th>What</th></tr></thead>
        <tbody>${list.map((a) => `<tr><td>${esc(day(a.created_at))}</td><td>${esc(a.user_name)}</td><td>${esc(a.action)}</td></tr>`).join("")}</tbody>
      </table></div>` : '<div class="empty">Nothing yet.</div>'}`;
  }
}
