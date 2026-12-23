import { UpcomingInboxOriginEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { TranslationKeys } from "@presentation/i18n/types";
import {
  capitalize,
  dayMonth,
  monthLong,
  monthShortYear,
} from "@screens/Financial/utils/upcomingFormat";

const MAX_DOTS = 12;

export interface OriginLine {
  // Cents of the items counted by `count` (the range line).
  amount: number;
  // "+N upcoming": the upcoming items not shown as the prominent item of the card.
  count: number;
  // One dot of the mini strip per month.
  dots: number;
  estimated: boolean;
  from: null | string;
  // The next upcoming item shown on its own (no buttons) when there is no open item.
  next: null | { amount: number; dateText: string; monthText: string };
  // "December saved ✓" once the item of the current month is recorded.
  status: null | { key: TranslationKeys; month: string };
  to: null | string;
}

// `YYYY-MM` of the month after `month` (the prominent item is the first upcoming month).
function monthAfter(month: null | string): null | string {
  if (!month) {
    return null;
  }
  const [year, value] = month.split("-").map(Number);
  const date = new Date(year, value, 1);

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

// Spec 172 FR 8/10: the copy of the line under an origin card. With an open item the whole upcoming list is "+N";
// without one (recorded, discarded or none) the next upcoming item is the prominent one and "+N" counts the rest.
// `showNext: false` (the detail screens, which already show the month item) counts every upcoming item.
function originLine(
  origin: UpcomingInboxOriginEntity,
  languageTag: string,
  options: { showNext?: boolean } = {},
): OriginLine {
  const nextProminent =
    options.showNext !== false &&
    origin.current.state !== "OPEN" &&
    origin.next !== null;
  const count = nextProminent ? origin.count - 1 : origin.count;
  const amount = nextProminent
    ? origin.amount - (origin.next?.amount ?? 0)
    : origin.amount;
  // The range starts after the prominent next item.
  const from = nextProminent
    ? monthAfter(origin.firstMonth)
    : origin.firstMonth;

  return {
    amount,
    count,
    dots: Math.min(Math.max(count, 0), MAX_DOTS),
    estimated: origin.estimated,
    from: from && count > 0 ? monthShortYear(from, languageTag) : null,
    next:
      nextProminent && origin.next
        ? {
            amount: origin.next.amount,
            dateText: dayMonth(origin.next.date, languageTag),
            monthText: monthLong(origin.firstMonth ?? "", languageTag),
          }
        : null,
    status: statusOf(origin, languageTag),
    to: origin.lastMonth ? monthShortYear(origin.lastMonth, languageTag) : null,
  };
}

function statusOf(origin: UpcomingInboxOriginEntity, languageTag: string) {
  if (origin.current.state !== "RECORDED" || origin.source === "REINVESTMENT") {
    return null;
  }
  const month = monthLong(origin.current.month, languageTag);

  return origin.source === "GOAL"
    ? {
        key: "financial.inbox.upcoming.monthDone.goal" as const,
        month: capitalize(month),
      }
    : { key: "financial.inbox.upcoming.monthDone.financing" as const, month };
}

export default originLine;
