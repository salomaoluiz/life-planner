import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ResultCardProps {
  actionLabel: string;
  /** Overrides `<testID>-action` */
  actionTestID?: string;
  message: string;
  onAction: () => void;
  testID?: string;
  /** `success` (accepted: the soft income fill, 14/800) or `neutral` (refused: the page fill, 14/700, accent action) */
  tone: "neutral" | "success";
}

// Spec 177: the one-line result a request card turns into after Accept ("It's yours now...", Undo) or Refuse ("You
// refused...", Back): radius 14, padding 12x14, a 44 px high action.
function ResultCard(props: ResultCardProps) {
  const { colors, sizes, spacing } = useKitTheme();
  const success = props.tone === "success";
  const styles = StyleSheet.create({
    action: {
      alignItems: "center",
      height: sizes.touchTarget,
      justifyContent: "center",
      paddingHorizontal: 14,
    },
    message: { flex: 1 },
    root: {
      alignItems: "center",
      backgroundColor: success ? colors.incomeSoft : colors.background,
      borderRadius: 14,
      flexDirection: "row",
      gap: spacing.sm,
      paddingHorizontal: 14,
      paddingVertical: spacing.sm,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <View style={styles.message}>
        <Text.BodyStrong
          color={success ? colors.income : colors.textSecondary}
          size={14}
          testID={props.testID && `${props.testID}-message`}
          value={props.message}
          weight={success ? "800" : "700"}
        />
      </View>
      <Touchable
        accessibilityLabel={props.actionLabel}
        accessibilityRole="button"
        focusRadius={12}
        minTouchTarget={false}
        onPress={props.onAction}
        style={styles.action}
        testID={
          props.actionTestID ?? (props.testID && `${props.testID}-action`)
        }
      >
        <Text.BodyStrong
          color={success ? colors.income : colors.accentText}
          size={14}
          value={props.actionLabel}
          weight="800"
        />
      </Touchable>
    </View>
  );
}

export default ResultCard;
