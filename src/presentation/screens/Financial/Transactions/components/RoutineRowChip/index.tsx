import { router } from "expo-router";

import { RoutineChip } from "@components";
import { useTranslation } from "@presentation/i18n";
import { routineLinkPath } from "@screens/Financial/Transactions/models/routineLink";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

interface Props {
  // The day of the row (`YYYY-MM-DD...`): the routine opens on that month.
  date: string;
  name: string;
  routineId: string;
  rowId: string;
}

// Spec 187 FR 8 (artboard "Web · Finanças"): the routine a row is linked to, after the trip chip; tapping it opens the Expenses tab of
// the routine on the month of the row.
function RoutineRowChip({ date, name, routineId, rowId }: Props) {
  const { t } = useTranslation();

  return (
    <RoutineChip
      label={t("financial.transactions.routine.chip", { name })}
      onPress={() => router.push(routineLinkPath(routineId, date) as never)}
      testID={transactionsTestIds.routineChip(rowId)}
    />
  );
}

export default RoutineRowChip;
