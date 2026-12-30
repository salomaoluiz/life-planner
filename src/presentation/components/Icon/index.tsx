import { StyleSheet } from "react-native";
import { Icon as PaperIcon } from "react-native-paper";

import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface IconButtonProps {
  accessibilityLabel: string;
  /** Legacy, kept until spec 014: defaults to textPrimary */
  color?: string;
  /** Spec 176: the corner radius in px of a square button (12 on the week arrows of Split); round by default */
  cornerRadius?: number;
  /** Press duration (ms) of `onLongPress` */
  delayLongPress?: number;
  /** Spec 179: the exact side in px of a square button (40 on the phone missed rows); the touch target otherwise */
  diameter?: number;
  disabled?: boolean;
  name: string;
  /** Web: right click (spec 117) */
  onContextMenu?: () => void;
  onLongPress?: () => void;
  onPress: () => void;
  /** Spec 180: a toggle button that is on (the muted bell): exposed to screen readers as selected */
  selected?: boolean;
  /** Legacy, kept until spec 014: defaults to iconMd */
  size?: number;
  testID?: string;
  /** `outlined` (spec 176): the surface with a line, no fill; `soft` (spec 177): the page background, no line (the
   * close button of the request dialogs); `surface` (spec 179): the surface fill with no line (the phone header buttons) */
  variant?: "outlined" | "plain" | "raised" | "soft" | "surface";
}

export interface IconProps {
  color?: string;
  name: string;
  size: number;
  testID?: string;
}

function Icon({ color, name, size, testID }: IconProps) {
  return <PaperIcon color={color} size={size} source={name} testID={testID} />;
}

function IconButton(props: IconButtonProps) {
  const { colors, radius, sizes } = useKitTheme();
  const styles = StyleSheet.create({
    base: {
      alignItems: "center",
      borderRadius: props.cornerRadius ?? radius.full,
      height: props.diameter ?? sizes.touchTarget,
      justifyContent: "center",
      width: props.diameter ?? sizes.touchTarget,
    },
    outlined: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
    },
    raised: {
      backgroundColor: colors.surfaceRaised,
      borderColor: colors.border,
      borderWidth: 1,
    },
    soft: { backgroundColor: colors.background },
    surface: { backgroundColor: colors.surface },
  });

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      delayLongPress={props.delayLongPress}
      disabled={props.disabled}
      focusRadius={props.cornerRadius ?? radius.full}
      onContextMenu={props.onContextMenu}
      onLongPress={props.onLongPress}
      onPress={props.onPress}
      selected={props.selected}
      style={[
        styles.base,
        props.variant === "plain"
          ? undefined
          : styles[props.variant ?? "raised"],
      ]}
      testID={props.testID}
    >
      <Icon
        color={props.color ?? colors.textPrimary}
        name={props.name}
        size={props.size ?? sizes.iconMd}
      />
    </Touchable>
  );
}

export default Icon;
export { IconButton };
