import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import { getToneColors, Tone } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

import { ensureContrast, parseColor } from "./contrast";

export interface IconTileProps {
  color?: string;
  /** Spec 166: a dashed ring in the tone color on a transparent tile: a value that is not recorded yet */
  dashed?: boolean;
  label?: string;
  name?: string;
  /** xl (56) and xxl (72) are the list and detail tiles of a routine (spec 173) */
  size?: "lg" | "md" | "sm" | "xl" | "xxl";
  testID?: string;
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
  const size = TILE[props.size ?? "md"];
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: props.dashed ? "transparent" : background,
      borderRadius: props.dashed ? size / 2 : tileRadius(radius, props.size),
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

  if (props.label) {
    content = (
      <Text.BodyStrong
        color={iconColor}
        testID={testID && `${testID}-label`}
        value={Array.from(props.label)[0]}
      />
    );
  } else if (props.name) {
    content = (
      <Icon
        color={iconColor}
        name={props.name}
        size={sizes[GLYPH[props.size ?? "md"]]}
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
