import { StyleSheet, View } from "react-native";

import IconTile from "@components/IconTile";
import { roomTintFor } from "@components/utils/roomTint";
import { useKitTheme } from "@components/utils/useKitTheme";
import { NO_ROOM_COLOR } from "@domain/services/routine/roomTint";

export interface RoomTileProps {
  /** The room color; `null` is the neutral "no room" */
  color: null | string;
  /** The glyph of the 40 px tile; the smaller tiles draw a dot */
  icon?: string;
  /** `40` (radius 12, glyph 20: a maintenance row), `36` (radius 10, dot 12: a room row), `32` (radius 10, dot 12: a Today group) */
  size?: 32 | 36 | 40;
  testID?: string;
}

const RADIUS = { 32: 10, 36: 10, 40: 12 };
const DOT = 12;
const GLYPH = 20;

// Spec 185 (artboards "Web · Manutenção", "Web · Cômodos", "Web · Hoje por cômodo"): the tinted tile of a room.
function RoomTile(props: RoomTileProps) {
  const { isDark } = useKitTheme();
  const size = props.size ?? 40;
  const base = props.color ?? NO_ROOM_COLOR;
  const tint = roomTintFor(base, isDark);
  const styles = StyleSheet.create({
    dot: {
      backgroundColor: base,
      borderRadius: DOT / 2,
      height: DOT,
      width: DOT,
    },
    root: {
      alignItems: "center",
      backgroundColor: tint,
      borderRadius: RADIUS[size],
      height: size,
      justifyContent: "center",
      width: size,
    },
  });

  if (size === 40 && props.icon) {
    return (
      <IconTile
        color={base}
        cornerRadius={RADIUS[40]}
        diameter={40}
        glyphSize={GLYPH}
        name={props.icon}
        testID={props.testID}
        tint={tint}
      />
    );
  }

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.dot} />
    </View>
  );
}

export default RoomTile;
