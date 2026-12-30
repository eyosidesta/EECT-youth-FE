/* =========================================================
   LEADERS DASHBOARD · Past retreats
   Leaders add a retreat's story, guests, photos and videos;
   it then appears on retreats.html.
   ========================================================= */
import { esc, youtubeId } from "./store.js";
import { $, S, can, clone, toast, confirmLeave, markDirty, ask } from "./admin-shared.js";

export function initRetreats({ store, onOpen, onClosed }) {
  let list = [], cur = null, tab = "details";
  const isLocked = (r) => !can("admin") && Boolean(list.find((x) => x.id === r.id)?.published);

  const blank = () => ({
    id: null, title: "", year: new Date().getFullYear(), theme: "", verse: "", dates: "", location: "", attendees: null,
    summary: "", guests: [], highlights: [], testimonies: [], photos: [], videos: [], published: can("admin"),
  });

  /* ---------- sidebar ---------- */
  async function refresh() { list = await store.listRetreats({ all: true }); renderSide(); }
  function renderSide() {
    $("#listRetreats").innerHTML = list.map((r) => `
      <button class="side__item ${cur && cur.id === r.id ? "is-active" : ""}" data-rid="${r.id}">
        <b>${esc(r.title || "Untitled retreat")}${!r.published ? '<span class="pill pill--draft">draft</span>' : ""}</b>
        <small>${esc(r.year || "")} · ${(r.photos || []).filter((p) => p.src).length} photos · ${(r.videos || []).length} videos</small>
      </button>`).join("") || '<p class="muted">None yet.</p>';
  }
  $("#listRetreats").addEventListener("click", async (e) => {
    const b = e.target.closest("[data-rid]"); if (!b || !(await confirmLeave())) return;
    open(list.find((r) => r.id === b.dataset.rid), "details");
  });
  $("#newRetreat").addEventListener("click", async () => { if (await confirmLeave()) open(blank(), "details"); });

  function open(r, t) {
    cur = clone(r); tab = t; S.dirty = false;
    onOpen(); renderSide(); render();
  }
  function clearActive() { cur = null; renderSide(); }

  /* ---------- editor ---------- */
  function render() {
    const r = cur, nPhotos = r.photos.filter((p) => p.src).length, locked = isLocked(r);
    $("#panel").innerHTML = `
      <p class="eyebrow eyebrow--dark">${r.id ? "Edit past retreat" : "New past retreat"}</p>
      <h2 id="rTitle">${esc(r.title || "Untitled retreat")}</h2>
      <p class="muted">Shown on the <a href="retreats.html" target="_blank">Retreats page ↗</a></p>
      <div class="tabs">
        ${[["details", "Details"], ["photos", `Photos (${nPhotos})`], ["videos", `Videos (${r.videos.length})`], ["people", "Guests & stories"]]
          .map(([k, l]) => `<button class="tab ${tab === k ? "is-active" : ""}" data-rtab="${k}">${l}</button>`).join("")}
      </div>
      ${locked ? '<p class="note">This retreat is on the website, so only an admin can change it.</p>' : ""}
      <div id="tabBody" ${locked ? "inert" : ""}></div>
      ${locked ? "" : `<div class="savebar">
        <span class="savebar__note" id="dirtyNote">${S.dirty ? "Unsaved changes" : ""}</span>
        ${r.id && can("admin") ? '<button class="btn btn--danger btn--sm" id="delRetreat">Delete retreat</button>' : ""}
        <button class="btn" id="saveRetreat">${r.id ? "Save changes" : can("admin") ? "Add retreat" : "Save draft"}</button>
      </div>`}`;
    $("#panel").querySelectorAll("[data-rtab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.rtab; render(); }));
    ({ details: renderDetails, photos: renderPhotos, videos: renderVideos, people: renderPeople })[tab]();
    $("#saveRetreat")?.addEventListener("click", save);
    $("#delRetreat")?.addEventListener("click", del);
  }
  const refreshTabs = () => {
    const tabs = $("#panel").querySelectorAll("[data-rtab]");
    if (tabs.length) { tabs[1].textContent = `Photos (${cur.photos.filter((p) => p.src).length})`; tabs[2].textContent = `Videos (${cur.videos.length})`; }
  };

  /* Details */
  function renderDetails() {
    const r = cur;
    $("#tabBody").innerHTML = `
    <form class="form" id="rDetails">
      <div class="box">
        <h3>About the retreat</h3>
        <div class="grid2">
          <label>Title<input name="title" value="${esc(r.title)}" placeholder="e.g. Summer Retreat 2026" /></label>
          <label>Year<input type="number" name="year" value="${esc(r.year ?? "")}" min="2000" max="2100" /></label>
          <label>Theme<input name="theme" value="${esc(r.theme)}" placeholder="e.g. Rooted" /></label>
          <label>Theme verse<input name="verse" value="${esc(r.verse)}" placeholder="“…” Colossians 2:6–7" /></label>
          <label>Dates<input name="dates" value="${esc(r.dates)}" placeholder="e.g. July 24 – 26, 2026" /></label>
          <label>Location<input name="location" value="${esc(r.location)}" placeholder="e.g. Camp name, Ontario" /></label>
          <label>How many attended?<input type="number" name="attendees" value="${esc(r.attendees ?? "")}" min="0" /></label>
        </div>
        <label>What happened (summary)<textarea name="summary" rows="5" placeholder="Tell the story of the retreat: worship, teaching, salvations, baptisms, fun moments…">${esc(r.summary)}</textarea></label>
        <label>Highlights (one per line)<textarea name="highlights" rows="4" placeholder="Lakeside worship night&#10;12 salvations &amp; 9 baptisms">${esc(r.highlights.join("\n"))}</textarea></label>
      </div>
      <div class="box">
        <label class="toggle"><input type="checkbox" name="published" ${r.published ? "checked" : ""} ${can("admin") ? "" : "disabled"}/> <span>Show on the Retreats page<small>${can("admin") ? "Turn off while you are still adding photos." : "This stays a draft until an admin publishes it."}</small></span></label>
      </div>
    </form>`;
    $("#rDetails").addEventListener("submit", (e) => e.preventDefault());
    $("#rDetails").addEventListener("input", (e) => {
      const { name, type, value, checked } = e.target;
      if (type === "checkbox") cur[name] = checked;
      else if (name === "year" || name === "attendees") cur[name] = value === "" ? null : Math.max(0, parseInt(value, 10) || 0);
      else if (name === "highlights") cur.highlights = value.split("\n").map((x) => x.trim()).filter(Boolean);
      else cur[name] = value;
      if (name === "title") $("#rTitle").textContent = value || "Untitled retreat";
      markDirty();
    });
  }

  /* Photos */
  function renderPhotos() {
    $("#tabBody").innerHTML = `
      ${store.canUpload ? "" : '<p class="note">Adding photos is not ready yet. It will work once photo storage is set up.</p>'}
      <label class="drop" id="drop" ${store.canUpload ? "" : "hidden"}>
        <input type="file" id="photoInput" accept="image/*" multiple hidden />
        <span class="drop__icon">📷</span>
        <b>Drop photos here, or click to choose</b>
        <small>You can pick many at once. Photos are resized automatically.${store.demo ? " (Demo mode keeps only a few photos in this browser.)" : ""}</small>
        <span class="drop__status" id="dropStatus"></span>
      </label>
      <div class="pgrid" id="pgrid"></div>`;
    drawPhotos();
    const drop = $("#drop"), input = $("#photoInput");
    input.addEventListener("change", () => { upload([...input.files]); input.value = ""; });
    ["dragenter", "dragover"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
    drop.addEventListener("drop", (e) => upload([...e.dataTransfer.files].filter((f) => f.type.startsWith("image/"))));
    $("#pgrid").addEventListener("input", (e) => {
      const i = e.target.closest("[data-i]")?.dataset.i; if (i === undefined) return;
      cur.photos[i].caption = e.target.value; markDirty();
    });
    $("#pgrid").addEventListener("click", (e) => {
      const act = e.target.dataset.act; if (!act) return;
      const i = +e.target.closest("[data-i]").dataset.i, a = cur.photos;
      if (act === "del") a.splice(i, 1);
      if (act === "left" && i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]];
      if (act === "right" && i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]];
      markDirty(); drawPhotos(); refreshTabs();
    });
  }
  function drawPhotos() {
    const a = cur.photos;
    $("#pgrid").innerHTML = a.map((p, i) => `
      <div class="pcard" data-i="${i}">
        ${p.src ? `<img src="${esc(p.src)}" alt="" loading="lazy" />` : '<div class="pcard__empty">No photo<br/><small>(sample placeholder)</small></div>'}
        <input value="${esc(p.caption || "")}" placeholder="Caption (optional)" />
        <div class="pcard__tools">
          <button type="button" class="icon-btn" data-act="left" title="Move earlier" ${i === 0 ? "disabled" : ""}>←</button>
          <button type="button" class="icon-btn" data-act="right" title="Move later" ${i === a.length - 1 ? "disabled" : ""}>→</button>
          <button type="button" class="icon-btn icon-btn--danger" data-act="del" title="Remove photo">✕</button>
        </div>
      </div>`).join("") || '<p class="muted">No photos yet.</p>';
  }
  async function upload(files) {
    if (!files.length) return;
    const status = $("#dropStatus");
    let done = 0, failed = 0;
    for (const f of files) {
      status.textContent = `Uploading ${done + failed + 1} of ${files.length}…`;
      try { cur.photos.push({ src: await store.uploadImage(f), caption: "" }); done++; markDirty(); }
      catch (x) { failed++; console.error(x); toast(`Could not upload “${f.name}”: ${x.message}`, 4000); }
      if ($("#pgrid")) drawPhotos();
    }
    refreshTabs();
    status.textContent = `${done} photo${done === 1 ? "" : "s"} added${failed ? `, ${failed} failed` : ""}. Remember to save.`;
  }

  /* Videos */
  function renderVideos() {
    $("#tabBody").innerHTML = `
      <form class="form box" id="vForm">
        <h3>Add a video</h3>
        <div class="grid2">
          <label>Video link<input name="url" placeholder="https://youtube.com/watch?v=… or a TikTok / Instagram link" required /></label>
          <label>Title<input name="title" placeholder="e.g. Retreat recap" /></label>
        </div>
        <button class="btn btn--sm">+ Add video</button>
        <p class="muted" style="margin:.8rem 0 0;font-size:.88rem">YouTube videos play right on the page. TikTok and Instagram links show as a “Watch” button.</p>
      </form>
      <div id="vlist"></div>`;
    drawVideos();
    $("#vForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.target), url = fd.get("url").trim();
      if (!/^https?:\/\//i.test(url) && !youtubeId(url)) { toast("Please paste a full link starting with https://"); return; }
      const youtube = youtubeId(url);
      cur.videos.push({ url: /^https?:/i.test(url) ? url : `https://youtu.be/${youtube}`, youtube, title: fd.get("title").trim() || "Video" });
      e.target.reset(); markDirty(); drawVideos(); refreshTabs();
    });
    $("#vlist").addEventListener("click", (e) => {
      const act = e.target.dataset.act; if (!act) return;
      const i = +e.target.closest("[data-i]").dataset.i, a = cur.videos;
      if (act === "del") a.splice(i, 1);
      if (act === "up" && i > 0) [a[i - 1], a[i]] = [a[i], a[i - 1]];
      if (act === "down" && i < a.length - 1) [a[i + 1], a[i]] = [a[i], a[i + 1]];
      markDirty(); drawVideos(); refreshTabs();
    });
    $("#vlist").addEventListener("input", (e) => {
      const i = e.target.closest("[data-i]")?.dataset.i; if (i === undefined) return;
      cur.videos[i].title = e.target.value; markDirty();
    });
  }
  function drawVideos() {
    const a = cur.videos;
    $("#vlist").innerHTML = a.map((v, i) => `
      <div class="vrow" data-i="${i}">
        ${v.youtube ? `<img src="https://img.youtube.com/vi/${encodeURIComponent(v.youtube)}/mqdefault.jpg" alt="" />` : `<div class="vrow__ph">${v.url ? "🔗" : "▶"}</div>`}
        <div class="vrow__main"><input value="${esc(v.title)}" /><small>${v.url ? esc(v.url) : "No link yet (sample)"}</small></div>
        <div class="fb-field__tools">
          <button type="button" class="icon-btn" data-act="up" ${i === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="icon-btn" data-act="down" ${i === a.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="icon-btn icon-btn--danger" data-act="del">✕</button>
        </div>
      </div>`).join("") || '<p class="muted">No videos yet.</p>';
  }

  /* Guests & testimonies */
  function renderPeople() {
    const r = cur;
    $("#tabBody").innerHTML = `<div id="people">
      <div class="box">
        <h3>Guests &amp; speakers</h3>
        <div id="guests">${r.guests.map((g, i) => `
          <div class="grow" data-i="${i}">
            <label class="grow__photo" title="${store.canUpload ? "Upload photo" : "Adding photos is not ready yet"}">
              ${g.photo ? `<img src="${esc(g.photo)}" alt="" />` : "<span>📷</span>"}
              <input type="file" accept="image/*" data-k="photo" hidden ${store.canUpload ? "" : "disabled"} />
            </label>
            <input data-k="name" value="${esc(g.name)}" placeholder="Name" />
            <input data-k="role" value="${esc(g.role)}" placeholder="Role (e.g. Main speaker)" />
            <button type="button" class="icon-btn icon-btn--danger" data-act="delGuest" title="Remove">✕</button>
          </div>`).join("") || '<p class="muted">No guests yet.</p>'}</div>
        <button type="button" class="btn btn--light btn--sm" id="addGuest">+ Add guest</button>
      </div>
      <div class="box">
        <h3>Testimonies</h3>
        <div id="quotes">${r.testimonies.map((q, i) => `
          <div class="qrow" data-i="${i}">
            <textarea data-k="quote" rows="2" placeholder="What did God do in your life at this retreat?">${esc(q.quote)}</textarea>
            <input data-k="name" value="${esc(q.name)}" placeholder="Name (or “Retreat attendee”)" />
            <button type="button" class="icon-btn icon-btn--danger" data-act="delQuote" title="Remove">✕</button>
          </div>`).join("") || '<p class="muted">No testimonies yet.</p>'}</div>
        <button type="button" class="btn btn--light btn--sm" id="addQuote">+ Add testimony</button>
      </div></div>`;
    const body = $("#people");
    body.addEventListener("input", (e) => {
      const k = e.target.dataset.k; if (!k || k === "photo") return;
      const row = e.target.closest("[data-i]"), i = +row.dataset.i;
      (row.classList.contains("grow") ? cur.guests : cur.testimonies)[i][k] = e.target.value;
      markDirty();
    });
    body.addEventListener("change", async (e) => {
      if (e.target.dataset.k !== "photo" || !e.target.files[0]) return;
      const i = +e.target.closest("[data-i]").dataset.i;
      try { toast("Uploading photo…"); cur.guests[i].photo = await store.uploadImage(e.target.files[0]); markDirty(); renderPeople(); toast("Photo added. Remember to save."); }
      catch (x) { toast("Could not upload: " + x.message, 4000); }
    });
    body.addEventListener("click", (e) => {
      const act = e.target.dataset.act;
      if (act === "delGuest") { cur.guests.splice(+e.target.closest("[data-i]").dataset.i, 1); markDirty(); renderPeople(); }
      if (act === "delQuote") { cur.testimonies.splice(+e.target.closest("[data-i]").dataset.i, 1); markDirty(); renderPeople(); }
    });
    $("#addGuest").addEventListener("click", () => { cur.guests.push({ name: "", role: "", photo: "" }); markDirty(); renderPeople(); });
    $("#addQuote").addEventListener("click", () => { cur.testimonies.push({ quote: "", name: "" }); markDirty(); renderPeople(); });
  }

  /* ---------- save / delete ---------- */
  async function save() {
    const r = cur;
    if (!r.title.trim()) { tab = "details"; render(); toast("Please give the retreat a title."); return; }
    r.guests = r.guests.filter((g) => g.name.trim());
    r.testimonies = r.testimonies.filter((q) => q.quote.trim());
    const btn = $("#saveRetreat"); btn.disabled = true;
    try {
      const saved = await store.saveRetreat(clone(r));
      S.dirty = false;
      await refresh();
      open(saved, tab);
      toast("Saved ✓");
    } catch (x) { btn.disabled = false; toast("Could not save: " + x.message, 5000); }
  }
  async function del() {
    if (!(await ask(`Delete “${cur.title}” and all its photos and videos from the Retreats page? This cannot be undone.`, "Delete"))) return;
    try { await store.deleteRetreat(cur.id); S.dirty = false; cur = null; await refresh(); onClosed(); toast("Retreat deleted"); }
    catch (x) { toast("Could not delete: " + x.message); }
  }

  return { refresh, clearActive };
}
