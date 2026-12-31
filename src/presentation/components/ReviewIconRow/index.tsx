import { StyleSheet, View } from "react-native";

import IconTile from "@components/IconTile";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ReviewIconRowProps {
  changeLabel: string;
  color: string;
  icon: string;
  iconLabel: string;
  onPress: () => void;
  open?: boolean;
  testID: string;
  tint: string;
}

// Spec 184 (artboard "Web · Nova rotina: revisar"): the icon row of the review: h44, radius 12, a 1 px line, padding 0 12, gap 10,
// a 28x28 tile of radius 8, the icon name 14/700 and "Change" on the right.
const ROW = { height: 44, padding: 12, radius: 12, tile: 28, tileRadius: 8 };

function ReviewIconRow(props: ReviewIconRowProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    grow: { flex: 1 },
    root: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: ROW.radius,
      borderWidth: 1,
      flexDirection: "row",
      gap: 10,
      height: ROW.height,
      paddingHorizontal: ROW.padding,
    },
  });

  return (
    <Touchable
      accessibilityRole="button"
      expanded={props.open}
      focusRadius={ROW.radius}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <IconTile
        color={props.color}
        cornerRadius={ROW.tileRadius}
        diameter={ROW.tile}
        glyphSize={16}
        name={props.icon}
        tint={props.tint}
      />
      <View style={styles.grow}>
        <Text.Body
          numberOfLines={1}
          size={14}
          value={props.iconLabel}
          weight="700"
        />
      </View>
      <Text.Caption
        size={14}
        testID={`${props.testID}-change`}
        tone="accent"
        value={props.changeLabel}
        weight="700"
      />
    </Touchable>
  );
}

export default ReviewIconRow;
