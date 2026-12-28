import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface StickyActionBarProps {
  children: React.ReactNode;
  testID?: string;
}

/** Height the content below a bar leaves free so the last row is not covered (12 + 48 + 24 + the line) */
export const STICKY_ACTION_BAR_HEIGHT = 85;

// Spec 187 (artboard "Celular · Gastos"): the bar pinned to the bottom of the phone screen with the primary action: padding 12x16
// (24 below), a 1 px line above it and the page surface behind it.
function StickyActionBar(props: StickyActionBarProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.surface,
      borderTopColor: colors.border,
      borderTopWidth: 1,
      bottom: 0,
      left: 0,
      paddingBottom: 24,
      paddingHorizontal: 16,
      paddingTop: 12,
      position: "absolute",
      right: 0,
    },
  });

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      {props.children}
    </View>
  );
}

export default StickyActionBar;
