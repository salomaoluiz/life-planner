import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import { Tone } from "@components/utils/tones";
import {
  UpcomingInboxBySource,
  UpcomingInboxSource,
} from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import { TranslationKeys } from "@presentation/i18n/types";
import {
  dayMonth,
  dayMonthNumeric,
  monthShort,
  monthShortYear,
  monthTitle,
  upcomingFilterKey,
  upcomingPillKey,
  upcomingTone,
} from "@screens/Financial/utils/upcomingFormat";

export type UpcomingFilter = "all" | `origin:${string}` | UpcomingInboxSource;

export const UPCOMING_SOURCES: UpcomingInboxSource[] = [
  "FINANCING",
  "GOAL",
  "REINVESTMENT",
];

export interface UpcomingBar {
  label: string;
  month: string;
  // Cents of each origin type (stacked: reinvestment top, goal middle, financing bottom).
  stacks: UpcomingInboxBySource;
  total: number;
}

export interface UpcomingChip {
  testID: string;
  // The label of an origin chip is the origin name; the others are translated.
  text?: string;
  textKey?: TranslationKeys;
  value: UpcomingFilter;
}

export interface UpcomingLegend {
  amount: number;
  estimated: boolean;
  source: UpcomingInboxSource;
  textKey: TranslationKeys;
  tone: Tone;
}

export interface UpcomingMonthGroup {
  month: string;
  rows: UpcomingRowUIModel[];
  title: string;
  total: number;
}

export interface UpcomingRowUIModel {
  amount: number;
  // "5 Jan" for the compact sheet subtitle.
  dayMonthText: string;
  dayText: string;
  description: string;
  estimated: boolean;
  key: string;
  originId: string;
  pillKey: TranslationKeys;
  source: UpcomingInboxSource;
  sourceKey: TranslationKeys;
  tone: Tone;
}

interface Context {
  filter: UpcomingFilter;
  languageTag: string;
}

// Spec 172 FR 11: the "Next 12 months" modal. The list, the chart, the legend and the totals all come from the same
// filtered items, so the total always equals the sum of the rows (acceptance 9).
class UpcomingUIModel {
  readonly bars: UpcomingBar[];

  readonly chips: UpcomingChip[];

  readonly groups: UpcomingMonthGroup[];

  readonly legend: UpcomingLegend[];

  // The name of the selected origin (an origin chip), else the translated filter.
  readonly summaryLabel: { text?: string; textKey?: TranslationKeys };

  get axis(): string[] {
    const { bars } = this;

    if (bars.length === 0) {
      return [];
    }
    const last = bars.length - 1;
    const indexes = [
      0,
      Math.round(last / 4),
      Math.round(last / 2),
      Math.round((last * 3) / 4),
      last,
    ];

    return [...new Set(indexes)].map((index) => bars[index].label);
  }

  get count() {
    return this.builtCount;
  }

  get fxMissingCount() {
    return this.dto.fxMissingCount;
  }

  get isEmpty() {
    return this.builtCount === 0;
  }

  get maxBar() {
    return Math.max(0, ...this.bars.map((bar) => bar.total));
  }

  get rangeFrom() {
    return this.dto.from
      ? monthShortYear(this.dto.from, this.context.languageTag)
      : "";
  }

  get rangeTo() {
    return this.dto.to
      ? monthShortYear(this.dto.to, this.context.languageTag)
      : "";
  }

  get total() {
    return this.builtTotal;
  }

  private readonly builtCount: number;

  private readonly builtTotal: number;

  private readonly context: Context;

  private readonly dto: InboxUpcomingDTO;

