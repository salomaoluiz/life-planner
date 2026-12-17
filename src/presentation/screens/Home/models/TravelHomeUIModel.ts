import { formatAmount } from "@components/AmountText/formatAmount";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  HomePlacement,
  TripHome,
  TripHomeAfter,
  TripHomeBefore,
  TripHomeCard,
  TripHomeDuring,
  TripHomeLine,
  TripHomeLineKind,
} from "@domain/entities/travel/TripHomeEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { eventLabelOf } from "@screens/Travel/models/bookingModel";
import { toneOfState } from "@screens/Travel/models/dayModel";
import { formatDay, formatRange } from "@screens/Travel/models/tripDates";

export interface TravelHomeContext {
  languageTag: string;
  today: string;
}

export interface TravelText {
  key: TranslationKeys;
  params?: Record<string, unknown>;
}

export type TravelTone = "accent" | "error" | "neutral" | "warning";

const MAX_DESTINATIONS = 2;
const WARNING_BP = 8000;
const FULL_BP = 10000;
const BP_PER_PERCENT = 100;

export type TravelCardUIModel =
  | { after: TravelAfterCardUIModel; moment: "AFTER" }
  | { before: TravelBeforeCardUIModel; moment: "BEFORE" }
  | { during: TravelDuringCardUIModel; moment: "DURING" };

export interface TravelItemUI {
  code?: string;
  id: string;
  name: string;
  time: string;
}

export interface TravelLineUI {
  kind: TripHomeLineKind;
  texts: TravelText[];
  tone: TravelTone;
}
export class TravelAfterCardUIModel {
  readonly backLine: TravelText;
  readonly budget?: {
    percent: number;
    tone: TravelTone;
    totalText: string;
    usedPct: number;
  };
  readonly canComplete: boolean;
  readonly canDismiss: boolean;
  // Spec 163 FR 21: "Closing: N items left", first line while the closing has pending items.
  readonly closing?: { pendingTotal: number };
  readonly estimatedCount: number;
  readonly head: TravelCardHead;
  readonly leftToPayText?: string;
  readonly reportIsPrimary: boolean;
  // Spec 160 FR 24: "Left to settle: Bia owes R$ 890 and 1 more", only while something is open.
  readonly settlement?: { more?: TravelText; text: TravelText };
  readonly totalText: string;

  // The line under the title of the collapsed row.
  get summary(): TravelText {
    return this.backLine;
  }

  constructor(
    card: TripHomeCard,
    after: TripHomeAfter,
    context: TravelHomeContext,
  ) {
    const head = new TravelCardHead(card, context);
    const days = Math.max(0, after.daysSinceEnd);

    this.head = head;
    this.backLine =
      days === 0
        ? { key: "home.travel.backToday" }
        : {
            key: pluralKey("home.travel.backDaysAgo", days),
            params: { count: days },
          };
    this.totalText = money(context, after.totalApproxBrl);
    this.estimatedCount = after.estimatedCount;
    this.leftToPayText =
      after.bookingsLeftToPay > 0
        ? money(context, after.bookingsLeftToPay)
        : undefined;

    const line = after.lines.find((item) => item.kind === "SETTLEMENT");
    const closing = after.lines.find((item) => item.kind === "CLOSING");

    if (closing) {
      this.closing = { pendingTotal: closing.pendingTotal };
    }

    if (line) {
      this.settlement = {
        more:
          line.moreCount > 0
            ? {
                key: "home.travel.settlementMore",
                params: { count: line.moreCount },
              }
            : undefined,
        text: {
          key: line.householdOwes
            ? "home.travel.settlementOwe"
            : "home.travel.settlement",
          params: {
            amount: money(context, line.amount),
            name: line.debtorName,
          },
        },
      };
    }

    if (after.budget) {
      this.budget = {
        percent: Math.round(after.budget.usedBp / BP_PER_PERCENT),
        tone: budgetTone(after.budget.usedBp),
        totalText: money(context, after.budget.total),
        usedPct: Math.min(100, after.budget.usedBp / BP_PER_PERCENT),
      };
    }

    this.canComplete =
      head.canWrite && card.trip.status === TripStatus.IN_PROGRESS;
    this.canDismiss = head.canWrite;
    this.reportIsPrimary = card.trip.status === TripStatus.DONE;
  }
}

