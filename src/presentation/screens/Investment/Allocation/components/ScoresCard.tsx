import { View } from "react-native";

import { Card, ChipGroup, NumberStepper, Text } from "@components";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { formatMoney } from "@screens/Investment/models/format";

import { OwnerAllocationVM } from "../hooks";
import { formatBp } from "../models/allocationModel";
import useStyles from "../styles";
import allocationTestIds from "../testIds";

// Spec 139 FR 6-8: the ideal weight of each asset inside its class and the score steppers (saved 600 ms after the
// last tap). No score shows "–" and counts as 5.
function ScoresCard(props: { vm: OwnerAllocationVM }) {
  const { vm } = props;
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();

  return (
    <Card>
      <Text.Heading value={t("investment.allocation.scores.title")} />
      <Text.Caption
        tone="secondary"
        value={t("investment.allocation.scores.help")}
      />
      <ChipGroup
        layout="scroll"
        mode="single"
        onChange={(value) =>
          vm.onClassSelect(value as NonNullable<typeof vm.selectedClass>)
        }
        options={vm.classesWithAssets.map((assetClass) => ({
          label: t(`investment.classGroup.${assetClass}`),
          testID: allocationTestIds.classChip(assetClass),
          value: assetClass,
        }))}
        value={vm.selectedClass ?? ""}
      />
      {vm.assets.map((asset) => (
        <View key={asset.assetId} style={styles.row}>
          <View style={styles.cell}>
            <Text.BodyStrong value={asset.ticker ?? asset.name} />
            <Text.Caption
              tone="secondary"
              value={`${formatMoney(asset.valueCents, "BRL", localeTag)} · ${t("investment.allocation.current")} ${formatBp(asset.currentInClassBp, localeTag)} · ${t("investment.allocation.ideal")} ${formatBp(asset.idealInClassBp, localeTag)}`}
            />
            {asset.score === null ? (
              <Text.Caption
                tone="secondary"
                value={t("investment.allocation.scores.none")}
              />
            ) : null}
            {asset.score === 0 ? (
              <Text.Caption
                testID={allocationTestIds.assetNoInvest(asset.assetId)}
                tone="expense"
                value={t("investment.allocation.scores.noInvest")}
              />
            ) : null}
          </View>
          <NumberStepper
            accessibilityLabel={t("investment.allocation.scores.label")}
            decreaseLabel={t("investment.allocation.scores.decrease", {
              ticker: asset.ticker ?? asset.name,
            })}
            decreaseTestID={allocationTestIds.assetScoreDecrease(asset.assetId)}
            disabled={vm.readOnlyScope.readOnly}
            increaseLabel={t("investment.allocation.scores.increase", {
              ticker: asset.ticker ?? asset.name,
            })}
            increaseTestID={allocationTestIds.assetScoreIncrease(asset.assetId)}
            max={100}
            min={0}
            onChange={(value) => vm.onScoreChange(asset.assetId, value)}
            onCommit={(value) => vm.onScoreCommit(asset.assetId, value)}
            value={asset.score ?? 50}
          />
        </View>
      ))}
      <Text.Caption
        tone="secondary"
        value={t("investment.allocation.scores.zeroNote")}
      />
    </Card>
  );
}

export default ScoresCard;
