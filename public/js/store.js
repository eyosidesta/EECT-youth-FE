/* =========================================================
   DATA LAYER
   One interface, two sources:
   - Live: our API, backed by PostgreSQL
   - Demo: localStorage (this browser only)
   ========================================================= */
import { DEMO_MODE } from "./config.js";
import { SAMPLE_RETREATS } from "./content.js";
import { fromToronto, torontoDay, torontoParts } from "./time.js";

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const FIELD_TYPES = {
  text: "Short answer",
  textarea: "Long answer",
  email: "Email",
  phone: "Phone",
  number: "Number",
  date: "Date",
  select: "Dropdown",
  radio: "Multiple choice",
  checkbox: "Checkboxes",
};
export const HAS_OPTIONS = ["select", "radio", "checkbox"];

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Ready-made form templates for leaders ---------- */
const f = (label, type, required = true, options = []) => ({ id: uid(), label, type, required, options });
export const TEMPLATES = {
  basic: () => [f("Full name", "text"), f("Email", "email"), f("Phone", "phone", false)],
  retreat: () => [
    f("Full name", "text"), f("Email", "email"), f("Phone", "phone"), f("Age", "number"),
    f("Emergency contact (name & phone)", "text"),
    f("T-shirt size", "select", true, ["XS", "S", "M", "L", "XL", "XXL"]),
    f("Allergies or medical needs", "textarea", false),
    f("I need a ride", "radio", true, ["Yes", "No"]),
  ],
  dinner: () => [
    f("Full name", "text"), f("Email", "email"), f("Phone", "phone", false),
    f("Number of guests (including you)", "number"),
    f("Dietary needs", "checkbox", false, ["Vegetarian", "Fasting (ጾም) food", "Gluten-free", "Nut allergy"]),
    f("Can you help with setup or serving?", "radio", false, ["Yes", "No"]),
  ],
};

/* ---------- Answers → registrant name/email (for lists) ---------- */
export function pickNameEmail(fields, answers) {
  const nameF = fields.find((x) => x.type === "text" && /name/i.test(x.label)) || fields.find((x) => x.type === "text");
  const emailF = fields.find((x) => x.type === "email");
  return { name: nameF ? answers[nameF.id] || "" : "", email: emailF ? answers[emailF.id] || "" : "" };
}

/* ---------- Registration status helper ---------- */
export function registrationState(ev, count) {
  if (!ev.registration_enabled) return { open: false, reason: "none" };
  const now = new Date();
  if (ev.registration_deadline && now > new Date(ev.registration_deadline)) return { open: false, reason: "closed" };
  if (now > new Date(ev.ends_at || ev.starts_at)) return { open: false, reason: "closed" };
  if (ev.capacity && count >= ev.capacity) return { open: false, reason: "full" };
  return { open: true, spotsLeft: ev.capacity ? ev.capacity - count : null };
}

/* =========================================================
   DEMO STORE (localStorage)
   ========================================================= */
const KEY = "eect-youth-demo-v4";
// Browser storage can be missing in embedded viewers: fall back to memory for this visit
const mem = {};
const ls = {
  get(k) { try { return localStorage.getItem(k); } catch { return mem[k] ?? null; } },
  set(k, v) {
    try { localStorage.setItem(k, v); }
    catch (x) { if (x && x.name === "QuotaExceededError") throw x; mem[k] = v; }
  },
  del(k) { try { localStorage.removeItem(k); } catch {} delete mem[k]; },
};
const at = (...when) => fromToronto(...when).toISOString();

function seed() {
  return {
    settings: { weekly_enabled: true, weekly_title: "Saturday Youth Program", weekly_day: 6, weekly_time: "18:30", weekly_end_time: "21:00", weekly_location: "Youth Room" },
    events: [
      { id: uid(), title: "Youth Christmas Dinner Night", description: "An evening of Ethiopian food, worship, games and a short Christmas message. Bring a friend!", starts_at: at(2026, 12, 19, 18), ends_at: at(2026, 12, 19, 22), location: "Church Fellowship Hall", audience: "all", published: true, featured: true, registration_enabled: true, registration_deadline: at(2026, 12, 16, 23, 59), capacity: 120, form_fields: TEMPLATES.dinner(), created_at: new Date().toISOString() },
      { id: uid(), title: "New Year’s Eve Prayer Night", description: "Worship and pray into 2027 together.", starts_at: at(2026, 12, 31, 21), ends_at: at(2027, 1, 1, 1), location: "Main Sanctuary", audience: "all", published: true, featured: false, registration_enabled: false, registration_deadline: null, capacity: null, form_fields: [], created_at: new Date().toISOString() },
      { id: uid(), title: "Youth Winter Retreat 2027", category: "retreat", description: "Three days away to rest, worship and grow. Cost includes meals, lodging and transport.", starts_at: at(2027, 2, 12, 17), ends_at: at(2027, 2, 14, 15), location: "Camp (to be announced)", audience: "all", published: true, featured: true, registration_enabled: true, registration_deadline: at(2027, 1, 31, 23, 59), capacity: 60, form_fields: TEMPLATES.retreat(), created_at: new Date().toISOString() },
      { id: uid(), title: "Prayer & Worship Night", description: "An evening of prayer, worship and the Word.", starts_at: at(2027, 1, 9, 17), ends_at: at(2027, 1, 9, 19), location: "Main Sanctuary", audience: "all", published: true, featured: false, registration_enabled: false, registration_deadline: null, capacity: null, form_fields: [], created_at: new Date().toISOString() },
    ],
    registrations: [],
    retreats: SAMPLE_RETREATS.map((r) => ({ id: uid(), published: true, created_at: new Date().toISOString(), ...JSON.parse(JSON.stringify(r)) })),
  };
}

