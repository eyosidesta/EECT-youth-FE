/* Shared bits for the Leaders Dashboard modules */
export const $ = (s, root = document) => root.querySelector(s);
export const S = { dirty: false, user: null };
const RANK = { editor: 0, admin: 1, super_admin: 2 };
/** Only decides what to show. The backend checks every request itself. */
export const can = (role) => RANK[S.user.role] >= RANK[role];
export const clone = (o) => JSON.parse(JSON.stringify(o));
export function toast(msg, ms = 2600) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), ms); }
// In-page yes/no dialog (browser confirm() is blocked in some embeds)
export function ask(message, yes = "Yes", no = "Cancel") {
  let d = $("#askDialog");
  if (!d) {
    document.body.insertAdjacentHTML("beforeend", `<dialog class="modal ask" id="askDialog"><p id="askMsg"></p><div class="ask__btns"><button class="btn btn--light btn--sm" value="no" id="askNo"></button><button class="btn btn--sm" value="yes" id="askYes"></button></div></dialog>`);
    d = $("#askDialog");
  }
  $("#askMsg").textContent = message; $("#askYes").textContent = yes; $("#askNo").textContent = no;
  return new Promise((res) => {
    const done = (v) => { d.close(); res(v); };
    $("#askYes").onclick = () => done(true);
    $("#askNo").onclick = () => done(false);
    d.oncancel = () => res(false);
    d.showModal();
  });
}
export async function confirmLeave() { return !S.dirty || ask("You have unsaved changes. Discard them?", "Discard", "Keep editing"); }
export function markDirty() { S.dirty = true; const n = $("#dirtyNote"); if (n) n.textContent = "Unsaved changes"; }
window.addEventListener("beforeunload", (e) => { if (S.dirty) e.preventDefault(); });
