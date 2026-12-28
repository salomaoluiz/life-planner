import {
  RoutineExpenseCategory,
  RoutineExpenseGroupType,
  RoutineExpenseItem,
} from "@domain/entities/routine/RoutineExpenseEntities";

export type ExpenseGroupBadge =
  | { count: number; kind: "INSTALLMENT"; number: number }
  | { kind: "SERIES"; number: number };

// Spec 187: the words come as arguments (no i18n in the domain).
export interface ExpenseMetaLabels {
  approx: string;
  // "<payer> · personal": the row of another member shows no source.
  personal: (payer: string) => string;
}

// The installment or the series number of a row; undefined for a single row or a split part.
export function groupBadge(
  item: Pick<RoutineExpenseItem, "groupType" | "installment" | "occurrence">,
): ExpenseGroupBadge | undefined {
  if (
    item.groupType === RoutineExpenseGroupType.INSTALLMENT_PLAN &&
    item.installment
  ) {
    return {
      count: item.installment.count,
      kind: "INSTALLMENT",
      number: item.installment.number,
    };
  }
  if (
    item.groupType === RoutineExpenseGroupType.RECURRENCE &&
    item.occurrence
  ) {
    return { kind: "SERIES", number: item.occurrence.number };
  }

  return undefined;
}

// "2 of 3" with the word of the language.
export function installmentLabel(
  installment: { count: number; number: number },
  of: string,
): string {
  return `${installment.number} ${of} ${installment.count}`;
}

// The bars of "Per task" and "Per month": the largest is 100, the others a rounded share of it.
export function percentOfMax(values: number[]): number[] {
  const max = Math.max(0, ...values);

  return values.map((value) =>
    max > 0 ? Math.round((Math.max(0, value) / max) * 100) : 0,
  );
}

// "Pet health › Vet · Bank account" / "Pet health › Vet · Ana · personal" + "approx." when converted. A category the
// requester cannot read is simply left out.
export function rowMeta(
  item: Pick<
    RoutineExpenseItem,
    "approx" | "categoryId" | "payer" | "personal" | "sourceName"
  >,
  categories: Record<string, RoutineExpenseCategory>,
  labels: ExpenseMetaLabels,
): string {
  const category = item.categoryId ? categories[item.categoryId] : undefined;
  const source =
    item.personal && item.payer
      ? labels.personal(item.payer.name)
      : item.sourceName;

  return [
    category && category.path.length > 0
      ? category.path.join(" › ")
      : undefined,
    source,
    item.approx ? labels.approx : undefined,
  ]
    .filter((part): part is string => !!part)
    .join(" · ");
}
