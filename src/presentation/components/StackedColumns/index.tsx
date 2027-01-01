import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { getToneColors, Tone } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface StackedColumn {
  /** The column is drawn at 35% opacity (a period that did not happen yet) */
  dimmed?: boolean;
  key: string;
  /** The label under the column (spec 183); when any column has one it replaces `axis` */
  label?: string;
  /** A 4 px grey bar instead of the segments (a bucket with no numbers) */
  placeholder?: boolean;
  /** Bottom to top */
  segments: StackedColumnSegment[];
  /** The text above the bar, 11/800 ("6 · 1") */
  topLabel?: string;
}

export interface StackedColumnSegment {
  /** The segment fill is the tone background with a 1.5 px dashed border in the tone colour (never colour alone), no
   * bottom border; top radius 6 */
  dashed?: boolean;
  /** Radius of the top corners when this is the topmost drawn segment (overrides the default) */
  radius?: number;
  tone: Tone;
  value: number;
}

export interface StackedColumnsProps {
  accessibilityLabel: string;
  /** Labels under the columns (a few: first, middle, last month) */
  axis?: string[];
  columns: StackedColumn[];
  /** Gap between the columns. @default spacing.xxs */
  gap?: number;
  height?: number;
  /** Max width of a bar in px; the bar is centred in its column. @default none */
  maxBarWidth?: number;
  /** The pixel height of the tallest bar when it is lower than `height` (the room above is for the top labels).
   * @default the column height */
  scaleHeight?: number;
  testID?: string;
}

const DEFAULT_HEIGHT = 120;
const DASH_WIDTH = 1.5;
const DASH_RADIUS = 6;
const PLACEHOLDER_HEIGHT = 4;
const DIMMED_OPACITY = 0.35;
const LABELS_PADDING = 4;

/** Spec 172: one stacked column per period (the next 12 months), all on the same scale from zero; plain views.
 * Spec 183 adds, all optional, the labels above and under the bars, dashed and dimmed columns, a placeholder bar and
 * the exact pixel scale of the summary chart. */
function StackedColumns(props: StackedColumnsProps) {
  const { colors, radius, spacing } = useKitTheme();
  const tones = getToneColors(colors);
  const max = Math.max(
    0,
    ...props.columns.map((column) =>
      column.segments.reduce((sum, segment) => sum + segment.value, 0),
    ),
  );
  const gap = props.gap ?? spacing.xxs;
  const withLabels = props.columns.some((column) => column.label);
  const centred = props.maxBarWidth !== undefined || withLabels;
  const styles = StyleSheet.create({
    axis: { flexDirection: "row", justifyContent: "space-between" },
    column: {
      flex: 1,
      justifyContent: "flex-end",
      ...(centred ? { alignItems: "center", gap: spacing.xxs } : {}),
    },
    // Fix 16: no cross-axis `flex-end`: each column stretches to the chart height so the `%` segment heights resolve
    columns: {
      flexDirection: "row",
      gap,
      height: props.height ?? DEFAULT_HEIGHT,
      ...(withLabels
        ? {
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
            paddingHorizontal: LABELS_PADDING,
          }
        : {}),
    },
    dashed: {
      borderBottomWidth: 0,
      borderStyle: "dashed",
      borderWidth: DASH_WIDTH,
    },
    dimmed: { opacity: DIMMED_OPACITY },
    labelCell: { flex: 1 },
    labels: {
      flexDirection: "row",
      gap,
      paddingHorizontal: LABELS_PADDING,
    },
    placeholder: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: PLACEHOLDER_HEIGHT / 2,
      height: PLACEHOLDER_HEIGHT,
      width: "100%",
    },
    root: { gap: spacing.xs },
    stack: {
      justifyContent: "flex-end",
      width: "100%",
      ...(props.maxBarWidth ? { maxWidth: props.maxBarWidth } : {}),
    },
    top: {
      borderTopLeftRadius: radius.sm / 5,
      borderTopRightRadius: radius.sm / 5,
    },
  });
  const unit = props.scaleHeight;

  function segmentsOf(column: StackedColumn, topIndex: number) {
    return [...column.segments].reverse().map((segment, index) => {
      if (!(segment.value > 0 && max > 0)) return null;
      const share = segment.value / max;
      const edge = segment.radius ?? (segment.dashed ? DASH_RADIUS : null);
      return (
        <View
          key={`${segment.tone}-${index}`}
          style={[
            index === topIndex &&
              (edge === null
                ? styles.top
                : { borderTopLeftRadius: edge, borderTopRightRadius: edge }),
            segment.dashed && [
              styles.dashed,
              { borderColor: tones[segment.tone].foreground },
            ],
            {
              backgroundColor: segment.dashed
                ? tones[segment.tone].background
                : tones[segment.tone].foreground,
              height: unit ? share * unit : `${share * 100}%`,
            },
          ]}
          testID={
            props.testID && `${props.testID}-${column.key}-${segment.tone}`
          }
        />
      );
    });
  }

  function renderBar(column: StackedColumn, topIndex: number) {
    if (column.placeholder) {
      return (
        <View
          style={styles.placeholder}
          testID={props.testID && `${props.testID}-${column.key}-placeholder`}
        />
      );
    }

    return centred ? (
      <View style={styles.stack}>{segmentsOf(column, topIndex)}</View>
    ) : (
      segmentsOf(column, topIndex)
    );
  }

  function renderFoot() {
    if (withLabels) {
      return (
        <View style={styles.labels}>
          {props.columns.map((column) => (
            <View key={column.key} style={styles.labelCell}>
              <Text.Caption
                align="center"
                size={12}
                testID={props.testID && `${props.testID}-${column.key}-label`}
                tone="secondary"
                value={column.label ?? ""}
                weight="700"
              />
            </View>
          ))}
        </View>
      );
    }

    if (!props.axis || props.axis.length === 0) {
      return null;
    }

    return (
      <View style={styles.axis}>
        {props.axis.map((label, index) => (
          <Text.Caption
            key={`${label}-${index}`}
            tone="secondary"
            value={label}
          />
        ))}
      </View>
    );
  }

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="image"
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.columns}>
        {props.columns.map((column) => {
          const topIndex = [...column.segments]
            .reverse()
            .findIndex((s) => s.value > 0);
          return (
            <View
              key={column.key}
              style={[styles.column, column.dimmed && styles.dimmed]}
              testID={props.testID && `${props.testID}-${column.key}`}
            >
              {column.topLabel ? (
                <Text.Caption
                  size={11}
                  testID={props.testID && `${props.testID}-${column.key}-top`}
                  tone="secondary"
                  value={column.topLabel}
                  weight="800"
                />
              ) : null}
              {renderBar(column, topIndex)}
            </View>
          );
        })}
      </View>
      {renderFoot()}
    </View>
  );
}

export default StackedColumns;
