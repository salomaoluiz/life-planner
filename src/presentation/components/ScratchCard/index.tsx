import { StyleSheet } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ScratchCardProps {
  /** The phone sheet: min h56 and no hint line */
  compact?: boolean;
  hint: string;
  label: string;
  onPress: () => void;
  testID: string;
}

// Spec 184 (artboards "Web · Nova rotina: escolher" and "Celular · Nova rotina por modelo"): "Start from scratch": min h64 (56 on the
// phone), radius 14, a 1.5 px dashed line, padding 10/14, 15/800 and the hint 12/600.
const SCRATCH = {
  border: 1.5,
  minHeight: 64,
  minHeightCompact: 56,
  radius: 14,
};

function ScratchCard(props: ScratchCardProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: SCRATCH.radius,
      borderStyle: "dashed",
      borderWidth: SCRATCH.border,
      gap: 2,
      justifyContent: "center",
      minHeight: props.compact ? SCRATCH.minHeightCompact : SCRATCH.minHeight,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
  });

  return (
    <Touchable
      accessibilityRole="button"
      focusRadius={SCRATCH.radius}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <Text.Body size={15} value={props.label} weight="800" />
      {props.compact ? null : (
        <Text.Caption
          size={12}
          tone="secondary"
          value={props.hint}
          weight="600"
        />
      )}
    </Touchable>
  );
}

export default ScratchCard;