function demoStore() {
  const load = () => { try { return JSON.parse(ls.get(KEY)) || seed(); } catch { return seed(); } };
  let db = load();
  const save = () => {
    try { ls.set(KEY, JSON.stringify(db)); }
    catch (x) {
      db = load(); // roll back to what is stored
      throw new Error("Demo storage is full. In demo mode photos are kept inside this browser, which only holds a few. Please remove some photos.");
    }
  };
  save();
  return {
    demo: true,
    canUpload: true,
    async session() { return { name: "Demo leader", role: "super_admin" }; },
    async listEvents({ all = false } = {}) {
      db = load();
      return db.events.filter((e) => all || e.published).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    },
    async counts() {
      db = load();
      const c = {};
      db.registrations.forEach((r) => (c[r.event_id] = (c[r.event_id] || 0) + 1));
      return c;
    },
    async saveEvent(ev) {
      db = load();
      if (!ev.id) { ev.id = uid(); ev.created_at = new Date().toISOString(); db.events.push(ev); }
      else db.events = db.events.map((e) => (e.id === ev.id ? ev : e));
      save();
      return ev;
    },
    async deleteEvent(id) {
      db = load();
      db.events = db.events.filter((e) => e.id !== id);
      db.registrations = db.registrations.filter((r) => r.event_id !== id);
      save();
    },
    async register(ev, answers) {
      db = load();
      const count = db.registrations.filter((r) => r.event_id === ev.id).length;
      const st = registrationState(ev, count);
      if (!st.open) throw new Error(st.reason === "full" ? "Sorry, this event is full." : "Registration is closed.");
      db.registrations.push({ id: uid(), event_id: ev.id, ...pickNameEmail(ev.form_fields, answers), answers, created_at: new Date().toISOString() });
      save();
    },
    async listRegistrations(eventId) {
      db = load();
      return db.registrations.filter((r) => r.event_id === eventId).sort((a, b) => a.created_at.localeCompare(b.created_at));
    },
    async deleteRegistration(_eventId, id) {
      db = load();
      db.registrations = db.registrations.filter((r) => r.id !== id);
      save();
    },
    async sendMessage(m) { db = load(); (db.messages ||= []).unshift({ id: uid(), done: false, created_at: new Date().toISOString(), ...m }); save(); },
    async listMessages() { db = load(); return [...(db.messages || [])].sort((a, b) => a.done - b.done); },
    async setMessageDone(id, done) { db = load(); db.messages.find((m) => m.id === id).done = done; save(); },
    async deleteMessage(id) { db = load(); db.messages = db.messages.filter((m) => m.id !== id); save(); },
    async getSettings() { db = load(); return db.settings; },
    async saveSettings(s) { db = load(); db.settings = s; save(); },
    async resetDemo() { ls.del(KEY); db = load(); },
    async listRetreats({ all = false } = {}) {
      db = load();
      return (db.retreats || []).filter((r) => all || r.published).sort((a, b) => (b.year || 0) - (a.year || 0));
    },
    async saveRetreat(r) {
      db = load();
      db.retreats ||= [];
      if (!r.id) { r.id = uid(); r.created_at = new Date().toISOString(); db.retreats.push(r); }
      else db.retreats = db.retreats.map((x) => (x.id === r.id ? r : x));
      save();
      return r;
    },
    async deleteRetreat(id) { db = load(); db.retreats = (db.retreats || []).filter((r) => r.id !== id); save(); },
    // Demo: photos are shrunk and kept inside this browser as data URLs
    async uploadImage(file) {
      const blob = await shrinkImage(file, 1000, 0.72);
      return await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(blob); });
    },
  };
}

/* =========================================================
   API STORE (the NestJS backend)
   ========================================================= */
async function api(path, body, method = body ? "POST" : "GET") {
  let res;
  try {
    res = await fetch(`/api${path}`, { method, ...(body && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }) });
  } catch { throw new Error("Could not reach the website. Please check your connection and try again."); }
  const json = await res.json().catch(() => null);
  if (res.ok) return json;
  if (res.status === 429) throw new Error("Too many tries. Please wait a minute and try again.");
  if (res.status >= 500 || !json?.message) throw new Error("Something went wrong. Please try again.");
  throw new Error([json.message].flat().join(". "));
}

