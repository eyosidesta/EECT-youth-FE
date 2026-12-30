/* =========================================================
   LEADERS DASHBOARD · Signing in, invite links, own password
   ========================================================= */
import { esc } from "./store.js";
import { $, S, confirmLeave, toast } from "./admin-shared.js";

export const ROLE_NAMES = { super_admin: "Super admin", admin: "Admin", editor: "Editor" };

/** Runs a form's action on submit, showing any error inside the form. */
function onSubmit(form, errorBox, action) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const button = $("button:not([type=button])", form);
    errorBox.hidden = true; button.disabled = true;
    try { await action(new FormData(form)); }
    catch (x) { errorBox.textContent = x.message; errorBox.hidden = false; }
    button.disabled = false;
  });
}
function checkRepeated(fd) {
  if (fd.get("password") !== fd.get("again")) throw new Error("The two passwords are not the same.");
}

/** Resolves with the leader once they are signed in. */
export async function initAccount({ store, onOpen }) {
  const user = await signedIn(store);
  $("#login").hidden = true;
  $("#signOut").hidden = $("#account").hidden = false;
  $("#account").textContent = `${user.name} · ${ROLE_NAMES[user.role]}`;
  $("#account").title = "Change your password";
  $("#account").addEventListener("click", async () => { if (await confirmLeave()) { onOpen(); openPassword(store, user); } });
  $("#signOut").addEventListener("click", async () => {
    if (!(await confirmLeave())) return;
    try { await store.signOut(); S.dirty = false; location.reload(); } catch (x) { toast(x.message); }
  });
  return user;
}

async function signedIn(store) {
  const loginError = $("#loginErr");
  const showError = (x) => { loginError.textContent = x.message; loginError.hidden = false; };

  const token = new URLSearchParams(location.hash.slice(1)).get("invite");
  if (token) {
    history.replaceState(null, "", location.pathname); // keep the one-time link out of the browser history
    try {
      const invite = await store.checkInvite(token);
      return await joinWith(store, token, invite);
    } catch (x) { showError(x); }
  } else {
    try {
      const user = await store.session();
      if (user) return user;
    } catch (x) { showError(x); }
  }
  $("#login").hidden = false;
  return new Promise((done) => onSubmit($("#loginForm"), loginError, async (fd) => done(await store.signIn(fd.get("email"), fd.get("password")))));
}

function joinWith(store, token, { email, role, name, is_reset }) {
  const form = $("#inviteForm");
  $("#inviteTitle").textContent = is_reset ? "Choose a new password" : "Welcome to the team";
  $("#inviteInfo").textContent = is_reset ? `For ${email}` : `You will sign in as ${email}. Your role: ${ROLE_NAMES[role]}.`;
  form.username.value = email;
  form.name.value = name;
  $("#inviteName").hidden = is_reset;
  $("#loginForm").hidden = true; form.hidden = false; $("#login").hidden = false;
  return new Promise((done) => onSubmit(form, $("#inviteErr"), async (fd) => {
    checkRepeated(fd);
    done(await store.acceptInvite(token, fd.get("name"), fd.get("password")));
  }));
}

function openPassword(store, user) {
  $("#panel").innerHTML = `
    <p class="eyebrow eyebrow--dark">${esc(user.email)}</p>
    <h2>Change your password</h2>
    <form class="form box box--narrow" id="passwordForm" style="margin-top:1.4rem">
      <input type="email" autocomplete="username" value="${esc(user.email)}" hidden />
      <label>Current password<input type="password" name="current" required autocomplete="current-password" /></label>
      <label>New password (at least 10 characters)<input type="password" name="password" required minlength="10" maxlength="200" autocomplete="new-password" /></label>
      <label>Type the new password again<input type="password" name="again" required autocomplete="new-password" /></label>
      <p class="form__err" id="passwordErr" hidden></p>
      <button class="btn">Change password</button>
    </form>`;
  const form = $("#passwordForm");
  onSubmit(form, $("#passwordErr"), async (fd) => {
    checkRepeated(fd);
    await store.changePassword(fd.get("current"), fd.get("password"));
    form.reset();
    toast("Password changed ✓ Your other devices were signed out.", 4000);
  });
}
