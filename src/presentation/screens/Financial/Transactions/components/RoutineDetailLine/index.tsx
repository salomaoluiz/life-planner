import { router } from "expo-router";

import { RoutineLinkLine } from "@components";
import { useTranslation } from "@presentation/i18n";
import { routineLinkPath } from "@screens/Financial/Transactions/models/routineLink";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

interface Props {
  // The day of the transaction (`YYYY-MM-DD...`).
  date: string;
  routineId: string;
  routineName: string;
  taskName?: string;
}

// Spec 187 FR 8 (artboard "Web · Finanças", detail panel; decision 9: the detail is the edit modal): a read-only line "Routine · <routine> ·
// <task>" in the form of a linked transaction. The link is made from the routine only, so nothing here changes it; tapping opens the
// routine on the month of the transaction.
function RoutineDetailLine({ date, routineId, routineName, taskName }: Props) {
  const { t } = useTranslation();

  return (
    <RoutineLinkLine
      label={t("financial.transactions.routine.label")}
      onPress={() => router.push(routineLinkPath(routineId, date) as never)}
      testID={transactionsTestIds.transactionDetailRoutine}
      value={
        taskName
          ? t("financial.transactions.routine.line", {
              routine: routineName,
              task: taskName,
            })
          : routineName
      }
    />
  );
}

export default RoutineDetailLine;
