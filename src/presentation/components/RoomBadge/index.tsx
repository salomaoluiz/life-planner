import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { roomTintFor } from "@components/utils/roomTint";
import { useKitTheme } from "@components/utils/useKitTheme";
import { NO_ROOM_COLOR } from "@domain/services/routine/roomTint";

export interface RoomBadgeProps {
  /** The room color of the dot and the base of the tint; `null` is the neutral "no room" */
  color: null | string;
  label: string;
  /** `tag` (22 px, radius 11, padding 8, dot 8, gap 6, 12/800: rows and the Maintenance screen), `tagCompact` (20 px, radius 10,
   * padding 7, dot 7, 11/800: the Week chips and the phone lists) */
  size?: "tag" | "tagCompact";
  testID?: string;
}

const SIZES = {
  tag: { dot: 8, font: 12, height: 22, padding: 8, radius: 11 },
  tagCompact: { dot: 7, font: 11, height: 20, padding: 7, radius: 10 },
};

// Spec 185 (artboard "Web · Manutenção"): "<dot> Kitchen" on the tint of the room. The room name is the text, so the color
// is never the only signal.
function RoomBadge(props: RoomBadgeProps) {
  const { colors, isDark } = useKitTheme();
  const size = SIZES[props.size ?? "tag"];
  const base = props.color ?? NO_ROOM_COLOR;
  const styles = StyleSheet.create({
    dot: {
      backgroundColor: base,
      borderRadius: size.dot / 2,
      height: size.dot,
      width: size.dot,
    },
    root: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: roomTintFor(base, isDark),
      borderRadius: size.radius,
      flexDirection: "row",
      gap: 6,
      height: size.height,
      paddingHorizontal: size.padding,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.dot} />
      <Text.Caption
        color={colors.textPrimary}
        numberOfLines={1}
        size={size.font}
        testID={props.testID && `${props.testID}-label`}
        value={props.label}
        weight="800"
      />
    </View>
  );
}

export default RoomBadge;
