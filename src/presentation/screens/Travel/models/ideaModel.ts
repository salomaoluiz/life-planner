import {
  Trip,
  TripEstimate,
  TripEstimateMode,
  TripIdea,
} from "@domain/entities/travel/TripEntities";

import { countryName } from "./countries";

export interface IdeaEstimateDisplay {
  isPerPerson: boolean;
  perDayText?: string;
  perPersonText: string;
  totalText: string;
}

export interface IdeaEstimateHint {
  amountText: string;
  days: null | number;
  isPerPerson: boolean;
  perDayText?: string;
  perPersonText: string;
  totalText: string;
  travelerCount: number;
}

export interface IdeaWhenText {
  noForecast: boolean;
  passed: boolean;
  text: string;
}

// Spec 164 FR 6: the derived values the app shows live while the user types (same math as the API).
function deriveIdeaEstimate(input: {
  amount: number;
  durationDays?: null | number;
  mode: TripEstimateMode;
  travelerCount: number;
}): null | TripEstimate {
  const { amount, durationDays, mode, travelerCount } = input;

  if (!Number.isInteger(amount) || amount <= 0) {
    return null;
  }

  const count = Math.max(travelerCount, 1);
  const total = mode === TripEstimateMode.PER_PERSON ? amount * count : amount;
  const perDay =
    durationDays && durationDays > 0
      ? halfUpDivide(total, durationDays)
      : undefined;

  return {
    amount,
    mode,
    ...(perDay === undefined ? {} : { perDay }),
    perPerson: halfUpDivide(total, count),
    total,
  };
}

// Spec 164 FR 3, 9: "Apr/2028", "2027", or no forecast; a when already behind `today` is flagged as passed.
function formatIdeaWhen(
  idea: Pick<TripIdea, "whenMonth" | "whenYear"> | undefined,
  languageTag: string,
  today: string,
): IdeaWhenText {
  const year = idea?.whenYear ?? null;
  const month = idea?.whenMonth ?? null;

  if (year === null) {
    return { noForecast: true, passed: false, text: "" };
  }

  const todayYear = Number(today.slice(0, 4));
  const todayMonth = Number(today.slice(5, 7));
  const passed =
    year < todayYear ||
    (month !== null && year === todayYear && month < todayMonth);

  if (month === null) {
    return { noForecast: false, passed, text: String(year) };
  }

  const monthName = new Intl.DateTimeFormat(languageTag, {
    month: "short",
    timeZone: "UTC",
  })
    .format(new Date(Date.UTC(year, month - 1, 1)))
    .replace(/\./g, "");

  return { noForecast: false, passed, text: `${monthName}/${year}` };
}

// Spec 164 section 8 and the artboards: the estimated cost is shown in whole reais.
function formatWholeReais(cents: number, languageTag: string): string {
  const locale = languageTag.toLowerCase().startsWith("pt") ? "pt-BR" : "en-US";

  return new Intl.NumberFormat(locale, {
    currency: "BRL",
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
    style: "currency",
  })
    .format(Math.round(cents / 100))
    .replace(/\s/g, " ")
    .replace(/^R\$\s?/, "R$ ");
}

// Spec 164 FR 6: half-up division of two non-negative integers (no floating point).
function halfUpDivide(numerator: number, divisor: number): number {
  if (divisor <= 0) {
    return 0;
  }

  return Math.floor((2 * numerator + divisor) / (2 * divisor));
}

// Spec 164 FR 12: destinations joined by " → " plus the country of the last one ("Tokyo → Kyoto, JP").
function ideaDestinationsLine(
  trip: Pick<Trip, "destinations">,
  languageTag: string,
): string {
  const last = trip.destinations[trip.destinations.length - 1];
  const names = trip.destinations.map((destination) => destination.name);

  if (!last) {
    return names.join(" → ");
  }

  return `${names.join(" → ")}, ${countryName(last.countryCode, languageTag)}`;
}

// The formatted numbers of an estimate for the cards, the detail and the form.
function ideaEstimateDisplay(
  estimate: null | TripEstimate,
  languageTag: string,
): IdeaEstimateDisplay | null {
  if (!estimate) {
    return null;
  }

  return {
    isPerPerson: estimate.mode === TripEstimateMode.PER_PERSON,
    ...(estimate.perDay === undefined
      ? {}
      : { perDayText: formatWholeReais(estimate.perDay, languageTag) }),
    perPersonText: formatWholeReais(estimate.perPerson, languageTag),
    totalText: formatWholeReais(estimate.total, languageTag),
  };
}

// The live derived line of the form: every number formatted, the view composes the localized sentence.
function ideaEstimateHint(
  estimate: null | TripEstimate,
  travelerCount: number,
  durationDays: null | number,
  languageTag: string,
): IdeaEstimateHint | null {
  if (!estimate) {
    return null;
  }

  return {
    amountText: formatWholeReais(estimate.amount, languageTag),
    days: durationDays ?? null,
    isPerPerson: estimate.mode === TripEstimateMode.PER_PERSON,
    ...(estimate.perDay === undefined
      ? {}
      : { perDayText: formatWholeReais(estimate.perDay, languageTag) }),
    perPersonText: formatWholeReais(estimate.perPerson, languageTag),
    totalText: formatWholeReais(estimate.total, languageTag),
    travelerCount: Math.max(travelerCount, 1),
  };
}

// The localized month name ("April", "abril"), capitalized for the picker.
function ideaMonthName(month: number, languageTag: string): string {
  const name = new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, month - 1, 1)));

  return name.charAt(0).toUpperCase() + name.slice(1);
}

// Spec 164 FR 4: the form's days field as a whole number (1–366), or null when empty/invalid.
function parseIdeaDuration(text: string): null | number {
  const trimmed = text.trim();

  if (!/^\d+$/.test(trimmed)) {
    return null;
  }

  const value = Number(trimmed);

  return Number.isInteger(value) && value >= 1 && value <= 366 ? value : null;
}

export {
  deriveIdeaEstimate,
  formatIdeaWhen,
  formatWholeReais,
  halfUpDivide,
  ideaDestinationsLine,
  ideaEstimateDisplay,
  ideaEstimateHint,
  ideaMonthName,
  parseIdeaDuration,
};
