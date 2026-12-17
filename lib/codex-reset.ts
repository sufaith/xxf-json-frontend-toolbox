export const hours = { short: 5, weekly: 168 } as const;
export type Period = keyof typeof hours;
export type Timer = { end: number; left: number | null };
export type Timers = Partial<Record<Period, Timer>>;
export const periods = Object.keys(hours) as Period[];
export const hour = 3600000;
const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");

export function localMinute(time: number) {
  const d = new Date(time);
  return new Date(time - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// Compare local calendar dates, including across DST changes.
export function daysSince(start: number, end: number) {
  const day = (time: number) => Date.parse(localMinute(time).slice(0, 10));
  return (day(end) - day(start)) / (24 * hour);
}

export function countdown(ms: number) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000);
  const days = Math.floor(seconds / 86400);
  const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
    .map(n => String(n).padStart(2, "0")).join(":");
  return { days, clock };
}

function percent(value: unknown): value is number {
  return typeof value === "number" && value >= 0 && value <= 100;
}

export function readTimers(text: string): Timers {
  const raw = JSON.parse(text);
  const timers: Timers = {};
  for (const period of periods) {
    const t = raw?.[period];
    if (Number.isSafeInteger(t?.end) && t.end > 0 && t.end < 253402300800000 && (t.left === null || percent(t.left))) {
      timers[period] = { end: t.end, left: t.left };
    }
  }
  return timers;
}

// Codex prints today's local clock alone, or a clock followed by "on 3 Jan".
function parseReset(value: string, now: number) {
  const parts = /^(\d{1,2}):(\d{2})\s*(am|pm)?(?:\s+on\s+(\d{1,2})\s+([a-z]{3}))?$/i.exec(value.trim());
  if (!parts) return NaN;
  const [, h, m, suffix, day, name] = parts;
  if (+m > 59 || (suffix ? +h < 1 || +h > 12 : +h > 23)) return NaN;
  const hh = suffix ? +h % 12 + (suffix.toLowerCase() === "pm" ? 12 : 0) : +h;
  const date = new Date(now);
  const month = name ? months.indexOf(name.toLowerCase()) : date.getMonth();
  const dd = day ? +day : date.getDate();
  const year = date.getFullYear() + Number(month < date.getMonth());
  const end = new Date(year, month, dd, hh, +m);
  if (month < 0 || end.getMonth() !== month || end.getDate() !== dd || end.getHours() !== hh) return NaN;
  return end.getTime();
}

export function parseStatus(input: string, now: number): Timers {
  const clean = input.replace(/\x1b\[[0-9;]*m/g, "").replace(/[│┃]/g, " ");
  const matches = [...clean.matchAll(/\b(5h|5[- ]hour|weekly)\s+limit\s*:/gi)];
  const result: Timers = {};
  for (const [i, match] of matches.entries()) {
    const period = match[1].toLowerCase() === "weekly" ? "weekly" : "short";
    const line = clean.slice(match.index + match[0].length, matches[i+1]?.index).trim().slice(0, 256);
    const fields = /^(?:\[[^\]]*\]\s*)?(\d{1,3}(?:\.\d+)?)%\s*(left|remaining|used)\s*\(resets?\s+([^)]*)\)/i.exec(line);
    if (!fields || result[period] || !percent(+fields[1])) return {};
    const end = parseReset(fields[3], now);
    if (!(end > now && end <= now + hours[period] * hour)) return {};
    const left = fields[2].toLowerCase() === "used" ? +(100 - +fields[1]).toFixed(2) : +fields[1];
    result[period] = { end, left };
  }
  return result;
}

export function calendar(period: Period, end: number, now: number) {
  const stamp = (time: number) => new Date(time).toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const title = "Codex " + (period === "short" ? "5-hour" : "weekly") + " reset check";
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//XXF Tools//Codex Reset Tracker//EN",
    "BEGIN:VEVENT", "UID:" + period + "-" + end + "@xxf.app", "DTSTAMP:" + stamp(now),
    "DTSTART:" + stamp(end), "DTEND:" + stamp(end + 5 * 60000), "SUMMARY:" + title,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + title, "TRIGGER:-PT15M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
}

export function parseForecast(data: unknown, now: number) {
  if (!data || typeof data !== "object" || !("reset_outlook" in data) || !("last_reset_at" in data)) throw Error();
  const outlook = data.reset_outlook as {
    scope?: string; updated_at?: string; history_times_utc?: unknown;
    confidence?: string; probabilities?: { rounded_24h?: number; rounded_48h?: number };
  };
  const stamp = (value: unknown) => typeof value === "string" ? Date.parse(value) : NaN;
  const last = stamp(data.last_reset_at);
  const updated = stamp(outlook?.updated_at);
  const p24 = outlook?.probabilities?.rounded_24h;
  const p48 = outlook?.probabilities?.rounded_48h;
  if (outlook?.scope !== "global_or_new_banked" || !(last > 0 && last <= updated && updated <= now + 300000)
    || !percent(p24) || !percent(p48) || p48 < p24) throw Error();
  const history = Array.isArray(outlook.history_times_utc)
    ? outlook.history_times_utc.map(stamp).filter(t => t > 0 && t <= updated) : [];
  return { last, updated, p24, p48, history, confidence: outlook.confidence };
}

export type Forecast = ReturnType<typeof parseForecast>;
