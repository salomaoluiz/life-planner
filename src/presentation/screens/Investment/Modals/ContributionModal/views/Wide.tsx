import { StyleSheet, View } from "react-native";

import {
  AdaptiveViewProps,
  Badge,
  BottomSheet,
  Button,
  Card,
  ColorDot,
  ErrorState,
  FormColumns,
  SegmentedControl,
  StatusBanner,
  Text,
  TextField,
} from "@components";
import Skeleton from "@components/Skeleton";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { investmentClassPalette } from "@presentation/theme/constants/investmentClassPalette";
import {
  formatBp,
  formatPp,
} from "@screens/Investment/Allocation/models/allocationModel";
import allocationTestIds from "@screens/Investment/Allocation/testIds";
import { formatMoney } from "@screens/Investment/models/format";

import { ContributionModalVM } from "../hooks";

// "Where to invest": inputs on the left (stacked above on the phone), the recommended blocks and the table of how the
// portfolio looks afterwards on the right.
function Wide({ vm }: AdaptiveViewProps<ContributionModalVM>) {
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { isDark } = useTheme();
  const { spacing } = useKitTheme();
  const palette = investmentClassPalette[isDark ? "dark" : "light"];
  const styles = StyleSheet.create({
    actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    block: { flexDirection: "row", gap: spacing.md },
    blockBody: { flex: 1, gap: spacing.xxs },
    body: { gap: spacing.md },
    headline: {
      alignItems: "baseline",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
    tableCell: { flex: 1 },
    tableRow: {
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
      paddingVertical: spacing.xs,
    },
  });

  function reasonOf(block: ContributionModalVM["blocks"][number]) {
    const gap = Math.max(
      0,
      (block.reason.classTargetBp - block.reason.classCurrentBp) / 100,
    ).toFixed(1);
    const label = t(`investment.classGroup.${block.assetClass}`);

    return block.kind === "ASSET"
      ? t("investment.allocation.simulator.reasonAsset", {
          class: label,
          gap,
          ticker: block.ticker ?? block.name ?? "",
        })
      : t("investment.allocation.simulator.reasonClass", { class: label, gap });
  }

  function detailOf(block: ContributionModalVM["blocks"][number]) {
    if (!block.unitPrice) {
      return null;
    }

    const price = `${block.unitPrice.currency === "USD" ? "US$" : "R$"} ${block.unitPrice.value}`;
    const base = t("investment.allocation.simulator.unitPrice", {
      price,
      score: block.score ?? 5,
    });

    return block.amountUsd && block.fxRate
      ? `${base} · ${t("investment.allocation.simulator.forecast", {
          rate: `R$ ${block.fxRate}`,
          usd: `US$ ${block.amountUsd}`,
        })}`
      : base;
  }

  function renderBlocks() {
    if (vm.isUnavailable) {
      return (
        <Text.Body
          tone="expense"
          value={t("investment.allocation.simulator.unavailable")}
        />
      );
    }
    if (!vm.hasAmount) {
      return null;
    }
    if (vm.blocks.length === 0) {
      return (
        <Text.Body
          testID={allocationTestIds.noBlocks}
          tone="secondary"
          value={t("investment.allocation.simulator.noBlocks")}
        />
      );
    }

    return vm.blocks.map((block, index) => (
      <Card
        key={`${block.assetClass}-${block.assetId ?? index}`}
        testID={allocationTestIds.block(index)}
      >
        <View style={styles.block}>
          <ColorDot color={palette[block.assetClass]} size={12} />
          <View style={styles.blockBody}>
            <View style={styles.headline}>
              <Text.Title
                tabular
                value={formatMoney(block.amountCents, "BRL", localeTag)}
              />
              <Text.BodyStrong
                value={
                  block.kind === "ASSET"
                    ? `${block.ticker ?? block.name ?? ""}`
                    : t("investment.allocation.simulator.classBlock", {
                        class: t(`investment.classGroup.${block.assetClass}`),
                      })
                }
              />
              <Badge label={t(`investment.classGroup.${block.assetClass}`)} />
            </View>
            {detailOf(block) ? (
              <Text.Caption
                tone="secondary"
                value={detailOf(block) as string}
              />
            ) : null}
            <Text.Caption value={reasonOf(block)} />
            <View style={styles.actions}>
              {block.kind === "ASSET" ? (
                <Button.Secondary
                  label={t("investment.allocation.simulator.record")}
                  onPress={() => vm.onRecord(block)}
                  testID={allocationTestIds.blockRecord(index)}
                />
              ) : (
                <>
                  <Button.Secondary
                    label={t("investment.allocation.simulator.newTitle")}
                    onPress={() => vm.onNewTitle(block.assetClass)}
                    testID={allocationTestIds.blockNewTitle(index)}
                  />
                  <Button.Ghost
                    label={t("investment.allocation.simulator.existing")}
                    onPress={vm.onExisting}
                    testID={allocationTestIds.blockExisting(index)}
                  />
                </>
              )}
            </View>
          </View>
        </View>
      </Card>
    ));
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
            <TextField
              error={
                vm.amountError
                  ? t("investment.allocation.simulator.amountInvalid")
                  : undefined
              }
              keyboardType="decimal-pad"
              label={t("investment.allocation.simulator.amount")}
              onChangeText={vm.onAmountChange}
              testID={allocationTestIds.simulatorAmount}
              value={vm.amountText}
            />
            <Text.Caption
              tone="secondary"
              value={t("investment.allocation.simulator.maxAssets")}
            />
            <SegmentedControl
              accessibilityLabel={t(
                "investment.allocation.simulator.maxAssets",
              )}
              onChange={(value) => vm.onMaxChange(Number(value))}
              options={vm.maxChoices.map((count) => ({
                label: String(count),
                value: String(count),
              }))}
              testID="investment.allocation.simulator-max"
              value={String(vm.max)}
            />
            <TextField
              error={
                vm.minBlockError
                  ? t("investment.allocation.simulator.amountInvalid")
                  : undefined
              }
              keyboardType="decimal-pad"
              label={t("investment.allocation.simulator.minBlock")}
              onChangeText={vm.onMinBlockChange}
              testID={allocationTestIds.simulatorMinBlock}
              value={vm.minBlockText}
            />
            <Text.Caption
              tone="secondary"
              value={t("investment.allocation.simulator.rememberedFor")}
            />
            <Text.Caption
              tone="secondary"
              value={t("investment.allocation.simulator.onlyBuy")}
            />
          </View>
        }
        right={
          <View style={styles.body}>
            {vm.stale ? (
              <StatusBanner message={t("investment.allocation.stale")} />
            ) : null}
            {vm.notices.map((notice) => (
              <StatusBanner
                key={
                  notice.code +
                  ("assetClass" in notice ? notice.assetClass : "")
                }
                message={
                  notice.code === "CLASS_WITHOUT_ELIGIBLE_ASSET"
                    ? t("investment.allocation.notice.classWithoutAsset", {
                        class: t(`investment.classGroup.${notice.assetClass}`),
                      })
                    : t("investment.allocation.notice.noEligible")
                }
              />
            ))}
            <Text.BodyStrong
              tone="secondary"
              value={t("investment.allocation.simulator.recommendation")}
            />
            {renderBlocks()}
            {vm.after.length > 0 ? (
              <>
                <Text.BodyStrong
                  tone="secondary"
                  value={t("investment.allocation.simulator.after")}
                />
                <View style={styles.tableRow}>
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.allocation.simulator.table.class")}
                  />
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.allocation.simulator.table.target")}
                  />
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.allocation.simulator.table.today")}
                  />
                  <Text.Caption
                    tone="secondary"
                    value={t("investment.allocation.simulator.table.after")}
                  />
                </View>
                {vm.after.map((row) => (
                  <View
                    key={row.assetClass}
                    style={styles.tableRow}
                    testID={allocationTestIds.afterRow(row.assetClass)}
                  >
                    <View style={styles.tableCell}>
                      <Text.Body
                        value={t(`investment.classGroup.${row.assetClass}`)}
                      />
                    </View>
                    <Text.Caption
                      tabular
                      tone="secondary"
                      value={formatBp(row.targetBp, localeTag)}
                    />
                    <Text.Caption
                      tabular
                      value={formatBp(row.currentBp, localeTag)}
                    />
                    <Text.BodyStrong
                      tabular
                      tone={
                        Math.abs(row.afterBp - row.targetBp) <
                        Math.abs(row.currentBp - row.targetBp)
                          ? "income"
                          : undefined
                      }
                      value={`${formatBp(row.afterBp, localeTag)} (${formatPp(row.afterBp - row.currentBp, localeTag)})`}
                    />
                  </View>
                ))}
              </>
            ) : null}
          </View>
        }
        testID="investment.allocation.contribution-modal"
      />
    );
  }

  return (
    <BottomSheet
      closeLabel={t("investment.form.close")}
      onClose={vm.onClose}
      presentation="inline"
      size="fluid"
      title={t("investment.allocation.simulator.title")}
      visible
    >
      {renderBody()}
    </BottomSheet>
  );
}

export default Wide;
