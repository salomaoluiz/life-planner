import { View } from "react-native";

import { AdaptiveViewProps, SurfaceBlock, Text } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";

import ExpenseBars from "../components/ExpenseBars";
import ExpenseDialogs from "../components/ExpenseDialogs";
import ExpenseList from "../components/ExpenseList";
import ExpenseTiles from "../components/ExpenseTiles";
import MonthMenu from "../components/MonthMenu";
import { ExpensesTabVM } from "../hooks";
import useStyles from "../styles";

const ids = routineTestIds.expenses;

// Spec 187 FR 14-19 (artboard "Celular · Gastos"): the month and 12 months tiles side by side, the stock as a line, the list of rows
// with the swipe hint, the bars stacked below and room for the bar the detail pins at the bottom ("+ Link expenses").
function Compact({ vm }: AdaptiveViewProps<ExpensesTabVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const hasRows = !vm.isNeverLinked && !vm.loadError && !vm.isLoading;

  return (
    <View style={styles.phoneStack}>
      <ExpenseTiles compact vm={vm} />
      {vm.missingText ? (
        <Text.Caption
          testID={ids.total.missing}
          tone="secondary"
          value={vm.missingText}
        />
      ) : null}
      {vm.errorKey ? (
        <Text.Caption tone="expense" value={t(vm.errorKey)} />
      ) : null}
      <View style={styles.phoneHeader}>
        <Text.Heading value={t("routines.expenses.title")} />
        <MonthMenu vm={vm} />
      </View>
      <View nativeID={ids.panel} testID={ids.panel}>
        <SurfaceBlock variant="listPhone">
          <ExpenseList compact vm={vm} />
        </SurfaceBlock>
      </View>
      {hasRows && vm.canWrite ? (
        <Text.Caption
          testID={ids.hint}
          tone="secondary"
          value={t("routines.expenses.hint")}
        />
      ) : null}
      <ExpenseBars compact vm={vm} />
      {vm.canLink ? <View style={styles.barSpace} /> : null}
      <ExpenseDialogs vm={vm} />
    </View>
  );
}

export default Compact;
