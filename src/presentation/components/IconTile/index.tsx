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
  size?: "lg" | "md" | "sm";
  testID?: string;
  tone?: Tone;
}

const TILE = { lg: 48, md: 40, sm: 28 };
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
      borderRadius: props.dashed ? size / 2 : radius.sm,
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
        size={props.size === "sm" ? sizes.iconSm : sizes.iconMd}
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

export default IconTile;
