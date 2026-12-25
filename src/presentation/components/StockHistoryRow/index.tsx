import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";

export interface StockHistoryRowProps {
  /** "Open task" (a routine row only) */
  actionLabel?: string;
  actionTestID?: string;
  /** "Consumption · today 07:42" */
  meta: string;
  onAction?: () => void;
  /** "−200 g" */
  quantity: string;
  /** The glyph of the tile: "−" a routine took it out, "+" an entry, "=" an adjust */
  sign: "+" | "=" | "−";
  testID?: string;
  /** "Routine: Give food, done by Ana" */
  title: string;
  /** `routine` (purple), `entry` (green) or `adjust` (grey) */
  tone: "adjust" | "entry" | "routine";
}

const TILE = 36;

// Spec 186 (artboard "Web · Estoque"): a row of the item history that says where it came from: a 36 px sign tile (radius 10,
// 16/800), a 14/800 title with a 12/600 meta line, the "Open task" link (13/800, accent) and the quantity (14/800, at least 72
// wide, right aligned), with a 1 px line above it and a padding of 12.
function StockHistoryRow(props: StockHistoryRowProps) {
  const { colors, isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const pair = {
    adjust: {
      background: palette.historyAdjustBackground,
      text: palette.historyAdjustText,
    },
    entry: { background: palette.okBackground, text: palette.okText },
    routine: { background: palette.chipBackground, text: palette.chipText },
  }[props.tone];
  const styles = StyleSheet.create({
    quantity: { minWidth: 72 },
    root: {
      alignItems: "center",
      borderTopColor: palette.historyRowBorder,
      borderTopWidth: 1,
      flexDirection: "row",
      gap: 14,
      paddingVertical: 12,
    },
    texts: { flex: 1, gap: 2, minWidth: 0 },
    tile: {
      alignItems: "center",
      backgroundColor: pair.background,
      borderRadius: 10,
      flexShrink: 0,
      height: TILE,
      justifyContent: "center",
      width: TILE,
    },
  });

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      <View style={styles.tile} testID={props.testID && `${props.testID}-tile`}>
        <Text.Body
          color={pair.text}
          size={16}
          value={props.sign}
          weight="800"
        />
      </View>
      <View style={styles.texts}>
        <Text.Body size={14} value={props.title} weight="800" />
        <Text.Caption
          color={colors.textSecondary}
          size={12}
          value={props.meta}
          weight="600"
        />
      </View>
      {props.onAction && props.actionLabel ? (
        <Touchable
          accessibilityLabel={props.actionLabel}
          accessibilityRole="link"
          onPress={props.onAction}
          testID={props.actionTestID}
        >
          <Text.Caption
            color={colors.accentText}
            size={13}
            value={props.actionLabel}
            weight="800"
          />
        </Touchable>
      ) : null}
      <View style={styles.quantity}>
        <Text.Body
          align="right"
          size={14}
          value={props.quantity}
          weight="800"
        />
      </View>
    </View>
  );
}

export default StockHistoryRow;