function apiStore() {
  let publicEvents, dashboardEvents = [];
  const saveTo = (path, { id, created_at, registered_count, ...body }) => (id ? api(`${path}/${id}`, body, "PUT") : api(path, body));
  return {
    demo: false,
    canUpload: false, // TODO: photo storage (DigitalOcean Spaces)
    async listEvents({ all = false } = {}) {
      if (all) return (dashboardEvents = await api("/events/all"));
      return (publicEvents ||= api("/events"));
    },
    async counts({ all = false } = {}) {
      const list = all ? dashboardEvents : await this.listEvents();
      return Object.fromEntries(list.map((e) => [e.id, e.registered_count]));
    },
    saveEvent: (ev) => saveTo("/events", ev),
    deleteEvent: (id) => api(`/events/${id}`, null, "DELETE"),
    register: (ev, answers) => api(`/events/${ev.id}/registrations`, { answers }),
    listRegistrations: (eventId) => api(`/events/${eventId}/registrations`),
    deleteRegistration: (eventId, id) => api(`/events/${eventId}/registrations/${id}`, null, "DELETE"),
    sendMessage: (m) => api("/messages", m),
    listMessages: () => api("/messages"),
    setMessageDone: (id, done) => api(`/messages/${id}`, { done }, "PATCH"),
    deleteMessage: (id) => api(`/messages/${id}`, null, "DELETE"),
    getSettings: () => api("/settings"),
    saveSettings: ({ id, ...body }) => api("/settings", body, "PUT"),
    listRetreats: ({ all = false } = {}) => api(all ? "/retreats/all" : "/retreats"),
    saveRetreat: (r) => saveTo("/retreats", r),
    deleteRetreat: (id) => api(`/retreats/${id}`, null, "DELETE"),

    session: async () => (await api("/auth/me")).user,
    signIn: async (email, password) => (await api("/auth/login", { email, password })).user,
    signOut: () => api("/auth/logout", null, "POST"),
    changePassword: (current, next) => api("/auth/password", { current, next }),
    checkInvite: (token) => api("/auth/invite/check", { token }),
    acceptInvite: async (token, name, password) => (await api("/auth/invite/accept", { token, name, password })).user,

    team: () => api("/team"),
    invite: (email, role) => api("/team/invites", { email, role }),
    cancelInvite: (id) => api(`/team/invites/${id}`, null, "DELETE"),
    changeRole: (id, role) => api(`/team/${id}`, { role }, "PATCH"),
    resetLink: (id) => api(`/team/${id}/reset`, null, "POST"),
    removeLeader: (id) => api(`/team/${id}`, null, "DELETE"),
    activity: () => api("/activity"),
  };
}

let store;
export const getStore = async () => (store ||= DEMO_MODE ? demoStore() : apiStore());

/* ---------- Countdown target: soonest featured event or next weekly program ---------- */
export function nextWeekly(settings, from = new Date()) {
  if (!settings?.weekly_enabled) return null;
  const clock = (time) => time.split(":").map(Number);
  const [h, m] = clock(settings.weekly_time || "18:30");
  const [endH, endM] = settings.weekly_end_time ? clock(settings.weekly_end_time) : [h + 3, m];
  const minutes = (endH - h) * 60 + (endM - m);
  const today = torontoParts(from);
  const inDays = (Number(settings.weekly_day) - today.weekday + 7) % 7;
  const startIn = (days) => fromToronto(today.year, today.month, today.day + days, h, m);
  const endOf = (start) => new Date(start.getTime() + minutes * 60e3);
  let t = startIn(inDays);
  if (endOf(t) <= from) t = startIn(inDays + 7);
  const end = endOf(t);
  return { title: settings.weekly_title, starts_at: t.toISOString(), ends_at: end.toISOString(), location: settings.weekly_location, weekly: true };
}

export function countdownTarget(events, settings, now = new Date()) {
  const candidates = events
    .filter((e) => e.featured && new Date(e.ends_at || new Date(new Date(e.starts_at).getTime() + 3 * 3600e3)) > now)
    .map((e) => ({ ...e, ends_at: e.ends_at || new Date(new Date(e.starts_at).getTime() + 3 * 3600e3).toISOString() }));
  candidates.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  const special = candidates[0] || null;
  const w = nextWeekly(settings, now);
  if (!w) return special;
  if (!special) return w;
  // A special event wins if it falls on (or before) the same day as the next weekly program
  return torontoDay(special.starts_at) <= torontoDay(w.starts_at) ? special : w;
}

/* ---------- Media helpers ---------- */
// Shrinks a photo so uploads stay small and fast (keeps the aspect ratio)
export async function shrinkImage(file, maxSide = 1800, quality = 0.82) {
  if (!file.type.startsWith("image/")) throw new Error(`“${file.name}” is not an image.`);
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise((res) => c.toBlob(res, "image/jpeg", quality));
}

// Accepts a YouTube link (watch, youtu.be, shorts, embed) or a bare ID; returns the video ID or ""
export function youtubeId(input) {
  const s = String(input || "").trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : "";
}
