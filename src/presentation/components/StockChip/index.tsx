import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";

export interface StockChipProps {
  /** "200 g of Dog food" */
  label: string;
  /** `default` (26 px, radius 13, padding 10: a Today row on the web) or `compact` (24 px, radius 12, padding 9: the phone row) */
  size?: "compact" | "default";
  testID?: string;
}

const SIZES = {
  compact: { height: 24, padding: 9, radius: 12 },
  default: { height: 26, padding: 10, radius: 13 },
};
const ICON = 14;

// Spec 186 (artboards "Web · Hoje com estoque", "Celular · Hoje"): what a task takes out of the stock, as a purple chip with a
// 14 px box icon and a 12/800 text. The text is the whole accessible label.
function StockChip(props: StockChipProps) {
  const { isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const size = SIZES[props.size ?? "default"];
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      alignSelf: "flex-start",
      backgroundColor: palette.chipBackground,
      borderRadius: size.radius,
      flexDirection: "row",
      gap: 6,
      height: size.height,
      paddingHorizontal: size.padding,
    },
  });

  return (
    <View
      accessibilityLabel={props.label}
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      <Icon
        color={palette.chipIcon}
        name="package-variant-closed"
        size={ICON}
      />
      <Text.Caption
        color={palette.chipText}
        numberOfLines={1}
        size={12}
        value={props.label}
        weight="800"
      />
    </View>
  );
}

export default StockChip;
