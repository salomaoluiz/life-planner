import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";

export interface ExpenseTileProps {
  label: string;
  /** `row` is the phone stock line (label and value side by side, no sub); only with `variant="stock"` */
  layout?: "row" | "tile";
  /** `default` is the web tile (radius 16, padding 16x18, 24 px value), `compact` the phone one (radius 14, padding 12, 18 px value) */
  size?: "compact" | "default";
  sub?: string;
  testID?: string;
  value: string;
  /** `planned` greys the value (the planned until the end of the month tile); `stock` is the violet tile outside the finance total */
  variant?: "default" | "planned" | "stock";
}

const SIZES = {
  compact: { gap: 2, label: 11, padH: 12, padV: 12, radius: 14, value: 18 },
  default: { gap: 4, label: 12, padH: 18, padV: 16, radius: 16, value: 24 },
};

// Spec 187 (artboards "Web · Rotina Gastos", "Celular · Gastos"): a white tile with a 1 px line, a 12/800 muted label, an
// 18-24/800 value and a 12/600 muted sub; the stock tile has the violet pair. The value carries `<id>.value` so a flow reads
// the number; the wrapper has no label of its own (the texts stay readable).
function ExpenseTile(props: ExpenseTileProps) {
  const { colors, isDark } = useKitTheme();
  const palette = expensePalette(isDark);
  const stock = props.variant === "stock";
  const row = stock && props.layout === "row";
  const size = SIZES[props.size ?? "default"];
  const labelColor = stock ? palette.stockText : colors.textSecondary;
  let valueColor = colors.textPrimary;

  if (stock) {
    valueColor = palette.stockText;
  } else if (props.variant === "planned") {
    valueColor = palette.plannedValue;
  }

  const styles = StyleSheet.create({
    root: {
      backgroundColor: stock ? palette.stockBackground : colors.surface,
      borderColor: stock ? palette.stockBorder : colors.border,
      borderRadius: size.radius,
      borderWidth: 1,
      gap: size.gap,
      paddingHorizontal: row ? 12 : size.padH,
      paddingVertical: row ? 10 : size.padV,
      ...(row
        ? {
            alignItems: "center" as const,
            flexDirection: "row" as const,
            justifyContent: "space-between" as const,
          }
        : {}),
    },
  });

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      <Text.Caption
        color={labelColor}
        size={row ? 12 : size.label}
        value={props.label}
        weight="800"
      />
      <Text.Body
        color={valueColor}
        size={row ? 14 : size.value}
        testID={props.testID && `${props.testID}.value`}
        value={props.value}
        weight="800"
      />
      {props.sub && !row ? (
        <Text.Caption
          color={stock ? palette.stockSub : colors.textSecondary}
          size={size.label}
          testID={props.testID && `${props.testID}.sub`}
          value={props.sub}
          weight="600"
        />
      ) : null}
    </View>
  );
}

export default ExpenseTile;
