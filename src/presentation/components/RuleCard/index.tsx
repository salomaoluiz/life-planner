import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface RuleCardProps {
  /** The paragraphs, 13/600 with a 1.55 line height */
  lines: string[];
  testID?: string;
  title: string;
}

const LINE_HEIGHT = 20;
const RADIUS = 18;

// Spec 179 (artboard "Atrasadas", "Quando vira perdida"): a white card, radius 18, padding 16x18, gap 10, a 15/800
// title and 13/600 paragraphs.
function RuleCard(props: RuleCardProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.surface,
      borderRadius: RADIUS,
      gap: 10,
      paddingHorizontal: 18,
      paddingVertical: 16,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <Text.Heading
        accessibilityRole="header"
        size={15}
        testID={props.testID && `${props.testID}-title`}
        value={props.title}
        weight="800"
      />
      {props.lines.map((line, index) => (
        <Text.Caption
          color={colors.textPrimary}
          key={`${index}-${line}`}
          lineHeight={LINE_HEIGHT}
          size={13}
          value={line}
          weight="600"
        />
      ))}
    </View>
  );
}

export default RuleCard;