export class TravelBeforeCardUIModel {
  readonly countdown: TravelText;
  readonly head: TravelCardHead;
  readonly lines: TravelLineUI[];
  readonly started: boolean;

  // The line under the title of the collapsed row.
  get summary(): TravelText {
    return this.countdown;
  }

  constructor(
    card: TripHomeCard,
    before: TripHomeBefore,
    context: TravelHomeContext,
  ) {
    this.head = new TravelCardHead(card, context);
    this.started = before.started;
    this.countdown =
      before.daysToStart === 1
        ? { key: "home.travel.tomorrow" }
        : {
            key: pluralKey("home.travel.daysToStart", before.daysToStart),
            params: { count: before.daysToStart },
          };
    this.lines = before.lines.map((line) => toLine(line, context));
  }
}

// The header every card shares: cover, name, destinations (up to 2, then "+N"), dates and the status chip.
export class TravelCardHead {
  readonly canWrite: boolean;
  readonly color: string;
  readonly dates: string;
  readonly destinations: string;
  readonly icon: string;
  readonly id: string;
  readonly name: string;
  readonly status: TripStatus;
  readonly statusKey: TranslationKeys;

  constructor(card: TripHomeCard, context: TravelHomeContext) {
    const { trip } = card;
    const names = trip.destinations
      .slice(0, MAX_DESTINATIONS)
      .map((destination) => destination.name);
    const more = trip.destinations.length - MAX_DESTINATIONS;

    this.canWrite = trip.canWrite;
    this.color = trip.color;
    this.dates = formatRange(trip, context.languageTag, context.today);
    this.destinations = [...names, ...(more > 0 ? [`+${more}`] : [])].join(
      ", ",
    );
    this.icon = trip.icon;
    this.id = trip.id;
    this.name = trip.name;
    this.status = trip.status;
    this.statusKey = `travel.status.${trip.status}`;
  }
}

export class TravelDuringCardUIModel {
  readonly allowance?: {
    amountText: string;
    destinationText?: string;
    leftText: string;
    over: boolean;
    spentText: string;
    usedPct: number;
  };
  readonly dayLine: TravelText;
  readonly fallback?: { averageText?: string; spentText: string };
  readonly head: TravelCardHead;
  readonly isExhausted: boolean;
  readonly itinerary: null | {
    items: TravelItemUI[];
    moreCount: number;
    nextBooking?: TravelText;
    tomorrow?: { name: string; time: string };
  };
  readonly tone: TravelTone;

  // The line under the title of the collapsed row.
  get summary(): TravelText {
    return this.dayLine;
  }

  constructor(
    card: TripHomeCard,
    during: TripHomeDuring,
    context: TravelHomeContext,
  ) {
    const day = during.day.available ? during.day : undefined;
    const city = card.trip.destinations.find(
      (destination) => destination.id === during.cityDestinationId,
    );

    this.head = new TravelCardHead(card, context);
    this.dayLine = {
      key: "home.travel.dayLine",
      params: {
        city: city?.name ?? "",
        day: during.dayNumber,
        total: during.totalDays,
      },
    };
    this.tone = day ? (toneOfState(day.state) as TravelTone) : "accent";
    this.isExhausted = day?.state === "EXHAUSTED";

    const allowance = day?.allowance;

    if (allowance && !this.isExhausted) {
      const destination = allowance.destination;

      this.allowance = {
        amountText: money(context, allowance.amount),
        destinationText: destination
          ? formatAmount(
              destination.amount,
              context.languageTag,
              destination.currency as CurrencyCode,
            )
          : undefined,
        leftText: money(context, Math.abs(allowance.leftToday)),
        over: allowance.leftToday < 0,
        spentText: money(context, allowance.spentToday),
        usedPct: Math.min(100, allowance.usedBp / BP_PER_PERCENT),
      };
    }

    if (day && !allowance) {
      this.fallback = {
        averageText:
          day.fallback?.averagePerDay === undefined
            ? undefined
            : money(context, day.fallback.averagePerDay),
        spentText: money(context, day.fallback?.spentToday ?? 0),
      };
    }

    this.itinerary = toItinerary(during);
  }
}

