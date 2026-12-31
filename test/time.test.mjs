import assert from "node:assert/strict";
import { test } from "node:test";
import { countdownTarget, nextWeekly } from "../public/js/store.js";
import { formatDate, fromInput, fromToronto, toInput } from "../public/js/time.js";

const WEEKLY = { weekly_enabled: true, weekly_title: "Saturday", weekly_day: 6, weekly_time: "16:00", weekly_end_time: "19:00" };
const next = (now) => nextWeekly(WEEKLY, new Date(now)).starts_at;

// The device's time zone must make no difference
for (const zone of ["America/Toronto", "Africa/Addis_Ababa", "Pacific/Auckland"]) {
  test(`dates are Toronto dates on a device set to ${zone}`, () => {
    process.env.TZ = zone;
    assert.match(formatDate("2027-01-30T23:00:00Z", { weekday: "short", hour: "numeric" }), /Sat.*6 p\.m\./);
    assert.equal(fromInput("2027-01-30T18:00"), "2027-01-30T23:00:00.000Z"); // winter
    assert.equal(fromInput("2027-07-10T18:00"), "2027-07-10T22:00:00.000Z"); // summer
    assert.equal(toInput("2027-07-10T22:00:00Z"), "2027-07-10T18:00");
    assert.equal(fromToronto(2027, 1, 32).toISOString(), "2027-02-01T05:00:00.000Z");

    assert.equal(next("2026-12-29T15:00:00Z"), "2027-01-02T21:00:00.000Z"); // Tuesday
    assert.equal(next("2027-01-02T23:00:00Z"), "2027-01-02T21:00:00.000Z"); // still happening
    assert.equal(next("2027-01-03T01:00:00Z"), "2027-01-09T21:00:00.000Z"); // over: next week
    assert.equal(next("2027-03-13T23:59:00Z"), "2027-03-13T21:00:00.000Z");
    assert.equal(next("2027-03-14T12:00:00Z"), "2027-03-20T20:00:00.000Z"); // after the clocks change

    const evening = nextWeekly({ ...WEEKLY, weekly_time: "18:30", weekly_end_time: "21:00" }, new Date("2027-01-01T12:00:00Z"));
    assert.deepEqual([evening.starts_at, evening.ends_at], ["2027-01-02T23:30:00.000Z", "2027-01-03T02:00:00.000Z"]);

    const dinner = { title: "Dinner", featured: true, starts_at: "2027-01-30T23:00:00Z", ends_at: "2027-01-31T03:00:00Z" };
    assert.equal(countdownTarget([dinner], WEEKLY, new Date("2027-01-20T12:00:00Z")).title, "Saturday");
    assert.equal(countdownTarget([dinner], WEEKLY, new Date("2027-01-27T12:00:00Z")).title, "Dinner");
  });
}
