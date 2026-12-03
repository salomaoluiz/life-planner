import { View } from "react-native";

import { Button, Card, TargetBar, Text } from "@components";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import { useTheme } from "@presentation/theme";
import { investmentClassPalette } from "@presentation/theme/constants/investmentClassPalette";
import { formatMoney } from "@screens/Investment/models/format";

import { OwnerAllocationVM } from "../hooks";
import { formatBp, formatPp } from "../models/allocationModel";
import useStyles from "../styles";
import allocationTestIds from "../testIds";

// Spec 139 section 8: target vs current per class; classes without a target are listed as outside the calculation.
function TargetsCard(props: { vm: OwnerAllocationVM }) {
  const { vm } = props;
  const { styles } = useStyles();
  const { t } = useTranslation();
  const localeTag = useLocaleTag();
  const { isDark } = useTheme();
  const palette = investmentClassPalette[isDark ? "dark" : "light"];
  const rows = vm.classRows.filter(
    (row) => row.targetBp !== null || row.valueCents > 0,
  );

  function gapText(row: (typeof rows)[number]) {
    if (row.status === "NO_TARGET") {
      return null;
    }
    if (row.status === "BELOW" || (row.gapCents ?? 0) > 0) {
      return {
        expense: true,
        text: t("investment.allocation.toTarget", {
          value: formatMoney(row.gapCents ?? 0, "BRL", localeTag),
        }),
      };
    }

    return {
      expense: false,
      text: t("investment.allocation.above", {
        pp: formatPp(
          (row.currentBp ?? 0) - (row.targetBp ?? 0),
          localeTag,
        ).replace("+", ""),
      }),
    };
  }

  return (
    <Card>
      <View style={styles.row}>
        <View style={styles.cell}>
          <Text.Heading value={t("investment.allocation.targets.title")} />
          <Text.Caption
            tone="secondary"
            value={t("investment.allocation.targets.tolerance")}
          />
        </View>
        <Button.Secondary
          label={t("investment.allocation.targets.edit")}
          onPress={vm.onEditTargets}
          testID={allocationTestIds.editTargets}
        />
      </View>
      {rows.map((row) => {
        const gap = gapText(row);
        const color = palette[row.assetClass];
        const label = t(`investment.classGroup.${row.assetClass}`);

        if (row.status === "NO_TARGET") {
          return (
            <View
              key={row.assetClass}
              style={styles.outside}
              testID={allocationTestIds.classRow(row.assetClass)}
            >
              <Text.Caption
                tone="secondary"
                value={t("investment.allocation.outside", { class: label })}
              />
              <Text.BodyStrong
                value={formatMoney(row.valueCents, "BRL", localeTag)}
              />
            </View>
          );
        }

        return (
          <View
            key={row.assetClass}
            style={styles.classLine}
            testID={allocationTestIds.classRow(row.assetClass)}
          >
            <View style={styles.classMain}>
              <Text.BodyStrong value={label} />
              <Text.Caption
                tone="secondary"
                value={formatMoney(row.valueCents, "BRL", localeTag)}
              />
              <TargetBar
                accessibilityLabel={label}
                color={color}
                target={row.mark}
                testID={`${allocationTestIds.classRow(row.assetClass)}-bar`}
                value={row.bar}
              />
            </View>
            <View style={styles.classNumbers}>
              <Text.BodyStrong
                tabular
                value={formatBp(row.currentBp ?? 0, localeTag)}
              />
              <Text.Caption
                tabular
                tone="secondary"
                value={formatBp(row.targetBp ?? 0, localeTag)}
              />
              {gap ? (
                <Text.Caption
                  tone={gap.expense ? "expense" : "secondary"}
                  value={gap.text}
                />
              ) : null}
            </View>
          </View>
        );
      })}
    </Card>
  );
}

export default TargetsCard;
