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
  /** Spec 186 (artboard "Web · Tarefa"): `compact` is the radio of the task form (radius 12, padding 12x14, 18 px radio with an
   * 8 px dot, aligned to the top, no minimum height); the default keeps the numbers of spec 184 */
  size?: "compact" | "default";
  testID: string;
}

// Spec 184 (artboard "Web · Salvar como modelo"): "New template" / "Replace a template": min h56, radius 14, padding 10/14, gap 12,
// the picked one with a 2 px accent line on the soft accent, a 20 px radio (2 px ring, 10 px dot), the label 14/800 and the hint
// 12/600. A plain pressable with `aria-checked`: the kit radio group id is not found on the web.
const CARD = { dot: 10, minHeight: 56, radio: 20, radius: 14 };
const COMPACT = { dot: 8, minHeight: 0, radio: 18, radius: 12 };

function ModeCard(props: ModeCardProps) {
  const { colors } = useKitTheme();
  const compact = props.size === "compact";
  const card = compact ? COMPACT : CARD;
  const ring = props.selected ? colors.accent : colors.textSecondary;
  const styles = StyleSheet.create({
    dot: {
      backgroundColor: props.selected ? colors.accent : "transparent",
      borderRadius: card.dot / 2,
      height: card.dot,
      width: card.dot,
    },
    radio: {
      alignItems: "center",
      borderColor: ring,
      borderRadius: card.radio / 2,
      borderWidth: 2,
      height: card.radio,
      justifyContent: "center",
      marginTop: compact ? 2 : 0,
      width: card.radio,
    },
    root: {
      alignItems: compact ? "flex-start" : "center",
      backgroundColor: props.selected ? colors.accentSoft : colors.surface,
      borderColor: props.selected ? colors.accent : colors.border,
      borderRadius: card.radius,
      borderWidth: props.selected ? 2 : 1,
      flexDirection: "row",
      gap: 12,
      minHeight: card.minHeight,
      paddingHorizontal: 14,
      paddingVertical: compact ? 12 : 10,
    },
    texts: { flex: 1, gap: compact ? 2 : 0, minWidth: 0 },
  });

  return (
    <Touchable
      accessibilityLabel={`${props.label}. ${props.hint}`}
      accessibilityRole="radio"
      checked={props.selected}
      disabled={props.disabled}
      focusRadius={card.radius}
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
