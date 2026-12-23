import { StyleSheet, View } from "react-native";

export interface MonthStripProps {
  /** A data colour (the origin type), drawn softer than the bars */
  color: string;
  count: number;
  testID?: string;
}

const PILL_WIDTH = 14;
const PILL_HEIGHT = 6;
const PILL_GAP = 3;
const SOFT_OPACITY = 0.6;

/** Spec 172: a mini strip of one small pill per month (the design's 14 x 6 px pills, 3 px apart). */
function MonthStrip(props: MonthStripProps) {
  const styles = StyleSheet.create({
    pill: {
      backgroundColor: props.color,
      borderRadius: PILL_HEIGHT / 2,
      height: PILL_HEIGHT,
      opacity: SOFT_OPACITY,
      width: PILL_WIDTH,
    },
    root: { alignItems: "center", flexDirection: "row", gap: PILL_GAP },
  });

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.root}
      testID={props.testID}
    >
      {Array.from({ length: Math.max(0, props.count) }, (_, index) => (
        <View key={index} style={styles.pill} />
      ))}
    </View>
  );
}

export default MonthStrip;
