import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";

export interface StockRoutineRowProps {
  /** The color of the routine (the 10 px dot) */
  dotColor: string;
  /** "Give food · Mel's care" */
  label: string;
  onPress?: () => void;
  testID?: string;
  /** "200 g · every day" */
  trailing: string;
}

const DOT = 10;

// Spec 186 (artboard "Web · Estoque"): a row of "Used in routines": a quiet tile (radius 12, padding 10x12, gap 12) with the
// routine dot, a 14/800 name and a 13/700 trailing text. It opens the task when it has `onPress`.
function StockRoutineRow(props: StockRoutineRowProps) {
  const { colors, isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const styles = StyleSheet.create({
    dot: {
      backgroundColor: props.dotColor,
      borderRadius: DOT / 2,
      height: DOT,
      width: DOT,
    },
    root: {
      alignItems: "center",
      backgroundColor: palette.routineRowBackground,
      borderRadius: 12,
      flexDirection: "row",
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    texts: { flex: 1, minWidth: 0 },
  });
  const content = (
    <>
      <View style={styles.dot} />
      <View style={styles.texts}>
        <Text.Body size={14} value={props.label} weight="800" />
      </View>
      <Text.Caption
        color={colors.textSecondary}
        size={13}
        value={props.trailing}
        weight="700"
      />
    </>
  );
  const label = `${props.label}. ${props.trailing}`;

  if (!props.onPress) {
    return (
      <View
        accessibilityLabel={label}
        nativeID={props.testID}
        style={styles.root}
        testID={props.testID}
      >
        {content}
      </View>
    );
  }

  return (
    <Touchable
      accessibilityLabel={label}
      accessibilityRole="button"
      focusRadius={12}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      {content}
    </Touchable>
  );
}

export default StockRoutineRow;
