import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import toRgba from "@presentation/theme/constants/utils/rgba";

import { parseColor } from "../IconTile/contrast";

export interface TimeRowProps {
  /** A skipped or swapped row: the time and the title lose their emphasis */
  greyed?: boolean;
  /** Second line under the title (who, why) */
  sub?: string;
  testID?: string;
  /** The time column ("Today 19:00", "08:00") */
  time: string;
  title: string;
  /** `preview` is the settings row, `dialog` the web modal row, `sheet` the phone sheet row */
  variant?: "dialog" | "preview" | "sheet";
}

interface Numbers {
  gap: number;
  paddingBottom: number;
  paddingTop: number;
  subGap: number;
  timeFont: number;
  timeWidth: number;
}

// Spec 180 (artboards "Configurações com Rotinas", "Avisos desta rotina" web and sheet): the exact numbers of each row.
const NUMBERS: Record<NonNullable<TimeRowProps["variant"]>, Numbers> = {
  dialog: {
    gap: 14,
    paddingBottom: 10,
    paddingTop: 10,
    subGap: 2,
    timeFont: 13,
    timeWidth: 86,
  },
  preview: {
    gap: 12,
    paddingBottom: 0,
    paddingTop: 10,
    subGap: 2,
    timeFont: 13,
    timeWidth: 52,
  },
  sheet: {
    gap: 12,
    paddingBottom: 9,
    paddingTop: 9,
    subGap: 1,
    timeFont: 12,
    timeWidth: 76,
  },
};
const GREYED_TIME_OPACITY = 0.7;

// A row of a time column and two text lines, with a line above it (the preview of the day and the upcoming reminders).
function TimeRow(props: TimeRowProps) {
  const { colors } = useKitTheme();
  const numbers = NUMBERS[props.variant ?? "dialog"];
  const secondary = parseColor(colors.textSecondary);
  const styles = StyleSheet.create({
    root: {
      borderTopColor: colors.surfaceRaised,
      borderTopWidth: 1,
      flexDirection: "row",
      gap: numbers.gap,
      paddingBottom: numbers.paddingBottom,
      paddingTop: numbers.paddingTop,
    },
    text: { flex: 1, gap: numbers.subGap, minWidth: 0 },
    time: { flexShrink: 0, width: numbers.timeWidth },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.time} testID={props.testID && `${props.testID}-time`}>
        <Text.Body
          color={
            props.greyed && secondary
              ? toRgba(secondary, GREYED_TIME_OPACITY)
              : colors.accentText
          }
          size={numbers.timeFont}
          value={props.time}
          weight="800"
        />
      </View>
      <View style={styles.text}>
        <Text.Body
          size={14}
          tone={props.greyed ? "secondary" : "primary"}
          value={props.title}
          weight="800"
        />
        {props.sub ? (
          <Text.Caption
            size={12}
            testID={props.testID && `${props.testID}-sub`}
            value={props.sub}
            weight="600"
          />
        ) : null}
      </View>
    </View>
  );
}

export default TimeRow;
