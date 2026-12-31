/* Silent, looping background video. Until it plays, or if it cannot, the page's normal background shows. */
import { $, T, onLang } from "./layout.js";
import { esc } from "./store.js";

export function backgroundVideo(section, { src, credit }) {
  // Respect people who turned off animations or are saving mobile data
  if (!src || matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;

  const video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "auto", src });
  video.setAttribute("aria-hidden", "true");
  $("[data-video]", section).append(video);

  const bar = document.createElement("div");
  bar.className = "video-bar";
  bar.innerHTML = `${credit ? `<a href="${esc(credit.url)}" target="_blank" rel="noopener">${esc(credit.text)}</a>` : ""}<button type="button"></button>`;
  const button = $("button", bar);
  const label = () => {
    button.textContent = video.paused ? "▶" : "❚❚";
    button.setAttribute("aria-label", T(video.paused ? "playVideo" : "pauseVideo"));
  };
  button.addEventListener("click", () => (video.paused ? video.play().catch(() => {}) : video.pause()));
  video.addEventListener("play", label);
  video.addEventListener("pause", label);
  onLang(label);

  video.addEventListener("playing", () => { section.classList.add("has-video"); section.append(bar); label(); }, { once: true });
  video.play().catch(() => {}); // blocked, for example by a phone's low-power mode
}
