import { StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface StackedBarProps {
  accessibilityLabel: string;
  segments: StackedBarSegment[];
  testID?: string;
}

export interface StackedBarSegment {
  id: string;
  /** 0..1 */
  share: number;
  /** A data colour, not a theme token */
  tint: string;
}

const HEIGHT = 24;

// Spec 139: the preview of the targets, one segment per class side by side (the legend is text beside it).
function StackedBar(props: StackedBarProps) {
  const { colors, radius } = useKitTheme();
  const styles = StyleSheet.create({
    track: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.sm,
      flexDirection: "row",
      height: HEIGHT,
      overflow: "hidden",
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="image"
      style={styles.track}
      testID={props.testID}
    >
      {props.segments.map((segment) => (
        <View
          key={segment.id}
          style={{
            backgroundColor: segment.tint,
            width: `${Math.min(1, Math.max(0, segment.share)) * 100}%`,
          }}
          testID={props.testID && `${props.testID}-${segment.id}`}
        />
      ))}
    </View>
  );
}

export default StackedBar;
