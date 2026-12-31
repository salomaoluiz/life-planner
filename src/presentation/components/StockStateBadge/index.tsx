import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";

export type StockBadgeState = "LOW" | "OK" | "OUT" | "PAUSED";

export interface StockStateBadgeProps {
  /** "Low stock", "Out of stock", "Review quantity" ("In stock" for the ask card) */
  label: string;
  /** The ask card shows the healthy state too; the rows never do */
  showOk?: boolean;
  /** `default` (24 px, radius 12, padding 9, 12/800) or `compact` (22 px, radius 11, padding 8, 11/800: the phone) */
  size?: "compact" | "default";
  state: StockBadgeState;
  testID?: string;
}

const SIZES = {
  compact: { font: 11, height: 22, padding: 8, radius: 11 },
  default: { font: 12, height: 24, padding: 9, radius: 12 },
};

// Spec 186 (artboards "Web · Hoje com estoque", "Marcar feita"): the state of a linked item next to its chip. The word is the
// signal, the color only supports it. A healthy item shows nothing in a row (FR 17): only the ask card asks for it.
function StockStateBadge(props: StockStateBadgeProps) {
  const { isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const size = SIZES[props.size ?? "default"];
  const pair = {
    LOW: { background: palette.lowBackground, text: palette.lowText },
    OK: { background: palette.okBackground, text: palette.okText },
    OUT: { background: palette.outBackground, text: palette.outText },
    PAUSED: { background: palette.lowBackground, text: palette.lowText },
  }[props.state];
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: pair.background,
      borderRadius: size.radius,
      height: size.height,
      justifyContent: "center",
      paddingHorizontal: size.padding,
    },
  });

  if (props.state === "OK" && !props.showOk) {
    return null;
  }

  return (
    <View
      accessibilityLabel={props.label}
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      <Text.Caption
        color={pair.text}
        numberOfLines={1}
        size={size.font}
        value={props.label}
        weight="800"
      />
    </View>
  );
}

export default StockStateBadge;
