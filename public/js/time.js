/* Every date on the site is shown and entered in Toronto time, wherever the visitor's device is set to. */
export const TIME_ZONE = "America/Toronto";

const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric",
});

/** What a Toronto clock and calendar show at this moment. */
export function torontoParts(date) {
  const p = Object.fromEntries(clock.formatToParts(new Date(date)).map((x) => [x.type, Number(x.value)]));
  return { ...p, weekday: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() };
}

/** The moment when a Toronto clock shows this date and time. Days past the end of a month roll over. */
export function fromToronto(year, month, day, hour = 0, minute = 0) {
  const wanted = Date.UTC(year, month - 1, day, hour, minute);
  const offsetAt = (ms) => { const p = torontoParts(ms); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms; };
  const guess = wanted - offsetAt(wanted);
  return new Date(wanted - offsetAt(guess)); // second pass: the clocks may change between the two
}

export const formatDate = (date, options) => new Date(date).toLocaleString("en-CA", { timeZone: TIME_ZONE, ...options });
export const torontoDay = (date) => { const p = torontoParts(date); return Date.UTC(p.year, p.month - 1, p.day); };

/* For <input type="datetime-local"> */
export function toInput(iso) {
  if (!iso) return "";
  const p = torontoParts(iso);
  return new Date(Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute)).toISOString().slice(0, 16);
}
export function fromInput(value) {
  return value ? fromToronto(...value.split(/[-T:]/).slice(0, 5).map(Number)).toISOString() : null;
}
