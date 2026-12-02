import { StyleSheet, View } from "react-native";

import { Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";

import { MonthIncomeRow } from "../models/MonthIncomeUIModel";
import IncomeRow, { IncomeRowTone } from "./IncomeRow";

interface Props {
  onConfirm: (id: string) => void;
  onRowPress: (assetId: string, id: string) => void;
  rows: MonthIncomeRow[];
  testID: string;
  title: string;
  tone: IncomeRowTone;
}

// A titled group of the month's incomes with its count ("Late · 1"); hidden when it has no row (FR 11).
function IncomeGroup({
  onConfirm,
  onRowPress,
  rows,
  testID,
  title,
  tone,
}: Props) {
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({ group: { gap: spacing.xs } });

  if (rows.length === 0) {
    return null;
  }

  return (
    <View style={styles.group} testID={testID}>
      <Text.Overline
        tone={tone === "late" ? "warning" : undefined}
        value={`${title} · ${rows.length}`}
      />
      {rows.map((row) => (
        <IncomeRow
          key={row.id}
          onConfirm={onConfirm}
          onPress={onRowPress}
          row={row}
          tone={tone}
        />
      ))}
    </View>
  );
}

export default IncomeGroup;
