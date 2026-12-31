import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface NumberTileProps {
  /** The line under the value (12/600, 11/600 when `compact`) */
  caption?: string;
  /** The phone tile: radius 14, padding 12x14, gap 2, label 12/700, value 28/800, caption 11/600 (alias of
   * `density="compact"`) */
  compact?: boolean;
  /** `regular` is the web tile, `compact` the phone tile of the history, `tight` the 2 x 2 tile of the summary phone
   * (radius 12, padding 10x12, gap 0, label 12/700, value 26/800, caption 11/600). @default "regular" */
  density?: "compact" | "regular" | "tight";
  /** An icon before the title (the flame of the streak) */
  icon?: string;
  /** A tile of label/value rows (the counts) instead of a value and a caption */
  rows?: NumberTileRow[];
  testID?: string;
  title: string;
  /** `warning`, `income` and `expense` are the soft tints (streak, completion, missed), `muted` the page fill (web
   * record and counts), `surface` the white tile of the phone */
  tone: "expense" | "income" | "muted" | "surface" | "warning";
  value?: string;
}

export interface NumberTileRow {
  label: string;
  /** The value takes the danger colour (the missed count) */
  tone?: "expense" | "primary";
  value: string;
}

const WEB = {
  caption: 12,
  gap: 4,
  padding: { horizontal: 16, vertical: 14 },
  radius: 14,
  title: 13,
  value: 32,
};
const PHONE = {
  caption: 11,
  gap: 2,
  padding: { horizontal: 14, vertical: 12 },
  radius: 14,
  title: 12,
  value: 28,
};
const TIGHT = {
  caption: 11,
  gap: 0,
  padding: { horizontal: 12, vertical: 10 },
  radius: 12,
  title: 12,
  value: 26,
};
const ROWS_WEB = { gap: 8, size: 14 };
const ROWS_PHONE = { gap: 4, size: 13 };

/** Spec 182 (artboards "Histórico da tarefa", web and phone): one number of the history block. Streak and completion are
 * tinted, record and counts are plain; the value goes on the id so a `text:` assertion matches it. */
function NumberTile(props: NumberTileProps) {
  const { colors } = useKitTheme();
  const density = props.density ?? (props.compact ? "compact" : "regular");
  const exact = { compact: PHONE, regular: WEB, tight: TIGHT }[density];
  const small = density !== "regular";
  const palette = {
    expense: { background: colors.expenseSoft, ink: colors.expense },
    income: { background: colors.incomeSoft, ink: colors.income },
    muted: { background: colors.background, ink: colors.textPrimary },
    surface: { background: colors.surface, ink: colors.textPrimary },
    warning: { background: colors.warningSoft, ink: colors.warning },
  }[props.tone];
  const rows = small ? ROWS_PHONE : ROWS_WEB;
  const styles = StyleSheet.create({
    root: {
      backgroundColor: palette.background,
      borderRadius: exact.radius,
      gap: props.rows ? rows.gap : exact.gap,
      paddingHorizontal: exact.padding.horizontal,
      paddingVertical: exact.padding.vertical,
    },
    row: { flexDirection: "row", justifyContent: "space-between" },
    title: { alignItems: "center", flexDirection: "row", gap: 6 },
  });

  return (
    <View style={styles.root} testID={props.testID && `${props.testID}-tile`}>
      <View style={styles.title}>
        {props.icon ? (
          <Icon color={palette.ink} name={props.icon} size={small ? 14 : 16} />
        ) : null}
        <Text.Caption
          color={palette.ink}
          size={exact.title}
          testID={props.testID && `${props.testID}-title`}
          value={props.title}
          weight="700"
        />
      </View>
      {props.rows
        ? props.rows.map((row) => (
            <View key={row.label} style={styles.row}>
              <Text.Body size={rows.size} value={row.label} weight="700" />
              <Text.Body
                color={row.tone === "expense" ? colors.expense : undefined}
                size={rows.size}
                testID={props.testID && `${props.testID}-${row.label}`}
                value={row.value}
                weight="800"
              />
            </View>
          ))
        : null}
      {props.value === undefined ? null : (
        <Text.Display
          size={exact.value}
          testID={props.testID}
          value={props.value}
          weight="800"
        />
      )}
      {props.caption ? (
        <Text.Caption
          color={colors.textSecondary}
          size={exact.caption}
          testID={props.testID && `${props.testID}-caption`}
          value={props.caption}
          weight="600"
        />
      ) : null}
    </View>
  );
}

export default NumberTile;
