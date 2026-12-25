import { Children, ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface RoomGroupCardProps {
  /** The rows (plain lines: the circle, the text and the badges); each one is separated by a 1 px line */
  children: ReactNode;
  /** The "1 of 3" counter, 12/700 */
  count: string;
  countTestID?: string;
  testID?: string;
  /** The `RoomTile` 32 of the group */
  tile: ReactNode;
  title: string;
}

const ROW_MIN_HEIGHT = 52;

// Spec 185 (artboard "Web · Hoje por cômodo"): the card of one room in "Today by room": radius 18, line, padding 16x18, gap 6; the
// header holds the 32 px tile, the 16/800 name and the 12/700 count; the rows are at least 52 px high with a 1 px line above.
function RoomGroupCard(props: RoomGroupCardProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    head: {
      alignItems: "center",
      flexDirection: "row",
      gap: 10,
      paddingBottom: 6,
    },
    root: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 18,
      borderWidth: 1,
      gap: 6,
      paddingHorizontal: 18,
      paddingVertical: 16,
    },
    row: {
      borderTopColor: colors.surfaceRaised,
      borderTopWidth: 1,
      justifyContent: "center",
      minHeight: ROW_MIN_HEIGHT,
    },
    title: { flex: 1, minWidth: 0 },
  });

  return (
    <View
      accessibilityLabel={props.title}
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      <View accessibilityRole="header" style={styles.head}>
        {props.tile}
        <View style={styles.title}>
          <Text.Heading
            numberOfLines={1}
            size={16}
            value={props.title}
            weight="800"
          />
        </View>
        <Text.Caption
          color={colors.textSecondary}
          size={12}
          testID={props.countTestID}
          value={props.count}
          weight="700"
        />
      </View>
      {Children.toArray(props.children).map((child, index) => (
        <View
          key={index}
          style={styles.row}
          testID={props.testID && `${props.testID}-row-${index}`}
        >
          {child}
        </View>
      ))}
    </View>
  );
}

export default RoomGroupCard;
