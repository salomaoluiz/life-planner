import { StyleSheet } from "react-native";

import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface LinkBandProps {
  accessibilityLabel: string;
  children: React.ReactNode;
  onPress: () => void;
  testID?: string;
}

/** Spec 172: the pressable footer band of a card (muted surface, a line on top, edge to edge) that opens more detail. */
function LinkBand(props: LinkBandProps) {
  const { colors, radius, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.surfaceRaised,
      borderBottomLeftRadius: radius.lg - 1,
      borderBottomRightRadius: radius.lg - 1,
      borderTopColor: colors.border,
      borderTopWidth: 1,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
  });

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      {props.children}
    </Touchable>
  );
}

export default LinkBand;
