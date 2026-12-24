import { StyleSheet, View, ViewStyle } from "react-native";

import { parseColor } from "@components/IconTile/contrast";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

export interface CardProps {
  /** Accent border, for a card that asks for attention without being an alert (spec 131) */
  accent?: boolean;
  accessibilityLabel?: string;
  /** Spec 178: the border width in px when a design asks for one (2 on today's card of the phone week) */
  borderWidth?: number;
  children: React.ReactNode;
  /** Spec 176: the corner radius in px when a design asks for one the scale lacks (18 on the web Split cards, 16 on the
   * phone); the default is the large token (20) */
  cornerRadius?: number;
  /** Legacy, kept until spec 014: compose with Section/ListItem instead */
  customStyles?: ViewStyle;
  /** Stretches the card to its parent's height (equal-height columns) */
  fill?: boolean;
  onPress?: () => void;
  /** `none` hands the padding to the children, so a Touchable inside reaches the card edge (spec 130) */
  padding?: "lg" | "md" | "none" | "sm";
  /** Spec 176: the pressed-on state of a row that picks one of a list (with `tone="accent"` it is painted) */
  selected?: boolean;
  /** Spec 178: a soft accent border (the detail bar and today's card of the week) instead of the line */
  softAccent?: boolean;
  testID?: string;
  /** Status tint (spec 170): the soft fill and border of a complete (`income`) or incomplete (`warning`) block */
  tone?: "accent" | "income" | "warning";
  /** `raised`: a lighter surface with no border, for a block nested in a card (spec 130) */
  variant?: "dashed" | "default" | "raised";
}

const SOFT_ACCENT_OPACITY = 0.3;

function borderColorOf(
  props: CardProps,
  colors: { accent: string; border: string },
) {
  if (props.variant === "raised") {
    return "transparent";
  }

  const accent = parseColor(colors.accent);

  if (props.softAccent && accent) {
    return toRgba(accent, SOFT_ACCENT_OPACITY);
  }

  return props.accent ? colors.accent : colors.border;
}

function Card(props: CardProps) {
  const { colors, radius, spacing } = useKitTheme();
  const tints = {
    accent: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.focusRing,
    },
    income: { backgroundColor: colors.incomeSoft, borderColor: colors.income },
    warning: {
      backgroundColor: colors.warningSoft,
      borderColor: colors.warning,
    },
  };
  const tint = props.tone ? tints[props.tone] : null;
  const styles = StyleSheet.create({
    root: {
      backgroundColor:
        props.variant === "raised" ? colors.surfaceRaised : colors.surface,
      borderColor: borderColorOf(props, colors),
      borderRadius: props.cornerRadius ?? radius.lg,
      borderStyle: props.variant === "dashed" ? "dashed" : "solid",
      borderWidth: props.borderWidth ?? 1,
      ...(props.fill ? { flex: 1 } : {}),
      padding: props.padding === "none" ? 0 : spacing[props.padding ?? "md"],
      ...tint,
    },
  });

  if (props.onPress) {
    return (
      <Touchable
        accessibilityLabel={props.accessibilityLabel}
        accessibilityRole="button"
        focusRadius={props.cornerRadius ?? radius.lg}
        onPress={props.onPress}
        selected={props.selected}
        style={[styles.root, props.customStyles]}
        testID={props.testID}
      >
        {props.children}
      </Touchable>
    );
  }

  return (
    <View style={[styles.root, props.customStyles]} testID={props.testID}>
      {props.children}
    </View>
  );
}

export default Card;
