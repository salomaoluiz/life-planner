import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { getToneColors, Tone } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface StackedColumn {
  key: string;
  /** Bottom to top */
  segments: StackedColumnSegment[];
}

export interface StackedColumnSegment {
  tone: Tone;
  value: number;
}

export interface StackedColumnsProps {
  accessibilityLabel: string;
  /** Labels under the columns (a few: first, middle, last month) */
  axis?: string[];
  columns: StackedColumn[];
  height?: number;
  testID?: string;
}

const DEFAULT_HEIGHT = 120;

/** Spec 172: one stacked column per period (the next 12 months), all on the same scale from zero; plain views. */
function StackedColumns(props: StackedColumnsProps) {
  const { colors, radius, spacing } = useKitTheme();
  const tones = getToneColors(colors);
  const max = Math.max(
    0,
    ...props.columns.map((column) =>
      column.segments.reduce((sum, segment) => sum + segment.value, 0),
    ),
  );
  const styles = StyleSheet.create({
    axis: { flexDirection: "row", justifyContent: "space-between" },
    column: { flex: 1, justifyContent: "flex-end" },
    columns: {
      alignItems: "flex-end",
      flexDirection: "row",
      gap: spacing.xxs,
      height: props.height ?? DEFAULT_HEIGHT,
    },
    root: { gap: spacing.xs },
    top: {
      borderTopLeftRadius: radius.sm / 5,
      borderTopRightRadius: radius.sm / 5,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="image"
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.columns}>
        {props.columns.map((column) => (
          <View
            key={column.key}
            style={styles.column}
            testID={props.testID && `${props.testID}-${column.key}`}
          >
            {[...column.segments].reverse().map((segment, index, all) =>
              segment.value > 0 && max > 0 ? (
                <View
                  key={`${segment.tone}-${index}`}
                  style={[
                    index === all.findIndex((s) => s.value > 0) && styles.top,
                    {
                      backgroundColor: tones[segment.tone].foreground,
                      height: `${(segment.value / max) * 100}%`,
                    },
                  ]}
                />
              ) : null,
            )}
          </View>
        ))}
      </View>
      {props.axis && props.axis.length > 0 ? (
        <View style={styles.axis}>
          {props.axis.map((label, index) => (
            <Text.Caption
              key={`${label}-${index}`}
              tone="secondary"
              value={label}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default StackedColumns;
