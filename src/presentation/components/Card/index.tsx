import { StyleSheet, View, ViewStyle } from "react-native";

import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface CardProps {
  accessibilityLabel?: string;
  children: React.ReactNode;
  /** Legacy, kept until spec 014: compose with Section/ListItem instead */
  customStyles?: ViewStyle;
  /** Stretches the card to its parent's height (equal-height columns) */
  fill?: boolean;
  onPress?: () => void;
  /** `none` hands the padding to the children, so a Touchable inside reaches the card edge (spec 130) */
  padding?: "lg" | "md" | "none" | "sm";
  testID?: string;
  /** `raised`: a lighter surface with no border, for a block nested in a card (spec 130) */
  variant?: "dashed" | "default" | "raised";
}

function Card(props: CardProps) {
  const { colors, radius, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor:
        props.variant === "raised" ? colors.surfaceRaised : colors.surface,
      borderColor: props.variant === "raised" ? "transparent" : colors.border,
      borderRadius: radius.lg,
      borderStyle: props.variant === "dashed" ? "dashed" : "solid",
      borderWidth: 1,
      ...(props.fill ? { flex: 1 } : {}),
      padding: props.padding === "none" ? 0 : spacing[props.padding ?? "md"],
    },
  });

  if (props.onPress) {
    return (
      <Touchable
        accessibilityLabel={props.accessibilityLabel}
        accessibilityRole="button"
        focusRadius={radius.lg}
        onPress={props.onPress}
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