export class TravelHomeSectionUIModel {
  readonly cards: TravelCardUIModel[];
  readonly hasMore: boolean;
  readonly placement: HomePlacement | null;
  readonly seeAllCount: number;

  get isEmpty(): boolean {
    return this.cards.length === 0;
  }

  constructor(home: TripHome, context: TravelHomeContext) {
    this.placement = home.placement;
    this.hasMore = home.moreCount > 0;
    this.seeAllCount = home.cards.length + home.moreCount;
    this.cards = home.cards.flatMap((card): TravelCardUIModel[] => {
      if (card.moment === "DURING" && card.during) {
        return [
          {
            during: new TravelDuringCardUIModel(card, card.during, context),
            moment: "DURING",
          },
        ];
      }
      if (card.moment === "BEFORE" && card.before) {
        return [
          {
            before: new TravelBeforeCardUIModel(card, card.before, context),
            moment: "BEFORE",
          },
        ];
      }
      if (card.moment === "AFTER" && card.after) {
        return [
          {
            after: new TravelAfterCardUIModel(card, card.after, context),
            moment: "AFTER",
          },
        ];
      }

      return [];
    });
  }
}

function budgetTone(usedBp: number): TravelTone {
  if (usedBp > FULL_BP) {
    return "error";
  }

  return usedBp >= WARNING_BP ? "warning" : "accent";
}

// Spec 155 FR 21: "Create checklist" with no item; "N of M · K late" (red) or "N of M · next <date>"; a line with
// every item done is not sent.
function checklistLine(
  line: Extract<TripHomeLine, { kind: "CHECKLIST" }>,
  context: TravelHomeContext,
): TravelLineUI {
  const title = { key: "home.travel.line.checklistTitle" as const };

  if (line.total === 0) {
    return {
      kind: line.kind,
      texts: [title, { key: "home.travel.line.checklistCreate" }],
      tone: "accent",
    };
  }

  const progress = {
    key: "home.travel.line.checklistProgress" as const,
    params: { done: line.done, total: line.total },
  };

  if (line.late > 0) {
    return {
      kind: line.kind,
      texts: [
        title,
        progress,
        {
          key: "home.travel.line.checklistLate",
          params: { count: line.late },
        },
      ],
      tone: "error",
    };
  }

  return {
    kind: line.kind,
    texts: [
      title,
      progress,
      ...(line.nextDue
        ? [
            {
              key: "home.travel.line.checklistNext" as const,
              params: {
                date: formatDay(
                  line.nextDue,
                  context.languageTag,
                  context.today,
                ),
              },
            },
          ]
        : []),
    ],
    tone: "neutral",
  };
}

function money(context: TravelHomeContext, cents: number): string {
  return formatAmount(cents, context.languageTag, "BRL");
}

