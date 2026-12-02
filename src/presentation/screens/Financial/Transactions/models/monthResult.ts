interface MonthResultParts {
  expenseCents: number;
  incomeCents: number;
  projectedExpenseCents: number;
  projectedIncomeCents: number;
}

// The "with projected" caption is only shown when the figure is not the plain real balance.
function hasProjected(
  parts: Pick<
    MonthResultParts,
    "projectedExpenseCents" | "projectedIncomeCents"
  >,
) {
  return parts.projectedExpenseCents !== 0 || parts.projectedIncomeCents !== 0;
}

// Fix-7 part C: the result of a month column is what the month ends with if every projected item happens as planned.
function monthResultCents(parts: MonthResultParts) {
  return (
    parts.incomeCents -
    parts.expenseCents +
    parts.projectedIncomeCents -
    parts.projectedExpenseCents
  );
}

export type { MonthResultParts };
export { hasProjected, monthResultCents };
