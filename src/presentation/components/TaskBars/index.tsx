import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface TaskBarItem {
  /** "Yearly vaccine" */
  label: string;
  /** 0 to 100: the largest value is 100 */
  percent: number;
  testID?: string;
  /** "R$ 1.480,00" */
  value: string;
}

export interface TaskBarsProps {
  items: TaskBarItem[];
  testID?: string;
}

const TRACK = 8;

// Spec 187 (artboard "Web · Rotina Gastos", card "Per task · 12 months"): per task a 13/700 label with a 13/800 value on the right
// (gap 5 to the bar), then an 8 px track of radius 4 with the accent fill. The value is text, so the bar needs no label.
function TaskBars(props: TaskBarsProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    fill: {
      backgroundColor: colors.accentText,
      borderRadius: TRACK / 2,
      height: TRACK,
    },
    head: { flexDirection: "row", gap: 8, justifyContent: "space-between" },
    item: { gap: 5 },
    root: { gap: 12 },
    track: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: TRACK / 2,
      height: TRACK,
    },
  });

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      {props.items.map((item) => (
        <View
          key={item.label}
          nativeID={item.testID}
          style={styles.item}
          testID={item.testID}
        >
          <View style={styles.head}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text.Caption
                numberOfLines={1}
                size={13}
                value={item.label}
                weight="700"
              />
            </View>
            <Text.Caption size={13} value={item.value} weight="800" />
          </View>
          <View
            style={styles.track}
            testID={item.testID && `${item.testID}.track`}
          >
            <View
              style={[
                styles.fill,
                { width: `${Math.min(100, Math.max(0, item.percent))}%` },
              ]}
              testID={item.testID && `${item.testID}.fill`}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

export default TaskBars;
