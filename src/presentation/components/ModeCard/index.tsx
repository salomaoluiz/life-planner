import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ModeCardProps {
  disabled?: boolean;
  hint: string;
  label: string;
  onPress: () => void;
  selected: boolean;
  testID: string;
}

// Spec 184 (artboard "Web · Salvar como modelo"): "New template" / "Replace a template": min h56, radius 14, padding 10/14, gap 12,
// the picked one with a 2 px accent line on the soft accent, a 20 px radio (2 px ring, 10 px dot), the label 14/800 and the hint
// 12/600. A plain pressable with `aria-checked`: the kit radio group id is not found on the web.
const CARD = { dot: 10, minHeight: 56, radio: 20, radius: 14 };

function ModeCard(props: ModeCardProps) {
  const { colors } = useKitTheme();
  const ring = props.selected ? colors.accent : colors.textSecondary;
  const styles = StyleSheet.create({
    dot: {
      backgroundColor: props.selected ? colors.accent : "transparent",
      borderRadius: CARD.dot / 2,
      height: CARD.dot,
      width: CARD.dot,
    },
    radio: {
      alignItems: "center",
      borderColor: ring,
      borderRadius: CARD.radio / 2,
      borderWidth: 2,
      height: CARD.radio,
      justifyContent: "center",
      width: CARD.radio,
    },
    root: {
      alignItems: "center",
      backgroundColor: props.selected ? colors.accentSoft : colors.surface,
      borderColor: props.selected ? colors.accent : colors.border,
      borderRadius: CARD.radius,
      borderWidth: props.selected ? 2 : 1,
      flexDirection: "row",
      gap: 12,
      minHeight: CARD.minHeight,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    texts: { flex: 1, minWidth: 0 },
  });

  return (
    <Touchable
      accessibilityLabel={`${props.label}. ${props.hint}`}
      accessibilityRole="radio"
      checked={props.selected}
      disabled={props.disabled}
      focusRadius={CARD.radius}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.radio}>
        <View style={styles.dot} />
      </View>
      <View style={styles.texts}>
        <Text.Body size={14} value={props.label} weight="800" />
        <Text.Caption
          size={12}
          tone="secondary"
          value={props.hint}
          weight="600"
        />
      </View>
    </Touchable>
  );
}

export default ModeCard;
