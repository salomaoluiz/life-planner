import { StyleSheet } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface RoutineLinkLineProps {
  /** "Routine" */
  label: string;
  onPress: () => void;
  testID?: string;
  /** "Pet care · Yearly vaccine" (the routine and, when there is one, its task) */
  value: string;
}

// Spec 187 (artboard "Web · Finanças", detail panel): the "Routine" line of a transaction linked to a routine: a 13/700 muted label and
// a 13/800 link in the accent with a chevron ("Pet care · Yearly vaccine ›"). Read only (the link is made from the routine) and
// pressable: it opens the routine. The texts stay readable (no label on the wrapper).
function RoutineLinkLine(props: RoutineLinkLineProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      flexDirection: "row",
      gap: 12,
      minHeight: 44,
    },
    value: { alignItems: "center", flex: 1, flexDirection: "row", gap: 2 },
  });

  return (
    <Touchable
      accessibilityRole="link"
      focusRadius={8}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={props.testID}
    >
      <Text.Caption
        color={colors.textSecondary}
        size={13}
        value={props.label}
        weight="700"
      />
      <Text.Caption
        color={colors.accentText}
        numberOfLines={2}
        size={13}
        value={props.value}
        weight="800"
      />
      <Icon color={colors.accentText} name="chevron-right" size={16} />
    </Touchable>
  );
}

export default RoutineLinkLine;
