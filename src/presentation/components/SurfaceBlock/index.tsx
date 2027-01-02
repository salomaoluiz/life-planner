import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";

export interface SurfaceBlockProps {
  accessibilityLabel?: string;
  children: React.ReactNode;
  /** Spec 190: stretches the block to the height of its row (the left column of the comments dialog) */
  fill?: boolean;
  /** The space between the children in px (the design asks for 8 to 16 depending on the block) */
  gap?: number;
  testID?: string;
  /** `web`: radius 18, padding 18x20; `phone`: radius 18, padding 14x16; `phoneTight`: radius 18, padding 14x12 (the phone calendar).
   * Spec 183 (the summary): `summaryPhone` radius 16, padding 14; `card` radius 18, padding 16x18 with a 1 px line (the web
   * person card); `cardPhone` radius 16, padding 14 (the phone person card); `dashed` radius 14, padding 12x16 with a 1 px
   * dashed line (the "No fixed owner" line); `dashedPhone` radius 14, padding 12x14; `bar` radius 18, padding 12x16 (the
   * period bar), `barPhone` radius 16, padding 10. Spec 187: `aside` is the aside column of the link modal (the grey aside fill, radius
   * 16, padding 20, no line) `list` the card of the linked expenses (white, 1 px line, radius 18, no padding, rows clipped) and `listPhone` the same with radius 16. Fix 16: `dialogAside` is the summary column of a fixed dialog (the grey aside fill, square, padding 22, a 1 px line on the left only). Spec 190: `dialogAsideStart` is the same column on the left of the dialog (padding 24x28, the line on the right) */
  variant?:
    | "aside"
    | "bar"
    | "barPhone"
    | "card"
    | "cardPhone"
    | "dashed"
    | "dashedPhone"
    | "dialogAside"
    | "dialogAsideStart"
    | "list"
    | "listPhone"
    | "phone"
    | "phoneTight"
    | "summaryPhone"
    | "web";
}

const PADDING = {
  aside: { horizontal: 20, vertical: 20 },
  bar: { horizontal: 16, vertical: 12 },
  barPhone: { horizontal: 10, vertical: 10 },
  card: { horizontal: 18, vertical: 16 },
  cardPhone: { horizontal: 14, vertical: 14 },
  dashed: { horizontal: 16, vertical: 12 },
  dashedPhone: { horizontal: 14, vertical: 12 },
  dialogAside: { horizontal: 22, vertical: 22 },
  dialogAsideStart: { horizontal: 28, vertical: 24 },
  list: { horizontal: 0, vertical: 0 },
  listPhone: { horizontal: 0, vertical: 0 },
  phone: { horizontal: 16, vertical: 14 },
  phoneTight: { horizontal: 12, vertical: 14 },
  summaryPhone: { horizontal: 14, vertical: 14 },
  web: { horizontal: 20, vertical: 18 },
};
const RADIUS = {
  aside: 16,
  bar: 18,
  barPhone: 16,
  card: 18,
  cardPhone: 16,
  dashed: 14,
  dashedPhone: 14,
  dialogAside: 0,
  dialogAsideStart: 0,
  list: 18,
  listPhone: 16,
  phone: 18,
  phoneTight: 18,
  summaryPhone: 16,
  web: 18,
};

/** Spec 182 (artboards "Histórico da tarefa"): a white block with no line on the page background, the card of the
 * calendar, the day detail and "Who did it". */
function SurfaceBlock(props: SurfaceBlockProps) {
  const { colors, isDark } = useKitTheme();
  const variant = props.variant ?? "web";
  const padding = PADDING[variant];
  const lined =
    variant === "card" || variant === "list" || variant === "listPhone";
  const dashed = variant === "dashed" || variant === "dashedPhone";
  const styles = StyleSheet.create({
    root: {
      backgroundColor:
        variant === "aside" ||
        variant === "dialogAside" ||
        variant === "dialogAsideStart"
          ? expensePalette(isDark).asideBackground
          : colors.surface,
      ...(variant === "list" || variant === "listPhone"
        ? { overflow: "hidden" as const }
        : {}),
      ...(lined || dashed
        ? {
            borderColor: colors.border,
            borderStyle: dashed ? ("dashed" as const) : ("solid" as const),
            borderWidth: 1,
          }
        : {}),
      ...(variant === "dialogAside"
        ? { borderLeftColor: colors.border, borderLeftWidth: 1 }
        : {}),
      ...(variant === "dialogAsideStart"
        ? { borderRightColor: colors.border, borderRightWidth: 1 }
        : {}),
      ...(props.fill ? { flex: 1 } : {}),
      borderRadius: RADIUS[variant],
      gap: props.gap,
      paddingHorizontal: padding.horizontal,
      paddingVertical: padding.vertical,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      nativeID={props.accessibilityLabel ? props.testID : undefined}
      style={styles.root}
      testID={props.testID}
    >
      {props.children}
    </View>
  );
}

export default SurfaceBlock;
