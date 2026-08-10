export const CURRENCY = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function money(value: number | null | undefined): string {
  return CURRENCY.format(Number(value ?? 0));
}

/** "2026-08" for a given date. */
export function monthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

/** First day of a month key, as a date string Postgres accepts. */
export function monthStart(key: string): string {
  return `${key}-01`;
}

export function monthLabel(key: string): string {
  const [year, month] = key.split("-").map(Number);
  return new Date(year!, (month ?? 1) - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

export function shiftMonth(key: string, delta: number): string {
  const [year, month] = key.split("-").map(Number);
  const date = new Date(year!, (month ?? 1) - 1 + delta, 1);
  return monthKey(date);
}

export function daysInMonth(key: string): string[] {
  const [year, month] = key.split("-").map(Number);
  const total = new Date(year!, month!, 0).getDate();
  return Array.from(
    { length: total },
    (_, index) => `${key}-${String(index + 1).padStart(2, "0")}`,
  );
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function dayNumber(iso: string): number {
  return Number(iso.slice(8, 10));
}

export function weekdayOfMonthStart(key: string): number {
  const [year, month] = key.split("-").map(Number);
  return new Date(year!, (month ?? 1) - 1, 1).getDay();
}

export const STATUS_META = {
  present: { label: "Present", short: "P", className: "bg-emerald-100 text-emerald-800" },
  absent: { label: "Absent", short: "A", className: "bg-rose-100 text-rose-800" },
  half_day: { label: "Half Day", short: "H", className: "bg-amber-100 text-amber-900" },
  leave: { label: "Leave", short: "L", className: "bg-sky-100 text-sky-800" },
} as const;
