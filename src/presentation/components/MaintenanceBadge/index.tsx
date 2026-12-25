import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { roomPalette } from "@presentation/constants/roomAppearance";

export interface MaintenanceBadgeProps {
  label: string;
  /** `default` (24 px, radius 12, padding 9, 12/800: a Today row on the web) or `compact` (22 px, radius 11, padding 8, 11/800: the phone row) */
  size?: "compact" | "default";
  testID?: string;
}

const SIZES = {
  compact: { font: 11, height: 22, padding: 8, radius: 11 },
  default: { font: 12, height: 24, padding: 9, radius: 12 },
};

// Spec 185 (artboard "Web · Hoje por cômodo"): the "Maintenance" badge of a task row: amber text on the amber tint. The word is
// the signal, the color only supports it.
function MaintenanceBadge(props: MaintenanceBadgeProps) {
  const { isDark } = useKitTheme();
  const palette = roomPalette(isDark);
  const size = SIZES[props.size ?? "default"];
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: palette.maintenanceBadgeBackground,
      borderRadius: size.radius,
      height: size.height,
      justifyContent: "center",
      paddingHorizontal: size.padding,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <Text.Caption
        color={palette.maintenanceBadgeText}
        numberOfLines={1}
        size={size.font}
        value={props.label}
        weight="800"
      />
    </View>
  );
}

export default MaintenanceBadge;
