import { Badge } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import { RoutineExpensePlanSummary } from "@domain/entities/routine/RoutineExpensePlanEntities";
import { useLocaleTag, useTranslation } from "@presentation/i18n";

export interface ExpensePlanChipProps {
  compact?: boolean;
  plan?: null | RoutineExpensePlanSummary;
  testID?: string;
}

// Spec 188 FR 13 (artboard "Mobile · Hoje: valor na tarefa e aviso ao concluir"): the planned value of a task with an active
// expense plan, a soft accent chip next to the routine chip. Nothing without a plan or with an ended one.
function ExpensePlanChip(props: ExpensePlanChipProps) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const plan = props.plan;

  if (!plan || plan.status !== "ACTIVE") {
    return null;
  }

  const value = formatAmount(
    plan.value,
    localeTag,
    toCurrencyCode(plan.currency),
  );

  return (
    <Badge
      accessibilityLabel={t("routines.expensePlan.chip", { value })}
      label={value}
      size={props.compact ? "tagCompact" : "tag"}
      testID={props.testID}
      tone="accent"
    />
  );
}

export default ExpensePlanChip;
