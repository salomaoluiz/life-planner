import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface PercentRingProps {
  /** 0..100 (shown as `42%`) */
  percent: number;
  testID?: string;
  /** `income` done, `warning` a partial past day, `accent` in progress */
  tone: "accent" | "income" | "warning";
}

const SIZE = 36;

// Spec 191 (artboard "Web · Hoje com hábitos"): the 36 px tinted circle with the percent of the goal, decorative (the
// progress is also a text on the row).
function PercentRing(props: PercentRingProps) {
  const { colors, radius } = useKitTheme();
  const look = {
    accent: { bg: colors.accentSoft, fg: colors.accentText },
    income: { bg: colors.incomeSoft, fg: colors.income },
    warning: { bg: colors.warningSoft, fg: colors.warning },
  }[props.tone];
  const styles = StyleSheet.create({
    root: {
      alignItems: "center",
      backgroundColor: look.bg,
      borderRadius: radius.full,
      height: SIZE,
      justifyContent: "center",
      width: SIZE,
    },
  });

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.root}
      testID={props.testID}
    >
      <Text.Caption
        color={look.fg}
        size={13}
        value={`${Math.round(props.percent)}%`}
        weight="800"
      />
    </View>
  );
}

export default PercentRing;
