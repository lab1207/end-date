const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;
export const YEAR_DAYS = 365.2425;

export type Remaining = {
  past: boolean;
  totalMs: number;
  totalDays: number;
  years: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  dayProgress: number;
  hourProgress: number;
  minuteProgress: number;
  secondProgress: number;
};

const EMPTY: Remaining = {
  past: true,
  totalMs: 0,
  totalDays: 0,
  years: 0,
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
  dayProgress: 0,
  hourProgress: 0,
  minuteProgress: 0,
  secondProgress: 0,
};

export function calculateRemaining(target: Date, now: Date): Remaining {
  const targetMs = target.getTime();
  if (!Number.isFinite(targetMs)) return EMPTY;

  const diff = targetMs - now.getTime();
  if (diff <= 0) return EMPTY;

  const wholeDays = Math.floor(diff / DAY_MS);
  const years = Math.floor(wholeDays / YEAR_DAYS);
  const days = Math.floor(wholeDays - years * YEAR_DAYS);
  const hours = Math.floor((diff % DAY_MS) / HOUR_MS);
  const minutes = Math.floor((diff % HOUR_MS) / MINUTE_MS);
  const seconds = Math.floor((diff % MINUTE_MS) / 1000);
  const fractionOfDay = (diff % DAY_MS) / DAY_MS;
  const fractionOfYear = (wholeDays % YEAR_DAYS) + fractionOfDay;

  return {
    past: false,
    totalMs: diff,
    totalDays: Math.ceil(diff / DAY_MS),
    years,
    days,
    hours,
    minutes,
    seconds,
    dayProgress: Math.min(1, Math.max(0, fractionOfYear / YEAR_DAYS)),
    hourProgress: Math.min(1, Math.max(0, fractionOfDay)),
    minuteProgress: Math.min(
      1,
      Math.max(0, (diff % HOUR_MS) / HOUR_MS),
    ),
    secondProgress: Math.min(
      1,
      Math.max(0, (diff % MINUTE_MS) / MINUTE_MS),
    ),
  };
}

export function toLocalInput(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatTarget(date: Date): string {
  if (!Number.isFinite(date.getTime())) return "Unset date";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
    .format(date)
    .toUpperCase();
}

export function formatTime(date: Date): string {
  if (!Number.isFinite(date.getTime())) return "--:--";
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

export function formatLongDate(date: Date): string {
  if (!Number.isFinite(date.getTime())) return "Choose a date";
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function defaultTarget(now = new Date()): Date {
  const year = Math.max(now.getFullYear() + 1, 2030);
  return new Date(year, 0, 1, 0, 0, 0, 0);
}

export function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  const day = next.getDate();
  next.setDate(1);
  next.setMonth(next.getMonth() + months);
  const lastDay = new Date(
    next.getFullYear(),
    next.getMonth() + 1,
    0,
  ).getDate();
  next.setDate(Math.min(day, lastDay));
  return next;
}

export function startOfDay(date: Date): Date {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}
