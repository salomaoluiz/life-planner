import { StyleSheet, View } from "react-native";

import { DayCellLook } from "@components/DayCell";
import { dayCellLooks } from "@components/DayCell/looks";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface DayLegendItem {
  label: string;
  look: DayCellLook;
}

export interface DayLegendProps {
  /** The phone legend: swatch 12 px radius 3 (dot 8), text 11/700, gap 10 (regular: 14 px radius 4, dot 10, 12/700, gap 14) */
  compact?: boolean;
  items: DayLegendItem[];
  testID?: string;
}

const REGULAR = { dot: 10, gap: 14, radius: 4, swatch: 14, text: 12 };
const COMPACT = { dot: 8, gap: 10, radius: 3, swatch: 12, text: 11 };

/** Spec 182 (artboards "Histórico da tarefa"): the key under the calendar, one swatch per look of a day in the colours of
 * the cells; off schedule is a grey dot. */
function DayLegend(props: DayLegendProps) {
  const { colors } = useKitTheme();
  const exact = props.compact ? COMPACT : REGULAR;
  const looks = dayCellLooks(colors);
  const styles = StyleSheet.create({
    item: {
      alignItems: "center",
      flexDirection: "row",
      gap: props.compact ? 5 : 6,
    },
    root: {
      columnGap: exact.gap,
      flexDirection: "row",
      flexWrap: "wrap",
      rowGap: 6,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      {props.items.map((item) => {
        const look = looks[item.look];
        const dot = item.look === "off";
        const size = dot ? exact.dot : exact.swatch;

        return (
          <View key={item.look} style={styles.item}>
            <View
              style={{
                backgroundColor: dot ? colors.textSecondary : look.background,
                borderColor: look.border?.color,
                borderRadius: dot ? size / 2 : exact.radius,
                borderStyle: look.border?.style,
                borderWidth: look.border?.width ?? 0,
                height: size,
                width: size,
              }}
              testID={props.testID && `${props.testID}-${item.look}`}
            />
            <Text.Caption
              color={colors.textPrimary}
              size={exact.text}
              value={item.label}
              weight="700"
            />
          </View>
        );
      })}
    </View>
  );
}

export default DayLegend;
