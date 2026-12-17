import assert from "node:assert/strict";
import test from "node:test";
import {
  calendar, countdown, daysSince, hour, localMinute, parseForecast, parseStatus, readTimers,
} from "../lib/codex-reset.ts";
import { searchTools } from "../lib/tool-search.ts";
import { tools } from "../lib/tools.ts";

const time = (y, m, d, h, min) => new Date(y, m - 1, d, h, min).getTime();
const now = time(2026, 12, 31, 21, 30);

test("both local Codex timers handle terminal borders, wrapped lines and the new year", () => {
  const text = [
    "│ 5h limit: [████░░░░░░] 40% left (resets 1:30 AM on 1 Jan) │",
    "│ Weekly limit: \x1b[32m30% used\x1b[0m │",
    "│   (resets 12:00 PM on 5 Jan) │",
  ].join("\n");
  assert.deepEqual(parseStatus(text, now), {
    short: { left: 40, end: time(2027, 1, 1, 1, 30) },
    weekly: { left: 70, end: time(2027, 1, 5, 12, 0) },
  });
  assert.deepEqual(parseStatus("5h limit: 0% left (resets 22:45)", now),
    { short: { left: 0, end: now + 75 * 60000 } });
  assert.deepEqual(parseStatus("Weekly limit: 100% left (resets 12:00am on 1 Jan)", now),
    { weekly: { left: 100, end: time(2027, 1, 1, 0, 0) } });
});

test("stale, ambiguous or invalid status lines never replace a valid timer", () => {
  const good = "5h limit: 42% left (resets 22:00)";
  for (const text of [
    good + "\n" + good, "Weekly limit: 101% left (resets 22:00)",
    "5h limit: 9% left (resets 20:00)", "5h limit: 90% left (resets 26:30)",
    "5h limit: 90% left (resets 08:00 on 1 Jan)", "Weekly limit: 30% left (resets 21:31 on 7 Jan)",
    "Weekly limit: 30% left (resets 02:10 on 32 Dec)", "5h limit: 2% left (resets 23:15 UTC)",
    good + "\nWeekly limit: unknown", "Account: example",
  ]) assert.deepEqual(parseStatus(text, now), {}, text);
});

test("countdown stops at zero and handles day boundaries independently of elapsed hours", () => {
  assert.deepEqual(countdown(24 * hour + 1), {days: 1, clock: "00:00:01"});
  assert.deepEqual(countdown(-1), {days: 0, clock: "00:00:00"});
  assert.equal(localMinute(now), "2026-12-31T21:30");
  assert.equal(daysSince(now, now + 4 * hour), 1);
  assert.equal(daysSince(now, now + 2 * hour), 0);
});

test("restore only numeric deadlines and valid remaining percentages", () => {
  assert.deepEqual(readTimers(JSON.stringify({
    short:{end: now, left: null, raw: "private"}, weekly:{end: now, left: -1},
  })), {short: {end:now, left:null}});
  assert.deepEqual(readTimers('{"weekly":{"end":"no","left":10}}'), {});
});

test("calendar contains a UTC start, a 15-minute alarm and CRLF delimiters", () => {
  const event = calendar("weekly", Date.UTC(2027,0,1,5,0), now);
  assert.match(event, /DTSTART:20270101T050000Z\r\nDTEND:20270101T050500Z/);
  assert.match(event, /TRIGGER:-PT15M\r\nEND:VALARM/);
  assert.ok(event.endsWith("END:VCALENDAR\r\n"));
});

test("forecast uses combined probabilities but preserves the last global reset", () => {
  const iso = t => new Date(t).toISOString();
  const data = {
    last_reset_at: iso(now - 2*hour),
    probabilities: { rounded_24h: 5, rounded_48h: 7 },
    reset_outlook: {
      updated_at: iso(now), scope: "global_or_new_banked",
      probabilities: { rounded_24h: 0, rounded_48h: 15 },
      history_times_utc: [iso(now-hour), "invalid", iso(now+hour)], confidence: "low",
    },
  };
  assert.deepEqual(parseForecast(data, now),
    { last: now-2*hour, updated: now, p24: 0, p48: 15, history: [now-hour], confidence: "low" });
  for (const invalid of [null, {}, {...data, last_reset_at: "invalid"}, {...data,reset_outlook:{}},
    {...data,reset_outlook:{...data.reset_outlook,probabilities:{rounded_24h:99,rounded_48h:12}}}])
    assert.throws(() => parseForecast(invalid, now));
});

test("the tracker can be found in English and Chinese", () => {
  for (const q of ["Codex额度重置", "Codex reset", "周限额", "倒计时"])
    assert.equal(searchTools(tools,q)[0].slug, "codex-reset-tracker");
});
