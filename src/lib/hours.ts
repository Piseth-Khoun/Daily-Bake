import { TZDate } from "@date-fns/tz";

export const timeZone = "Europe/London";
export const openingHours = [
  { day: "Monday", open: "08:00", close: "16:00" },
  { day: "Tuesday", open: "08:00", close: "16:00" },
  { day: "Wednesday", open: "08:00", close: "16:00" },
  { day: "Thursday", open: "08:00", close: "16:00" },
  { day: "Friday", open: "08:00", close: "16:00" },
  { day: "Saturday", open: "08:30", close: "17:00" },
  { day: "Sunday", open: "09:00", close: "15:00" },
] as const;

export const address = "Little Sprig, 88 St James's Street, Kemptown, Brighton BN2 1TH";

export function londonParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, weekday: "long", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(parts.map((part) => [part.type, part.value])) as Record<string, string>;
}

export function currentOpening(date = new Date()) {
  const parts = londonParts(date);
  const day = openingHours.find((entry) => entry.day === parts.weekday);
  const clock = `${parts.hour}:${parts.minute}`;
  if (!day) return { open: false, closes: null, opens: "08:00" };
  if (clock >= day.open && clock < day.close) return { open: true, closes: day.close, opens: null };
  return { open: false, closes: null, opens: clock < day.open ? day.open : null };
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
}

export function nextOpenTime(date = new Date()) {
  const parts = londonParts(date);
  const todayIndex = openingHours.findIndex((entry) => entry.day === parts.weekday);
  const today = openingHours[todayIndex];
  if (today && `${parts.hour}:${parts.minute}` < today.open) return today.open;
  for (let offset = 1; offset <= 7; offset += 1) {
    const next = openingHours[(todayIndex + offset) % 7];
    if (next) return next.open;
  }
  return "08:00";
}

export function nextOpeningPhrase(date = new Date()) {
  const parts = londonParts(date);
  const today = openingHours.find((entry) => entry.day === parts.weekday);
  const now = `${parts.hour}:${parts.minute}`;
  if (today && now < today.open) return `today at ${today.open}`;
  return `tomorrow at ${nextOpenTime(date)}`;
}

export function londonDate(date = new Date()) {
  const p = londonParts(date);
  return `${p.year}-${p.month}-${p.day}`;
}

export function londonDayBounds(date = new Date()) {
  const p = londonParts(date);
  const index = openingHours.findIndex((entry) => entry.day === p.weekday);
  const start = TZDate.tz(timeZone, Number(p.year), Number(p.month) - 1, Number(p.day));
  const next = TZDate.tz(timeZone, Number(p.year), Number(p.month) - 1, Number(p.day) + 1);
  return { start: start.toISOString(), end: next.toISOString(), index };
}
