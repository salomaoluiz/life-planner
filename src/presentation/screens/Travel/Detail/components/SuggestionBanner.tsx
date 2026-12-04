import { StyleSheet, View } from "react-native";

import { Button, Card, Icon, Text } from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface SuggestionBannerProps {
  actionLabel: string;
  dismissLabel: string;
  message: string;
  onAction: () => void;
  onDismiss: () => void;
  testID?: string;
}

// Spec 143 FR 7-8, "Detalhe" artboard: the suggestion text with "Not now" and the action as two buttons.
function SuggestionBanner(props: SuggestionBannerProps) {
  const { colors, spacing } = useKitTheme();
  const { testID } = props;
  const styles = StyleSheet.create({
    actions: { alignItems: "center", flexDirection: "row", gap: spacing.xs },
    message: { flex: 1, minWidth: 200 },
    root: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.sm,
    },
  });

  return (
    <Card accent padding="sm" testID={testID}>
      <View accessibilityLiveRegion="polite" role="status" style={styles.root}>
        <Icon color={colors.accent} name="clock-outline" size={20} />
        <View style={styles.message}>
          <Text.Body value={props.message} />
        </View>
        <View style={styles.actions}>
          <Button.Secondary
            label={props.dismissLabel}
            onPress={props.onDismiss}
            testID={testID && `${testID}-dismiss`}
          />
          <Button.Primary
            label={props.actionLabel}
            onPress={props.onAction}
            testID={testID && `${testID}-action`}
          />
        </View>
      </View>
    </Card>
  );
}

export default SuggestionBanner;
