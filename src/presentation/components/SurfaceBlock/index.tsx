import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface SurfaceBlockProps {
  accessibilityLabel?: string;
  children: React.ReactNode;
  /** The space between the children in px (the design asks for 8 to 16 depending on the block) */
  gap?: number;
  testID?: string;
  /** `web`: radius 18, padding 18x20; `phone`: radius 18, padding 14x16; `phoneTight`: radius 18, padding 14x12 (the phone calendar) */
  variant?: "phone" | "phoneTight" | "web";
}

const PADDING = {
  phone: { horizontal: 16, vertical: 14 },
  phoneTight: { horizontal: 12, vertical: 14 },
  web: { horizontal: 20, vertical: 18 },
};
const RADIUS = 18;

/** Spec 182 (artboards "Histórico da tarefa"): a white block with no line on the page background, the card of the
 * calendar, the day detail and "Who did it". */
function SurfaceBlock(props: SurfaceBlockProps) {
  const { colors } = useKitTheme();
  const padding = PADDING[props.variant ?? "web"];
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.surface,
      borderRadius: RADIUS,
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
