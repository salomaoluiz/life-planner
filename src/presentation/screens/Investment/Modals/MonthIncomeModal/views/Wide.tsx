import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  EmptyState,
  ErrorState,
  FormColumns,
  Text,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import investmentTestIds from "@screens/Investment/testIds";

import IncomeGroup from "../components/IncomeGroup";
import IncomeSummary from "../components/IncomeSummary";
import { MonthIncomeModalVM } from "../hooks";

const ids = investmentTestIds.monthIncome;

// Web/tablet: the totals on top, Late + To receive on the left and Received on the right (spec 134 FR 11).
function Wide({ vm }: AdaptiveViewProps<MonthIncomeModalVM>) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    body: { gap: spacing.lg },
    column: { gap: spacing.lg },
  });
  const { model } = vm;

  function renderBody() {
    if (vm.isError) {
      return (
        <ErrorState
          message={t("home.investments.error")}
          onRetry={vm.onRetry}
          retryLabel={t("common.actions.tryAgain")}
        />
      );
    }

    if (vm.isLoading || !model) {
      return <Skeleton.ListItem />;
    }

    return (
      <View style={styles.body}>
        {vm.totals ? <IncomeSummary totals={vm.totals} /> : null}
        {model.isEmpty ? (
          <EmptyState
            icon="cash-multiple"
            message={t("investment.monthIncome.empty")}
            testID={ids.empty}
            title={t("investment.monthIncome.empty")}
          />
        ) : (
          <FormColumns
            left={
              <View style={styles.column}>
                <IncomeGroup
                  onConfirm={vm.onConfirm}
                  onRowPress={vm.onRowPress}
                  rows={model.late}
                  testID={ids.late}
                  title={t("investment.monthIncome.late")}
                  tone="late"
                />
                <IncomeGroup
                  onConfirm={vm.onConfirm}
                  onRowPress={vm.onRowPress}
                  rows={model.toReceive}
                  testID={ids.toReceive}
                  title={t("investment.monthIncome.toReceive")}
                  tone="toReceive"
                />
              </View>
            }
            right={
              <IncomeGroup
                onConfirm={vm.onConfirm}
                onRowPress={vm.onRowPress}
                rows={model.received}
                testID={ids.received}
                title={t("investment.monthIncome.received")}
                tone="received"
              />
            }
          />
        )}
        <Text.Caption
          tone="secondary"
          value={t("investment.monthIncome.suggestionsHint")}
        />
      </View>
    );
  }

  return (
    <BottomSheet
      closeLabel={t("investment.form.close")}
      footerStart={
        <Button.Ghost
          label={t("investment.monthIncome.openInvestments")}
          onPress={vm.onOpenInvestments}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      testID={ids.modal}
      title={t("investment.monthIncome.title", { month: vm.monthName })}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
