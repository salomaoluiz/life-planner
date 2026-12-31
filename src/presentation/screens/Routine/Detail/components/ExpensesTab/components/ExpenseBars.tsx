import { View } from "react-native";

import { MonthBars, SurfaceBlock, TaskBars, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import { ExpensesTabVM } from "../hooks";

export interface ExpenseBarsProps {
  compact?: boolean;
  vm: ExpensesTabVM;
}

const ids = routineTestIds.expenses;

// Spec 187 FR 17 (artboard "Web · Rotina Gastos", right column): the card "Per task · 12 months" and the card "Per month" with the
// note about other currencies. A card with nothing to draw is left out.
function ExpenseBars({ compact, vm }: ExpenseBarsProps) {
  const { t } = useTranslation();
  const variant = compact ? "cardPhone" : "card";

  return (
    <>
      {vm.taskBars.length > 0 ? (
        <SurfaceBlock gap={12} variant={variant}>
          <Text.Heading value={t("routines.expenses.bars.taskTitle")} />
          <TaskBars items={vm.taskBars} testID={ids.taskBars} />
        </SurfaceBlock>
      ) : null}
      {vm.monthBars.length > 0 ? (
        <SurfaceBlock gap={10} variant={variant}>
          <Text.Heading value={t("routines.expenses.bars.monthTitle")} />
          <MonthBars items={vm.monthBars} testID={ids.monthBars} />
          <View>
            <Text.Caption
              tone="secondary"
              value={t("routines.expenses.bars.note")}
            />
          </View>
        </SurfaceBlock>
      ) : null}
    </>
  );
}

export default ExpenseBars;
