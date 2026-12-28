// Spec 187 decision 1: the Expenses tab offers the current month and the 24 before it (`YYYY-MM`); the API answers 400
// for any other month.
export const EXPENSE_MONTHS_BACK = 24;

export function isMonthAllowed(month: string, currentMonth: string): boolean {
  if (!isMonth(month) || !isMonth(currentMonth)) {
    return false;
  }

  return (
    month <= currentMonth &&
    monthIndex(currentMonth) - monthIndex(month) <= EXPENSE_MONTHS_BACK
  );
}

export function monthOfDate(date: string): string {
  return date.slice(0, 7);
}

// The current month first, then back one month at a time (across years).
export function monthOptions(currentMonth: string, count = 25): string[] {
  return Array.from({ length: count }, (_, index) =>
    shiftMonth(currentMonth, -index),
  );
}

export function shiftMonth(month: string, delta: number): string {
  const index = monthIndex(month) + delta;
  const year = Math.floor(index / 12);
  const number = (index % 12) + 1;

  return `${String(year).padStart(4, "0")}-${String(number).padStart(2, "0")}`;
}

function isMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

function monthIndex(month: string): number {
  const [year, number] = month.split("-").map(Number);

  return year * 12 + (number - 1);
}