function toItinerary(during: TripHomeDuring) {
  const { itinerary } = during;
  const places = new Map(during.places.map((place) => [place.id, place]));
  const bookings = new Map(
    during.bookings.map((booking) => [booking.id, booking]),
  );
  const items = itinerary.items.map((item): TravelItemUI => {
    const booking = item.bookingId ? bookings.get(item.bookingId) : undefined;
    const place = item.placeId ? places.get(item.placeId) : undefined;

    return {
      code: booking?.confirmationCode,
      id: item.id,
      name: booking?.title ?? place?.name ?? item.title ?? "",
      time: item.startTime ?? "",
    };
  });
  const next = itinerary.nextBooking;
  const nextBooking = next
    ? ((): TravelText => {
        const booking = bookings.get(next.bookingId);

        return {
          key: "home.travel.nextBooking",
          params: {
            event: booking ? eventLabelOf(booking.kind, next.event) : "START",
            title: booking?.title ?? "",
            when: [next.date, next.time].filter(Boolean).join(" "),
          },
        };
      })()
    : undefined;

  if (items.length === 0 && !nextBooking && !itinerary.tomorrowFirst) {
    return null;
  }

  return {
    items,
    moreCount: itinerary.moreCount,
    nextBooking,
    tomorrow: itinerary.tomorrowFirst
      ? {
          name: itinerary.tomorrowFirst.name,
          time: itinerary.tomorrowFirst.startTime ?? "",
        }
      : undefined,
  };
}

function toLine(line: TripHomeLine, context: TravelHomeContext): TravelLineUI {
  switch (line.kind) {
    case "BOOKINGS":
      return {
        kind: line.kind,
        texts: [
          ...(line.toBook > 0
            ? [
                {
                  key: pluralKey("home.travel.line.toBook", line.toBook),
                  params: { count: line.toBook },
                },
              ]
            : []),
          ...(line.leftToPay > 0
            ? [
                {
                  key: "home.travel.line.leftToPay" as const,
                  params: { amount: money(context, line.leftToPay) },
                },
              ]
            : []),
        ],
        tone: "warning",
      };
    case "BUDGET":
      return line.total === null
        ? {
            kind: line.kind,
            texts: [{ key: "home.travel.line.createBudget" }],
            tone: "accent",
          }
        : {
            kind: line.kind,
            texts: [
              {
                key: "home.travel.line.budget",
                params: {
                  percent: Math.round(line.usedBp / BP_PER_PERCENT),
                  total: money(context, line.total),
                },
              },
            ],
            tone: "neutral",
          };
    case "CHECKLIST":
      return checklistLine(line, context);
    case "CURRENCY":
      return {
        kind: line.kind,
        texts: [
          {
            key: "home.travel.line.currency" as const,
            params: {
              amount: formatAmount(
                line.left,
                context.languageTag,
                line.currency as CurrencyCode,
              ),
              rate: money(context, Math.round(Number(line.todayRate) * 100)),
            },
          },
        ],
        tone: "neutral",
      };
    case "ITINERARY":
      return {
        kind: line.kind,
        texts: [
          {
            key: "home.travel.line.itinerary",
            params: { planned: line.plannedDays, total: line.totalDays },
          },
        ],
        tone: "neutral",
      };
    case "PLACES":
      return {
        kind: line.kind,
        texts: [
          {
            key: pluralKey("home.travel.line.places", line.count),
            params: { count: line.count, must: line.mustCount },
          },
        ],
        tone: "neutral",
      };
    case "SAVINGS":
      return {
        kind: line.kind,
        texts: [
          {
            key:
              line.state === "BEHIND"
                ? ("home.travel.line.savingsBehind" as const)
                : ("home.travel.line.savings" as const),
            params: {
              amount: money(context, line.perMonth),
              percent: Math.round(line.percentBp / BP_PER_PERCENT),
            },
          },
        ],
        tone: line.state === "BEHIND" ? "warning" : "accent",
      };
    case "WEATHER":
      return {
        kind: line.kind,
        texts: [
          {
            key:
              line.cities > 1
                ? ("home.travel.line.weatherCities" as const)
                : ("home.travel.line.weather" as const),
            params: {
              cities: line.cities,
              max: line.max,
              min: line.min,
            },
          },
          ...(line.rainDays > 0
            ? [
                {
                  key: pluralKey("home.travel.line.weatherRain", line.rainDays),
                  params: { count: line.rainDays },
                },
              ]
            : []),
        ],
        tone: "neutral",
      };
  }
}
