import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface PanelCardProps {
  accessibilityLabel?: string;
  children: React.ReactNode;
  /** Phone: radius 16, padding 14, gap 10, title 15/800, no icon (spec 177); wide: radius 18, padding 16, gap 12, 16/800 */
  compact?: boolean;
  /** Drawn before the title on the wide layout (the swap arrows of "Requests for you") */
  icon?: string;
  testID?: string;
  title: string;
}

// Spec 177: a white block with a soft accent ring and a heading, the "Requests for you" block of Today. The heading carries the title for
// assistive tech (a label on the container made Maestro web miss its id).
function PanelCard(props: PanelCardProps) {
  const { colors, sizes, spacing } = useKitTheme();
  const compact = !!props.compact;
  const styles = StyleSheet.create({
    header: { alignItems: "center", flexDirection: "row", gap: 10 },
    root: {
      backgroundColor: colors.surface,
      borderColor: colors.focusRing,
      borderRadius: compact ? 16 : 18,
      borderWidth: 1,
      gap: compact ? 10 : spacing.sm,
      padding: compact ? 14 : spacing.md,
    },
    title: { flex: 1 },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.header}>
        {props.icon && !compact ? (
          <Icon
            color={colors.accentText}
            name={props.icon}
            size={sizes.iconMd}
          />
        ) : null}
        <View style={styles.title}>
          <Text.Heading
            accessibilityRole="header"
            size={compact ? 15 : 16}
            testID={props.testID && `${props.testID}-title`}
            value={props.title}
            weight="800"
          />
        </View>
      </View>
      {props.children}
    </View>
  );
}

export default PanelCard;
