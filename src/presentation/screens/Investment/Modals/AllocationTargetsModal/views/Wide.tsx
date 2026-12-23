import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  BottomSheet,
  Button,
  Card,
  ErrorState,
  FormColumns,
  HighlightRow,
  StackedBar,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { investmentClassPalette } from "@presentation/theme/constants/investmentClassPalette";
import { formatBp } from "@screens/Investment/Allocation/models/allocationModel";
import allocationTestIds from "@screens/Investment/Allocation/testIds";

import { AllocationTargetsModalVM } from "../hooks";

// The "Edit targets" modal: the classes on the left, the preview and the sum on the right (one column on the phone).
function Wide({ vm }: AdaptiveViewProps<AllocationTargetsModalVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { isDark } = useTheme();
  const { spacing } = useKitTheme();
  const palette = investmentClassPalette[isDark ? "dark" : "light"];
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    row: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    rowInput: { width: 130 },
    rowLabel: { flex: 1, flexBasis: 120, gap: spacing.xxs },
  });
  const ok = vm.sumBp === 10000;
  const sumPercent = vm.sumBp / 100;
  const sumCaption = sumCaptionOf();

  function sumCaptionOf() {
    if (ok) {
      return t("investment.allocation.targets.sumOk");
    }
    if (vm.missingBp > 0) {
      return t("investment.allocation.targets.missing", {
        missing: vm.missingBp / 100,
        sum: sumPercent,
      });
    }

    return t("investment.allocation.targets.over", {
      over: Math.abs(vm.missingBp) / 100,
      sum: sumPercent,
    });
  }

  function renderBody() {
    if (vm.isNotFound) {
      return (
        <ErrorState
          message={t("investment.allocation.error")}
          onRetry={vm.onClose}
          retryLabel={t("investment.form.close")}
        />
      );
    }
    if (vm.isLoading) {
      return <Skeleton.ListItem />;
    }

    return (
      <FormColumns
        left={
          <View style={styles.body}>
            <Card variant="raised">
              <View style={styles.body}>
                <TextField
                  error={
                    vm.portfolioInvalid
                      ? t("investment.allocation.limitInvalid")
                      : undefined
                  }
                  helper={`% · ${t("investment.allocation.limitEmpty")}`}
                  keyboardType="decimal-pad"
                  label={t("investment.allocation.maxAssetPortfolio")}
                  onChangeText={vm.onPortfolioChange}
                  testID={allocationTestIds.maxPortfolioInput}
                  value={vm.portfolioText}
                />
                <Text.Caption
                  tone="secondary"
                  value={t("investment.allocation.limitsHelp")}
                />
              </View>
            </Card>
            {vm.rows.map((row) => {
              const label = t(`investment.classGroup.${row.assetClass}`);

              return (
                <Card key={row.assetClass}>
                  <View style={styles.row}>
                    <View style={styles.rowLabel}>
                      <Text.BodyStrong value={label} />
                      <Text.Caption
                        tone="secondary"
                        value={t("investment.allocation.targets.today", {
                          value:
                            row.currentBp === null
                              ? t("investment.allocation.targets.todayNone")
                              : formatBp(row.currentBp, localeTag),
                        })}
                      />
                    </View>
                    <View style={styles.rowInput}>
                      <TextField
                        error={
                          row.invalid
                            ? t("investment.form.operation.unitPriceInvalid")
                            : undefined
                        }
                        keyboardType="decimal-pad"
                        label={t("investment.allocation.targets.input", {
                          class: label,
                        })}
                        onChangeText={(value) =>
                          vm.onChange(row.assetClass, value)
                        }
                        testID={allocationTestIds.targetsInput(row.assetClass)}
                        value={row.text}
                      />
                    </View>
                    <View style={styles.rowInput}>
                      <TextField
                        error={
                          row.maxInvalid
                            ? t("investment.allocation.limitInvalid")
                            : undefined
                        }
                        keyboardType="decimal-pad"
                        label={t("investment.allocation.maxAssetInClass")}
                        onChangeText={(value) =>
                          vm.onMaxChange(row.assetClass, value)
                        }
                        placeholder="—"
                        testID={allocationTestIds.maxInClassInput(
                          row.assetClass,
                        )}
                        value={row.maxText}
                      />
                    </View>
                  </View>
                </Card>
              );
            })}
            <Text.Caption
              tone="secondary"
              value={t("investment.allocation.targets.blank")}
            />
          </View>
        }
        right={
          <View style={styles.body}>
            <Text.BodyStrong
              tone="secondary"
              value={t("investment.allocation.targets.preview")}
            />
            <StackedBar
              accessibilityLabel={t("investment.allocation.targets.preview")}
              segments={vm.preview.map((slice) => ({
                id: slice.assetClass,
                share: slice.share,
                tint: palette[slice.assetClass],
              }))}
            />
            <HighlightRow
              caption={sumCaption}
              testID={allocationTestIds.targetsSum}
              title={t("investment.allocation.targets.sum")}
              tone={ok ? "income" : "expense"}
              value={`${sumPercent}%`}
            />
            <Text.Caption
              tone="secondary"
              value={t("investment.allocation.targets.notice")}
            />
            {vm.failure ? (
              <Text.Body
                tone="expense"
                value={t(vm.failure.key, vm.failure.params)}
              />
            ) : null}
          </View>
        }
        testID="investment.allocation.targets-modal"
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("investment.form.close")}
      footer={
        <Button.Primary
          disabled={!vm.canSave}
          fullWidth
          label={t("investment.allocation.targets.save")}
          loading={vm.isSaving}
          onPress={vm.onSave}
          size="lg"
          testID={allocationTestIds.targetsSave}
        />
      }
      onClose={vm.onClose}
      presentation="inline"
      size="form"
      title={t("investment.allocation.targets.title")}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
