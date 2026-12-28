import { View } from "react-native";

import { AdaptiveViewProps, Button, SurfaceBlock, Text } from "@components";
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

// Spec 187 FR 14-19 (artboard "Web · Rotina Gastos"): the tiles in a row, then the list card (title, month, "+ Link expenses", rows and
// the footer note) beside the two cards of bars.
function Wide({ vm }: AdaptiveViewProps<ExpensesTabVM>) {
  const { styles } = useStyles();
  const { t } = useTranslation();
  const showList = !vm.isNeverLinked && !vm.loadError;

  return (
    <View style={styles.wideStack}>
      <ExpenseTiles vm={vm} />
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
      <View style={styles.content}>
        <View nativeID={ids.panel} style={styles.list} testID={ids.panel}>
          <SurfaceBlock variant="list">
            <View style={styles.header}>
              <View style={styles.headerTitle}>
                <Text.Heading value={t("routines.expenses.title")} />
              </View>
              <MonthMenu vm={vm} />
              {vm.canLink ? (
                <Button.Primary
                  label={t("routines.expenses.linkShort")}
                  onPress={vm.onLink}
                  size="listAction"
                  strong
                  testID={ids.link}
                />
              ) : null}
            </View>
            <ExpenseList vm={vm} />
            {showList ? (
              <View style={styles.footer}>
                <Text.Caption
                  tone="secondary"
                  value={t("routines.expenses.footer")}
                />
              </View>
            ) : null}
          </SurfaceBlock>
        </View>
        <View style={styles.aside}>
          <ExpenseBars vm={vm} />
        </View>
      </View>
      <ExpenseDialogs vm={vm} />
    </View>
  );
}

export default Wide;
