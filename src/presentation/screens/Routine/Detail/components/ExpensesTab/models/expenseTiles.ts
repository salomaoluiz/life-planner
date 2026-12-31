import { formatAmount } from "@components/AmountText/formatAmount";
import { RoutineExpenseSummary } from "@domain/entities/routine/RoutineExpenseEntities";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { monthName } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

export type ExpenseTileId = "last12" | "month" | "planned" | "stock";

export interface ExpenseTileModel {
  id: ExpenseTileId;
  label: string;
  sub: string;
  testID: string;
  value: string;
  variant: "default" | "planned" | "stock";
}

export interface ExpenseTiles {
  // "2 expenses without a rate are not counted" (month and last 12 months), or undefined.
  missingText?: string;
  tiles: ExpenseTileModel[];
}

export type Translate = (
  key: TranslationKeys,
  params?: Record<string, unknown>,
) => string;

const ids = routineTestIds.expenses.total;

// Spec 187 FR 14-19 (artboards "Web · Rotina Gastos", "Celular · Gastos"): the tiles of the Expenses tab: the month (what happened:
// paid and past), the planned until the end of the month (only the current month and only when something is planned), the last
// 12 months with their average and, apart in violet, what the tasks took out of the stock (outside the finance total).
export function expenseTiles(
  summary: RoutineExpenseSummary,
  month: string,
  currentMonth: string,
  languageTag: string,
  t: Translate,
): ExpenseTiles {
  function money(cents: number) {
    return formatAmount(cents, languageTag, "BRL");
  }
  const approx = t("routines.expenses.tiles.approx");
  const tiles: ExpenseTileModel[] = [
    {
      id: "month",
      label: t("routines.expenses.tiles.month", {
        month: monthLabel(month, languageTag),
      }),
      sub: join([
        t(pluralKey("routines.expenses.tiles.monthSub", summary.month.count), {
          count: summary.month.count,
        }),
        summary.month.approx ? approx : undefined,
      ]),
      testID: ids.month,
      value: money(summary.month.total),
      variant: "default",
    },
  ];
  const plannedCount = summary.month.plannedCount ?? 0;

  if (
    month === currentMonth &&
    summary.month.planned !== undefined &&
    summary.month.planned > 0
  ) {
    tiles.push({
      id: "planned",
      label: t("routines.expenses.tiles.planned"),
      sub: t(pluralKey("routines.expenses.tiles.plannedSub", plannedCount), {
        count: plannedCount,
      }),
      testID: ids.planned,
      value: money(summary.month.planned),
      variant: "planned",
    });
  }

  tiles.push(
    {
      id: "last12",
      label: t("routines.expenses.tiles.last12"),
      sub: join([
        t("routines.expenses.tiles.last12Sub", {
          value: money(summary.last12.average),
        }),
        summary.last12.approx ? approx : undefined,
      ]),
      testID: ids.last12,
      value: money(summary.last12.total),
      variant: "default",
    },
    {
      id: "stock",
      label: `${t("routines.expenses.tiles.stock")} · ${monthName(`${month}-01`, languageTag).toLowerCase()}`,
      sub: join([
        t("routines.expenses.tiles.stockNote"),
        summary.stock.noValueCount > 0
          ? t(
              pluralKey(
                "routines.expenses.tiles.stockNoValue",
                summary.stock.noValueCount,
              ),
              { count: summary.stock.noValueCount },
            )
          : undefined,
        summary.stock.approx ? approx : undefined,
      ]),
      testID: ids.stock,
      value: money(summary.stock.month),
      variant: "stock",
    },
  );

  const missing = summary.month.missingRate + summary.last12.missingRate;

  return {
    missingText:
      missing > 0
        ? t(pluralKey("routines.expenses.tiles.missing", missing), {
            count: missing,
          })
        : undefined,
    tiles,
  };
}

// "December" / "Dezembro": the long month of a `YYYY-MM` in a language.
export function monthLabel(month: string, languageTag: string): string {
  const name = new Intl.DateTimeFormat(languageTag, {
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T12:00:00Z`));

  return name.charAt(0).toLocaleUpperCase(languageTag) + name.slice(1);
}

function join(parts: (string | undefined)[]): string {
  return parts.filter((part): part is string => !!part).join(" · ");
}
