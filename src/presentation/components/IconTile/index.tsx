import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import { getToneColors, Tone } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

import { ensureContrast, parseColor } from "./contrast";

export interface IconTileProps {
  color?: string;
  /** Spec 179: the exact corner radius in px of a design that asks for one (12 on the overdue rows, 10 on the phone) */
  cornerRadius?: number;
  /** Spec 166: a dashed ring in the tone color on a transparent tile: a value that is not recorded yet */
  dashed?: boolean;
  /** Spec 179: the exact side in px (36 on the phone missed rows); wins over `size` */
  diameter?: number;
  /** Spec 179: the glyph size in px (20 on the routine tile, 18 and 16 on the missed one) */
  glyphSize?: number;
  label?: string;
  /** Spec 179: a missed occurrence: dashed 1.5 px line, page fill and a cross in the secondary color */
  missed?: boolean;
  name?: string;
  /** xl (56) and xxl (72) are the list and detail tiles of a routine (spec 173) */
  size?: "lg" | "md" | "sm" | "xl" | "xxl";
  testID?: string;
  /** Spec 184: the exact background of a design that asks for one (the tile tints of the ready-made routine templates);
   * wins over the 16% tint of `color` */
  tint?: string;
  tone?: Tone;
}

const TILE = { lg: 48, md: 40, sm: 28, xl: 56, xxl: 72 };
// Icon glyph per tile size (the small tile keeps the small glyph, the big ones a larger one).
const GLYPH = {
  lg: "iconMd",
  md: "iconMd",
  sm: "iconSm",
  xl: "iconLg",
  xxl: "iconLg",
} as const;
const CATEGORY_TINT = 0.16;
// Spec 179: the dashed line of a missed tile is the secondary text color at half strength.
const MISSED_BORDER_OPACITY = 0.5;
const MISSED_BORDER_WIDTH = 1.5;
const MISSED_GLYPH = 18;

function IconTile(props: IconTileProps) {
  const { colors, radius, sizes } = useKitTheme();
  const tone = getToneColors(colors)[props.tone ?? "neutral"];
  const rgb = props.color ? parseColor(props.color) : undefined;
  const iconColor =
    rgb && props.color
      ? ensureContrast(props.color, colors.surface, colors.textPrimary)
      : tone.foreground;
  // Tint with the icon color that is actually shown, not the stored one: a stored black
  // would otherwise paint a near-black tile on the dark surface.
  const shownRgb = rgb ? parseColor(iconColor) : undefined;
  const background = shownRgb
    ? toRgba(shownRgb, CATEGORY_TINT)
    : tone.background;
  const size = props.diameter ?? TILE[props.size ?? "md"];
  const secondary = parseColor(colors.textSecondary);
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: backgroundOf(),
      borderRadius: props.dashed
        ? size / 2
        : (props.cornerRadius ?? tileRadius(radius, props.size)),
      ...(props.missed
        ? {
            borderColor: secondary
              ? toRgba(secondary, MISSED_BORDER_OPACITY)
              : colors.border,
            borderStyle: "dashed" as const,
            borderWidth: MISSED_BORDER_WIDTH,
          }
        : {}),
      ...(props.dashed
        ? {
            borderColor: tone.foreground,
            borderStyle: "dashed" as const,
            borderWidth: 2,
          }
        : {}),
      height: size,
      justifyContent: "center",
      width: size,
    },
  });
  const testID = props.testID;
  let content = null;

  function backgroundOf(): string {
    if (props.missed) {
      return colors.background;
    }

    if (props.tint && !props.dashed) {
      return props.tint;
    }

    return props.dashed ? "transparent" : background;
  }

  if (props.label) {
    content = (
      <Text.BodyStrong
        color={iconColor}
        testID={testID && `${testID}-label`}
        value={Array.from(props.label)[0]}
      />
    );
  } else if (props.missed) {
    content = (
      <Icon
        color={colors.textSecondary}
        name="close-thick"
        size={props.glyphSize ?? MISSED_GLYPH}
        testID={testID && `${testID}-icon`}
      />
    );
  } else if (props.name) {
    content = (
      <Icon
        color={iconColor}
        name={props.name}
        size={props.glyphSize ?? sizes[GLYPH[props.size ?? "md"]]}
        testID={testID && `${testID}-icon`}
      />
    );
  }

  return (
    <View style={styles.root} testID={testID}>
      {content}
    </View>
  );
}

function tileRadius(
  radius: { lg: number; md: number; sm: number },
  size: IconTileProps["size"],
) {
  if (size === "xxl") {
    return radius.lg;
  }

  return size === "xl" ? radius.md : radius.sm;
}

export default IconTile;
