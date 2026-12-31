import { formatAmount } from "@components/AmountText/formatAmount";
import { RoutineExpenseSummary } from "@domain/entities/routine/RoutineExpenseEntities";
import { percentOfMax } from "@domain/services/routine/expenseText";
import { monthName } from "@screens/Routine/models/dates";
import routineTestIds from "@screens/Routine/testIds";

export interface MonthBarModel {
  accessibilityLabel: string;
  current: boolean;
  label: string;
  percent: number;
  testID: string;
}

export interface TaskBarModel {
  label: string;
  percent: number;
  testID: string;
  value: string;
}

// Spec 187 FR 17 (card "Per month"): the 12 months of the last 12 months read, oldest first, the current one highlighted. Every
// column speaks its value ("Dec: R$ 604,32"); the labels are the short month of the language.
export function monthBars(
  summary: RoutineExpenseSummary,
  currentMonth: string,
  languageTag: string,
): MonthBarModel[] {
  const months = summary.last12.byMonth;
  const percents = percentOfMax(months.map((item) => item.total));

  return months.map((item, index) => {
    const label = monthName(`${item.month}-01`, languageTag).toLowerCase();

    return {
      accessibilityLabel: `${label}: ${formatAmount(item.total, languageTag, "BRL")}`,
      current: item.month === currentMonth,
      label,
      percent: percents[index],
      testID: `${routineTestIds.expenses.monthBars}.${item.month}`,
    };
  });
}

// Spec 187 FR 17 (card "Per task · 12 months"): the biggest task first, "Routine only" for the rows with no task, the largest
// at 100 and the others a rounded share of it (100 / 73 / 68 / 50 on the artboard). A task the lookups do not know is left
// out of the names but stays in the bars as "Routine only".
export function taskBars(
  summary: RoutineExpenseSummary,
  names: Record<string, string>,
  noTaskLabel: string,
  languageTag: string,
): TaskBarModel[] {
  const entries = [...summary.last12.byTask].sort(
    (first, second) => second.total - first.total,
  );
  const percents = percentOfMax(entries.map((entry) => entry.total));

  return entries.map((entry, index) => ({
    label: entry.taskId ? (names[entry.taskId] ?? noTaskLabel) : noTaskLabel,
    percent: percents[index],
    testID: `${routineTestIds.expenses.taskBars}.${entry.taskId ?? "none"}`,
    value: formatAmount(entry.total, languageTag, "BRL"),
  }));
}
