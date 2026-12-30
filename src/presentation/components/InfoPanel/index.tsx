import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface InfoPanelProps {
  /** Phone: radius 14, padding 12x14, gap 6 (spec 177); wide: radius 16, padding 16x18, gap 8 */
  compact?: boolean;
  /** The bullet lines, 13/600 */
  lines: string[];
  /** The closing line in the warning tone, 12/700 ("Expires today at 12:00") */
  note?: string;
  testID?: string;
  title: string;
}

// Spec 177: the page-coloured summary panel of the request and change-owner dialogs ("What changes if they accept").
function InfoPanel(props: InfoPanelProps) {
  const { colors, spacing } = useKitTheme();
  const compact = !!props.compact;
  const styles = StyleSheet.create({
    root: {
      backgroundColor: colors.background,
      borderRadius: compact ? 14 : 16,
      gap: compact ? 6 : spacing.xs,
      paddingHorizontal: compact ? 14 : 18,
      paddingVertical: compact ? spacing.sm : spacing.md,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <Text.Caption
        color={colors.textSecondary}
        size={13}
        testID={props.testID && `${props.testID}-title`}
        value={props.title}
        weight="800"
      />
      {props.lines.map((line, index) => (
        <Text.Caption
          color={colors.textPrimary}
          key={`${index}-${line}`}
          lineHeight={20}
          size={13}
          testID={props.testID && `${props.testID}-line-${index}`}
          value={line}
          weight="600"
        />
      ))}
      {props.note ? (
        <Text.Caption
          size={12}
          testID={props.testID && `${props.testID}-note`}
          tone="warning"
          value={props.note}
          weight="700"
        />
      ) : null}
    </View>
  );
}

export default InfoPanel;
