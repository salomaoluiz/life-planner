import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface WeekGridCell {
  content: ReactNode;
  testID?: string;
}

export interface WeekGridColumn {
  /** The viewer's today: the header is filled with the accent and the cells are tinted */
  highlight?: boolean;
  id: string;
  label: string;
  /** "2/4 done" */
  sub: string;
  testID?: string;
}

export interface WeekGridProps {
  columns: WeekGridColumn[];
  header: { first: string; last: string };
  rows: WeekGridRow[];
  testID?: string;
}

export interface WeekGridRow {
  /** The "This week" goals above the cells (margins 146 / 78) */
  band?: ReactNode;
  cells: WeekGridCell[];
  /** The week total of the row */
  end: ReactNode;
  /** The person */
  first: ReactNode;
  id: string;
  testID?: string;
}

const BAND_END = 78;
const BAND_START = 146;
const CARD_PADDING = 8;
const CARD_RADIUS = 18;
const CELL_MIN_HEIGHT = 44;
const CELL_PADDING = 4;
const CELL_RADIUS = 12;
const FIRST_WIDTH = 140;
const GAP = 6;
const HEAD_PADDING_HORIZONTAL = 10;
const HEAD_PADDING_VERTICAL = 8;
const LAST_WIDTH = 72;
const ROW_PADDING_HORIZONTAL = 6;
const ROW_PADDING_VERTICAL = 8;

// Spec 178 FR 14: the person x day grid. A header with the day columns (label, total, the viewer's today filled), a
// fixed first column, an end column, rows with an optional band above their cells. Web and tablet only; table semantics
// sit on inner views so the ids stay on plain wrappers.
function WeekGrid(props: WeekGridProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    band: { marginLeft: BAND_START, marginRight: BAND_END },
    card: {
      backgroundColor: colors.surface,
      borderRadius: CARD_RADIUS,
      padding: CARD_PADDING,
    },
    cell: {
      borderRadius: CELL_RADIUS,
      flex: 1,
      gap: GAP,
      minHeight: CELL_MIN_HEIGHT,
      minWidth: 0,
      padding: CELL_PADDING,
    },
    cellToday: { backgroundColor: colors.accentSoft },
    columns: { alignItems: "flex-start", flexDirection: "row", gap: GAP },
    end: { width: LAST_WIDTH },
    first: { width: FIRST_WIDTH },
    head: {
      alignItems: "flex-end",
      flexDirection: "row",
      gap: GAP,
      padding: ROW_PADDING_HORIZONTAL,
    },
    headCell: {
      backgroundColor: colors.background,
      borderRadius: CELL_RADIUS,
      flex: 1,
      gap: 2,
      minWidth: 0,
      paddingHorizontal: HEAD_PADDING_HORIZONTAL,
      paddingVertical: HEAD_PADDING_VERTICAL,
    },
    headToday: { backgroundColor: colors.accent },
    row: {
      borderColor: colors.border,
      borderTopWidth: 1,
      gap: GAP,
      paddingHorizontal: ROW_PADDING_HORIZONTAL,
      paddingVertical: ROW_PADDING_VERTICAL,
    },
  });

  return (
    <View testID={props.testID}>
      <View role="table" style={styles.card}>
        <View role="row" style={styles.head}>
          <View role="columnheader" style={styles.first}>
            <Text.Caption
              color={colors.textSecondary}
              size={12}
              value={props.header.first}
              weight="800"
            />
          </View>
          {props.columns.map((column) => (
            <View
              key={column.id}
              role="columnheader"
              style={[styles.headCell, column.highlight && styles.headToday]}
              testID={column.testID}
            >
              <Text.Caption
                color={column.highlight ? colors.onAccent : colors.textPrimary}
                size={13}
                value={column.label}
                weight="800"
              />
              <Text.Caption
                color={
                  column.highlight ? colors.accentSoft : colors.textSecondary
                }
                size={12}
                value={column.sub}
                weight="700"
              />
            </View>
          ))}
          <View role="columnheader" style={styles.end}>
            <Text.Caption
              align="right"
              color={colors.textSecondary}
              size={12}
              value={props.header.last}
              weight="800"
            />
          </View>
        </View>
        {props.rows.map((row) => (
          <View key={row.id} testID={row.testID}>
            <View role="row" style={styles.row}>
              {row.band ? <View style={styles.band}>{row.band}</View> : null}
              <View style={styles.columns}>
                <View role="rowheader" style={styles.first}>
                  {row.first}
                </View>
                {row.cells.map((cell, index) => (
                  <View
                    key={props.columns[index]?.id ?? index}
                    role="cell"
                    style={[
                      styles.cell,
                      props.columns[index]?.highlight && styles.cellToday,
                    ]}
                    testID={cell.testID}
                  >
                    {cell.content}
                  </View>
                ))}
                <View role="cell" style={styles.end}>
                  {row.end}
                </View>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export default WeekGrid;
