import { Tone } from "@components/utils/tones";
import {
  InvestmentDataKind,
  InvestmentDataProvider,
  InvestmentDataProviderStatus,
  InvestmentDataSources,
} from "@domain/entities/investment/InvestmentEntities";
import { TranslationKeys } from "@presentation/i18n/types";
import { formatDay } from "@screens/Investment/models/format";

export interface DataSourcesBanner {
  key: "exhausted" | "failing" | "reserved";
  params: Record<string, string>;
}

const TONES: Record<InvestmentDataProviderStatus, Tone> = {
  ACTIVE: "income",
  DISABLED: "neutral",
  EXHAUSTED: "expense",
  FAILING: "expense",
  RESERVED: "warning",
  STANDBY: "neutral",
};

// FR 18 and section 8: a warning when brapi is reserved or exhausted, else when any provider is failing.
function bannerOf(
  data: InvestmentDataSources,
  localeTag: string,
  providerName: (provider: string) => string,
): DataSourcesBanner | null {
  const brapi = data.providers.find((row) => row.provider === "BRAPI");
  const date = formatShortDay(data.resetsOn, localeTag);

  if (brapi?.status === "EXHAUSTED") {
    return { key: "exhausted", params: { date } };
  }
  if (brapi?.status === "RESERVED") {
    const percent =
      brapi.limit && brapi.limit > 0
        ? String(Math.floor((brapi.calls / brapi.limit) * 100))
        : "0";

    return { key: "reserved", params: { date, percent } };
  }

  const failing = data.providers.find((row) => row.status === "FAILING");

  return failing
    ? { key: "failing", params: { provider: providerName(failing.provider) } }
    : null;
}

function chainKey(kind: InvestmentDataKind): TranslationKeys {
  return `investment.dataSources.chain.${kind.kind}_${kind.market}` as TranslationKeys;
}

// `2026-12-01` -> "01/12" (pt-BR) or "12/01" (en-US).
function formatShortDay(day: string, localeTag: string): string {
  return day ? formatDay(day, localeTag).slice(0, 5) : "";
}

// "2026-11" -> "November 2026" / "novembro de 2026".
function monthTitle(month: string, localeTag: string): string {
  if (!month) {
    return "";
  }

  const [year, number] = month.split("-").map(Number);

  return new Intl.DateTimeFormat(localeTag, {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(new Date(Date.UTC(year, number - 1, 1)));
}

// Where the "share" mark sits on the bar (0..1).
function shareMark(provider: InvestmentDataProvider): null | number {
  return provider.jobSharePercent === null
    ? null
    : provider.jobSharePercent / 100;
}

function statusTone(status: InvestmentDataProviderStatus): Tone {
  return TONES[status];
}

// 0..1 of the monthly limit; providers with no limit have no bar.
function usageProgress(provider: InvestmentDataProvider): null | number {
  if (provider.limit === null || provider.limit <= 0) {
    return null;
  }

  return Math.min(1, provider.calls / provider.limit);
}

// The tone of the usage bar follows the status: the share mark and above is a warning.
function usageTone(provider: InvestmentDataProvider): "accent" | "expense" {
  return provider.status === "RESERVED" || provider.status === "EXHAUSTED"
    ? "expense"
    : "accent";
}

// "Today, 11:02" is left to the caller; here the instant becomes "HH:mm" or "dd/MM, HH:mm" in the device zone.
function whenText(
  iso: null | string,
  now: Date,
  localeTag: string,
): null | string {
  if (!iso) {
    return null;
  }

  const date = new Date(iso);
  const time = new Intl.DateTimeFormat(localeTag, {
    hour: "2-digit",
    hour12: false,
    minute: "2-digit",
  }).format(date);

  if (date.toDateString() === now.toDateString()) {
    return time;
  }

  const day = new Intl.DateTimeFormat(localeTag, {
    day: "2-digit",
    month: "2-digit",
  }).format(date);

  return `${day}, ${time}`;
}

export {
  bannerOf,
  chainKey,
  formatShortDay,
  monthTitle,
  shareMark,
  statusTone,
  usageProgress,
  usageTone,
  whenText,
};
