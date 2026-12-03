import { StyleSheet, View } from "react-native";

import Chip from "@components/Chip";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface AllocationBarProps {
  accessibilityLabel: string;
  /** The selected segment; the others are dimmed */
  activeId?: null | string;
  chipTestID?: (id: string) => string;
  onSegmentPress: (id: string) => void;
  segments: AllocationBarSegment[];
  testID?: string;
}

export interface AllocationBarSegment {
  id: string;
  /** Text of the legend chip and of the segment for screen readers: the colour is never the only signal */
  label: string;
  /** 0..1 */
  share: number;
  /** A data colour, not a theme token */
  tint: string;
}

const HEIGHT = 10;
const DIMMED = 0.3;

// Spec 140: the allocation of the asset list. Every segment and every legend chip is a toggle that filters by class.
function AllocationBar(props: AllocationBarProps) {
  const { radius, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    bar: {
      borderRadius: radius.full,
      flexDirection: "row",
      gap: 2,
      height: HEIGHT,
      overflow: "hidden",
    },
    legend: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  });

  function dimmed(id: string) {
    return !!props.activeId && props.activeId !== id;
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <View
        accessibilityLabel={props.accessibilityLabel}
        style={styles.bar}
        testID={props.testID}
      >
        {props.segments.map((segment) => (
          <Touchable
            accessibilityLabel={segment.label}
            accessibilityRole="button"
            key={segment.id}
            minTouchTarget={false}
            onPress={() => props.onSegmentPress(segment.id)}
            selected={props.activeId === segment.id}
            style={{
              backgroundColor: segment.tint,
              flex: Math.max(segment.share, 0.001),
              opacity: dimmed(segment.id) ? DIMMED : 1,
            }}
            testID={props.testID && `${props.testID}-${segment.id}`}
          >
            <View />
          </Touchable>
        ))}
      </View>
      <View style={styles.legend}>
        {props.segments.map((segment) => (
          <Chip
            colorDot={segment.tint}
            key={segment.id}
            label={segment.label}
            onPress={() => props.onSegmentPress(segment.id)}
            selected={props.activeId === segment.id}
            testID={props.chipTestID?.(segment.id)}
          />
        ))}
      </View>
    </View>
  );
}

export default AllocationBar;
