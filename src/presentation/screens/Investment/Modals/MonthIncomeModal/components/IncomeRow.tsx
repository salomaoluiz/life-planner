import { StyleSheet, View } from "react-native";

import { AmountText, Badge, Button, IconTile, ListItem } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import investmentTestIds from "@screens/Investment/testIds";

import { MonthIncomeRow } from "../models/MonthIncomeUIModel";

export type IncomeRowTone = "late" | "received" | "toReceive";

interface Props {
  onConfirm: (id: string) => void;
  onPress: (assetId: string, id: string) => void;
  row: MonthIncomeRow;
  tone: IncomeRowTone;
}

// One income of the month (spec 134 FR 12): the asset, type and date, the net amount and, while planned, Confirm.
function IncomeRow({ onConfirm, onPress, row, tone }: Props) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    badge: { alignItems: "flex-start" },
    trailing: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  });

  return (
    <ListItem
      highlight={tone === "late"}
      inset
      leading={
        <IconTile
          name="cash-multiple"
          tone={tone === "late" ? "warning" : "income"}
        />
      }
      meta={
        row.recurring ? (
          <View style={styles.badge}>
            <Badge
              label={t("investment.monthIncome.recurring")}
              tone="accent"
            />
          </View>
        ) : undefined
      }
      onPress={() => onPress(row.assetId, row.id)}
      subtitle={`${t(row.typeKey)} · ${row.dateLabel}`}
      title={row.label}
      trailing={
        <View style={styles.trailing}>
          <AmountText
            currency={row.currency}
            size="body"
            tone={tone === "received" ? "income" : "primary"}
            type={tone === "received" ? "INCOME" : undefined}
            value={row.netAmount}
          />
          {row.canConfirm ? (
            <Button.Primary
              label={t("investment.monthIncome.confirm")}
              onPress={() => onConfirm(row.id)}
              testID={investmentTestIds.monthIncome.confirm(row.id)}
            />
          ) : null}
        </View>
      }
    />
  );
}

export default IncomeRow;