  constructor(dto: InboxUpcomingDTO, context: Context) {
    const { filter, languageTag } = context;
    const originId = filter.startsWith("origin:") ? filter.slice(7) : null;
    const items = dto.items.filter((item) => {
      if (originId) {
        return item.originId === originId;
      }

      return filter === "all" || item.source === filter;
    });
    const rowsByMonth = new Map<string, UpcomingRowUIModel[]>();
    const totalsByMonth = new Map<string, number>();
    const stacksByMonth = new Map<string, UpcomingInboxBySource>();

    items.forEach((item) => {
      const rows = rowsByMonth.get(item.month) ?? [];
      const stacks = stacksByMonth.get(item.month) ?? emptyStacks();

      rows.push({
        amount: item.amount,
        dayMonthText: dayMonth(item.date, languageTag),
        dayText: dayMonthNumeric(item.date),
        description: item.description,
        estimated: item.estimated,
        key: item.key,
        originId: item.originId,
        pillKey: upcomingPillKey(item.source),
        source: item.source,
        sourceKey: upcomingFilterKey(item.source),
        tone: upcomingTone(item.source),
      });
      rowsByMonth.set(item.month, rows);
      stacks[item.source] += item.amount;
      stacksByMonth.set(item.month, stacks);
      totalsByMonth.set(
        item.month,
        (totalsByMonth.get(item.month) ?? 0) + item.amount,
      );
    });

    this.context = context;
    this.dto = dto;
    this.builtCount = items.length;
    this.builtTotal = items.reduce((sum, item) => sum + item.amount, 0);
    this.groups = [...rowsByMonth.entries()]
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([month, rows]) => ({
        month,
        rows,
        title: monthTitle(month, languageTag),
        total: totalsByMonth.get(month) ?? 0,
      }));
    this.bars = horizon(
      dto,
      items.map((item) => item.month),
    ).map((month) => ({
      label: monthShort(month, languageTag),
      month,
      stacks: stacksByMonth.get(month) ?? emptyStacks(),
      total: totalsByMonth.get(month) ?? 0,
    }));
    this.legend = UPCOMING_SOURCES.map((source) => ({
      amount: items
        .filter((item) => item.source === source)
        .reduce((sum, item) => sum + item.amount, 0),
      estimated: source === "REINVESTMENT",
      source,
      textKey: upcomingFilterKey(source),
      tone: upcomingTone(source),
    })).filter((entry) => entry.amount > 0);

    const origin = originId
      ? dto.origins.find((candidate) => candidate.originId === originId)
      : undefined;

    this.chips = [
      {
        testID: "all",
        textKey: "financial.inbox.upcoming.filter.all",
        value: "all",
      },
      ...UPCOMING_SOURCES.map((source) => ({
        testID: source,
        textKey: upcomingFilterKey(source),
        value: source as UpcomingFilter,
      })),
      ...(originId
        ? [
            {
              testID: "origin",
              text: origin?.name ?? undefined,
              textKey: origin?.name ? undefined : originTypeKey(origin),
              value: filter,
            },
          ]
        : []),
    ];
    this.summaryLabel = summaryLabelOf(filter, origin);
  }
}

function emptyStacks(): UpcomingInboxBySource {
  return { FINANCING: 0, GOAL: 0, REINVESTMENT: 0 };
}

// The months of the horizon (`from` to `to`), or only the months with items when the API sent no range.
function horizon(dto: InboxUpcomingDTO, itemMonths: string[]): string[] {
  if (!dto.from || !dto.to) {
    return [...new Set(itemMonths)].sort();
  }
  const months: string[] = [];
  const [fromYear, fromMonth] = dto.from.split("-").map(Number);
  const [toYear, toMonth] = dto.to.split("-").map(Number);
  let year = fromYear;
  let month = fromMonth;

  while (year < toYear || (year === toYear && month <= toMonth)) {
    months.push(`${year}-${String(month).padStart(2, "0")}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return months;
}

function originTypeKey(
  origin: InboxUpcomingDTO["origins"][number] | undefined,
): TranslationKeys | undefined {
  return origin ? upcomingFilterKey(origin.source) : undefined;
}

function summaryLabelOf(
  filter: UpcomingFilter,
  origin: InboxUpcomingDTO["origins"][number] | undefined,
): { text?: string; textKey?: TranslationKeys } {
  if (filter === "all") {
    return { textKey: "financial.inbox.upcoming.filter.all" };
  }
  if (filter.startsWith("origin:")) {
    if (origin?.name) {
      return { text: origin.name };
    }

    return origin
      ? { textKey: upcomingFilterKey(origin.source) }
      : { textKey: "financial.inbox.upcoming.filter.all" };
  }

  return { textKey: upcomingFilterKey(filter as UpcomingInboxSource) };
}

export default UpcomingUIModel;
