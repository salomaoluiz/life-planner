import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface DateChipProps {
  /** Spoken instead of the label ("Day: Mon, Dec 21") */
  accessibilityLabel?: string;
  label: string;
  testID?: string;
}

const MIN_WIDTH = 96;

/** Spec 174: the outlined date between the day arrows of Today (44 px high, radius 12 in the artboards, a 1 px line). */
function DateChip(props: DateChipProps) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: radius.md,
      borderWidth: 1,
      justifyContent: "center",
      minHeight: sizes.touchTarget,
      minWidth: MIN_WIDTH,
      paddingHorizontal: spacing.sm,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessible={!!props.accessibilityLabel}
      style={styles.root}
      testID={props.testID}
    >
      <Text.BodyStrong value={props.label} />
    </View>
  );
}

export default DateChip;
