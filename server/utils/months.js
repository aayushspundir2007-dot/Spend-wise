// Shared UTC month helpers. All month boundaries across the API use UTC so that
// analytics, budgets, AI insights and reports always agree with each other.

const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function monthRange(month) {
  if (typeof month !== "string" || !MONTH_RE.test(month)) throw new Error("Invalid month format, expected YYYY-MM");
  const [year, mon] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, mon - 1, 1));
  const end = new Date(Date.UTC(year, mon, 1));
  return { start, end };
}

export function currentMonth() {
  return new Date().toISOString().slice(0, 7);
}

export function trailingMonthsRange(count) {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start, end };
}
