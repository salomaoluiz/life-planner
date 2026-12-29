import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface StatusPanelProps {
  /** `dense` (the phone): radius 16, padding 14/16, the dot aligned with the first line */
  dense?: boolean;
  testID?: string;
  /** The sentence under the title; absent on a past week */
  text?: null | string;
  textTestID?: string;
  title: string;
  /** `income`: balanced (green), `warning`: uneven (orange), `neutral`: a past week (no verdict) */
  tone: "income" | "neutral" | "warning";
}

const DOT = { dense: 12, regular: 14 };
const RADIUS = { dense: 16, regular: 18 };

// Spec 176: the status of the weekly split: a tinted panel with a dot, a title and a sentence (the soft colour of its
// tone, no border). The meaning is always in the text, the colour only backs it up.
function StatusPanel(props: StatusPanelProps) {
  const { colors, spacing } = useKitTheme();
  const size = props.dense ? "dense" : "regular";
  const tones = {
    income: { background: colors.incomeSoft, dot: colors.income },
    neutral: { background: colors.surfaceRaised, dot: colors.textSecondary },
    warning: { background: colors.warningSoft, dot: colors.warning },
  }[props.tone];
  const styles = StyleSheet.create({
    body: { flex: 1, gap: 2, minWidth: 0 },
    dot: {
      backgroundColor: tones.dot,
      borderRadius: DOT[size] / 2,
      height: DOT[size],
      marginTop: props.dense ? 4 : 0,
      width: DOT[size],
    },
    root: {
      alignItems: props.dense ? "flex-start" : "center",
      backgroundColor: tones.background,
      borderRadius: RADIUS[size],
      flexDirection: "row",
      gap: props.dense ? spacing.sm : 14,
      paddingHorizontal: props.dense ? spacing.md : spacing.lg,
      paddingVertical: props.dense ? 14 : spacing.md,
    },
  });

  return (
    <View role="status" style={styles.root} testID={props.testID}>
      <View accessibilityElementsHidden style={styles.dot} />
      <View style={styles.body}>
        <Text.Heading value={props.title} />
        {props.text ? (
          <Text.Caption
            testID={props.textTestID}
            tone="secondary"
            value={props.text}
          />
        ) : null}
      </View>
    </View>
  );
}

export default StatusPanel;
