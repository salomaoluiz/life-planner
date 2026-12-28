import { formatAmount } from "@components/AmountText/formatAmount";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  RoutineExpenseCategory,
  RoutineExpenseGroupType,
  RoutineExpenseItem,
} from "@domain/entities/routine/RoutineExpenseEntities";
import { needsScope } from "@domain/services/routine/expenseScope";
import { groupBadge, rowMeta } from "@domain/services/routine/expenseText";
import { shortDay } from "@screens/Routine/models/dates";

import { Translate } from "./expenseTiles";

export interface ExpenseRowModel {
  amount: string;
  canOpen: boolean;
  canRemove: boolean;
  // The phone meta: "03 dec · Yearly vaccine".
  compactMeta: string;
  date: string;
  description: string;
  id: string;
  item: RoutineExpenseItem;
  meta: string;
  needsScope: boolean;
  planned: boolean;
  task: string;
}

// Spec 187 FR 15 (artboards "Web · Rotina Gastos", "Celular · Gastos"): one row per finance row (a split is its parts). The amount is
// the value in BRL (the foreign value stays in the meta); an income is signed, an expense is not. The task chip says "Routine
// only" for a row with no task. The meta is the category path, the source (or "<payer> · personal"), the installment or series
// number and "approx." for a converted row.
export function expenseRows(
  items: RoutineExpenseItem[],
  categories: Record<string, RoutineExpenseCategory>,
  tasks: Record<string, string>,
  languageTag: string,
  t: Translate,
): ExpenseRowModel[] {
  return items.map((item) => {
    const task = item.taskId ? tasks[item.taskId] : undefined;
    const badge = badgeText(item, t);
    const meta = [
      rowMeta(item, categories, {
        approx: t("routines.expenses.approx"),
        personal: (payer) => t("routines.expenses.row.personal", { payer }),
      }),
      badge,
      foreignText(item, languageTag),
    ]
      .filter((part): part is string => !!part)
      .join(" · ");
    const day = shortDay(item.date, languageTag);

    return {
      amount: amountText(item, languageTag),
      canOpen: item.canOpen,
      canRemove: item.canRemove,
      compactMeta: [
        day,
        task ?? badge,
        item.planned ? t("routines.expenses.planned") : undefined,
        item.approx ? t("routines.expenses.approx") : undefined,
      ]
        .filter((part): part is string => !!part)
        .join(" · "),
      date: day,
      description: item.description,
      id: item.id,
      item,
      meta,
      needsScope: needsScope(item),
      planned: item.planned,
      task: task ?? t("routines.expenses.noTask"),
    };
  });
}

function amountText(item: RoutineExpenseItem, languageTag: string): string {
  const converted = item.valueBrl !== undefined;
  const cents = converted ? (item.valueBrl as number) : item.value;
  const currency = converted ? "BRL" : toCurrencyCode(item.currency);

  return formatAmount(
    cents,
    languageTag,
    currency,
    item.kind === "INCOME" ? "INCOME" : undefined,
  );
}

function badgeText(item: RoutineExpenseItem, t: Translate): string | undefined {
  const badge = groupBadge(item);

  if (badge?.kind === "INSTALLMENT") {
    return t("routines.expenses.row.installment", {
      count: badge.count,
      number: badge.number,
    });
  }

  if (badge?.kind === "SERIES") {
    return t("routines.expenses.row.series", { number: badge.number });
  }

  return item.groupType === RoutineExpenseGroupType.SPLIT
    ? t("routines.expenses.row.split")
    : undefined;
}

// "US$ 12.00": what the row cost in its own currency (the amount is the converted value).
function foreignText(
  item: RoutineExpenseItem,
  languageTag: string,
): string | undefined {
  return item.currency === "BRL"
    ? undefined
    : formatAmount(item.value, languageTag, toCurrencyCode(item.currency));
}
