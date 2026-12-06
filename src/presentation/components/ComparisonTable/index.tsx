import { ScrollView, StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ComparisonCell {
  /** What a screen reader says: the value and "lowest" / "highest", so the tint is never the only signal (spec 148) */
  accessibilityLabel?: string;
  /** The lowest or the highest value of its row */
  mark?: "highest" | "lowest";
  /** A second small line under the value ("R$ 1.236,00/day") */
  subtext?: string;
  testID?: string;
  text: string;
}

export interface ComparisonColumn {
  id: string;
  /** Under the title, in the tone of `subtitleTone` ("Done", "partial") */
  subtitle?: string;
  subtitleTone?: "expense" | "income" | "secondary";
  title: string;
}

export interface ComparisonRow {
  cells: ComparisonCell[];
  id: string;
  label: string;
  /** A category row: the label is quieter */
  muted?: boolean;
  /** A thicker line above the row (where the metrics end and the categories begin) */
  separated?: boolean;
}

export interface ComparisonTableProps {
  accessibilityLabel: string;
  columns: ComparisonColumn[];
  /** The header of the first column */
  labelHeader: string;
  rows: ComparisonRow[];
  testID?: string;
}

const LABEL_WIDTH = 150;
const COLUMN_WIDTH = 132;

// Spec 148: the trips side by side, one column each. A wide table scrolls sideways inside its box.
function ComparisonTable(props: ComparisonTableProps) {
  const { colors, radius, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    cell: {
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: spacing.xs,
      paddingVertical: spacing.xs,
      width: COLUMN_WIDTH,
    },
    cellText: { alignItems: "flex-end" },
    head: { borderBottomColor: colors.border, borderBottomWidth: 1 },
    label: {
      justifyContent: "center",
      minHeight: 44,
      paddingHorizontal: spacing.xs,
      width: LABEL_WIDTH,
    },
    row: {
      alignItems: "stretch",
      borderTopColor: colors.border,
      flexDirection: "row",
    },
    table: { alignSelf: "flex-start" },
  });
  const tints = { highest: colors.warningSoft, lowest: colors.accentSoft };

  return (
    <ScrollView
      accessibilityLabel={props.accessibilityLabel}
      horizontal
      showsHorizontalScrollIndicator={false}
      testID={props.testID}
    >
      <View style={styles.table}>
        <View style={[styles.row, styles.head]}>
          <View style={styles.label}>
            <Text.Overline value={props.labelHeader} />
          </View>
          {props.columns.map((column) => (
            <View key={column.id} style={[styles.cell, styles.cellText]}>
              <Text.BodyStrong numberOfLines={2} value={column.title} />
              {column.subtitle ? (
                <Text.Caption
                  tone={column.subtitleTone ?? "secondary"}
                  value={column.subtitle}
                />
              ) : null}
            </View>
          ))}
        </View>
        {props.rows.map((row) => (
          <View
            key={row.id}
            style={[
              styles.row,
              {
                borderTopWidth: row.separated ? 2 : 1,
              },
            ]}
          >
            <View style={styles.label}>
              <Text.BodyStrong
                tone={row.muted ? "secondary" : undefined}
                value={row.label}
              />
            </View>
            {row.cells.map((cell, index) => (
              <View
                accessibilityLabel={cell.accessibilityLabel}
                accessible={!!cell.accessibilityLabel}
                key={props.columns[index]?.id ?? index}
                style={[
                  styles.cell,
                  styles.cellText,
                  cell.mark
                    ? {
                        backgroundColor: tints[cell.mark],
                        borderRadius: radius.sm,
                      }
                    : null,
                ]}
                testID={cell.testID}
              >
                <Text.BodyStrong value={cell.text} />
                {cell.subtext ? (
                  <Text.Caption tone="secondary" value={cell.subtext} />
                ) : null}
              </View>
            ))}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export default ComparisonTable;
