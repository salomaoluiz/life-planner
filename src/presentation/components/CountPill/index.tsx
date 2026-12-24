import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface CountPillProps {
  /** Spoken instead of the number ("3 overdue of yours") */
  accessibilityLabel?: string;
  /** Hidden at 0; "99+" above 99 */
  count: number;
  testID?: string;
  /** `accent` is the requests pill (spec 177), `danger` the overdue pill (spec 179) */
  tone?: "accent" | "danger";
}

const HEIGHT = 22;
const MAX = 99;
const PADDING_HORIZONTAL = 6;

// Specs 177 and 179 (artboards "Hoje com pedidos" and "Atrasadas"): min width 22, height 22, padding 0 6, radius 11,
// 12/800 on-accent text over the accent or the danger fill.
function CountPill(props: CountPillProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: props.tone === "danger" ? colors.expense : colors.accent,
      borderRadius: HEIGHT / 2,
      height: HEIGHT,
      justifyContent: "center",
      minWidth: HEIGHT,
      paddingHorizontal: PADDING_HORIZONTAL,
    },
  });

  if (props.count <= 0) {
    return null;
  }

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      <Text.Caption
        color={colors.onAccent}
        size={12}
        value={props.count > MAX ? `${MAX}+` : String(props.count)}
        weight="800"
      />
    </View>
  );
}

export default CountPill;
