import { ScrollView, StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { getToneColors, Tone } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface DotTimelineDot {
  id: string;
  /** 0..100: where the dot sits along the track */
  left: number;
  testID?: string;
  tone: Extract<Tone, "accent" | "expense">;
}

export interface DotTimelineProps {
  accessibilityLabel: string;
  dots: DotTimelineDot[];
  /** One label per equal slice of the track (the months of a window) */
  labels: string[];
  testID?: string;
}

const DOT_SIZE = 20;
const TRACK_HEIGHT = 44;
const MIN_WIDTH = 720;

// Spec 141: one dot per dated item along a window (the review agenda), a scale below and horizontal scroll on a narrow
// width; the same dates come as a list elsewhere, so the track is a picture and not the only way to read them.
function DotTimeline(props: DotTimelineProps) {
  const { colors, radius } = useKitTheme();
  const tones = getToneColors(colors);
  const styles = StyleSheet.create({
    dot: {
      borderColor: colors.surface,
      borderRadius: DOT_SIZE / 2,
      borderWidth: 2,
      height: DOT_SIZE,
      marginLeft: -DOT_SIZE / 2,
      position: "absolute",
      top: (TRACK_HEIGHT - DOT_SIZE) / 2,
      width: DOT_SIZE,
    },
    labels: { flexDirection: "row" },
    root: { minWidth: MIN_WIDTH },
    slice: { flex: 1 },
    track: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.md,
      height: TRACK_HEIGHT,
      position: "relative",
    },
  });

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.root} testID={props.testID}>
        <View
          accessibilityLabel={props.accessibilityLabel}
          style={styles.track}
        >
          {props.dots.map((dot) => (
            <View
              key={dot.id}
              style={[
                styles.dot,
                {
                  backgroundColor: tones[dot.tone].foreground,
                  left: `${dot.left}%`,
                },
              ]}
              testID={dot.testID}
            />
          ))}
        </View>
        <View style={styles.labels}>
          {props.labels.map((label, index) => (
            <View key={`${label}-${index}`} style={styles.slice}>
              <Text.Caption tone="secondary" value={label} />
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

export default DotTimeline;
