import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";

export interface MonthBarItem {
  /** Spoken: "Dec: R$ 604,32" */
  accessibilityLabel: string;
  current?: boolean;
  /** "dec" */
  label: string;
  /** 0 to 100: the largest month is 100 */
  percent: number;
  testID?: string;
}

export interface MonthBarsProps {
  items: MonthBarItem[];
  testID?: string;
}

const CHART_HEIGHT = 110;
const LABEL_HEIGHT = 15;
const COLUMN_GAP = 4;
const BAR_AREA = CHART_HEIGHT - LABEL_HEIGHT - COLUMN_GAP;

// Spec 187 (artboard "Web · Rotina Gastos", card "Per month"): a chart 110 px high with a gap of 6, each column fills an equal
// share (gap 4) with a bar of radius 4 4 0 0 (the soft accent, the current month in the accent) and a 11/700 muted label.
// Every column speaks its value (the bar is not text).
function MonthBars(props: MonthBarsProps) {
  const { colors, isDark } = useKitTheme();
  const palette = expensePalette(isDark);
  const styles = StyleSheet.create({
    column: {
      alignItems: "center",
      flex: 1,
      gap: COLUMN_GAP,
      justifyContent: "flex-end",
    },
    root: {
      alignItems: "flex-end",
      flexDirection: "row",
      gap: 6,
      height: CHART_HEIGHT,
    },
  });

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      {props.items.map((item) => {
        const height =
          item.percent > 0
            ? Math.max(2, Math.round((item.percent / 100) * BAR_AREA))
            : 0;

        return (
          <View
            accessibilityLabel={item.accessibilityLabel}
            key={item.label + String(item.testID)}
            nativeID={item.testID}
            style={styles.column}
            testID={item.testID}
          >
            <View
              style={{
                backgroundColor: item.current
                  ? colors.accentText
                  : palette.monthBar,
                borderTopLeftRadius: 4,
                borderTopRightRadius: 4,
                height,
                width: "100%",
              }}
              testID={item.testID && `${item.testID}.bar`}
            />
            <Text.Caption
              color={colors.textSecondary}
              size={11}
              value={item.label}
              weight="700"
            />
          </View>
        );
      })}
    </View>
  );
}

export default MonthBars;
