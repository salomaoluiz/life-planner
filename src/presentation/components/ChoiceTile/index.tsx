import { StyleSheet, View } from "react-native";

import Badge from "@components/Badge";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ChoiceTileProps {
  accessibilityLabel?: string;
  disabled?: boolean;
  /** `member` rows lead with a node (the avatar) instead of the radio dot */
  leading?: React.ReactNode;
  onPress: () => void;
  selected: boolean;
  subtitle?: string;
  testID?: string;
  title: string;
  /** A muted word at the end of the row ("weight 3") */
  trailing?: string;
  /** A tag at the end of the row ("Now" on the current owner) */
  trailingTag?: string;
  /** `option` (default): min-height 52, radius 12, radio dot 20, gap 10; `member`: min-height 56, radius 14, gap 12 */
  variant?: "member" | "option";
}

const DOT = 20;

// Spec 177: a one-of-many tile with a title and a sub-line: the swap options and the "Keeps it" members. The selected
// tile has a 2 px accent border and the soft accent fill.
function ChoiceTile(props: ChoiceTileProps) {
  const { colors, spacing } = useKitTheme();
  const member = props.variant === "member";
  const styles = StyleSheet.create({
    body: { flex: 1, gap: spacing.xxs / 2, minWidth: 0 },
    dot: {
      backgroundColor: props.selected ? colors.accent : colors.surface,
      borderColor: props.selected ? colors.accent : colors.textSecondary,
      borderRadius: DOT / 2,
      borderWidth: 2,
      flexShrink: 0,
      height: DOT,
      width: DOT,
    },
    root: {
      alignItems: "center",
      backgroundColor: props.selected ? colors.accentSoft : colors.surface,
      borderColor: props.selected ? colors.accent : colors.border,
      borderRadius: member ? 14 : 12,
      borderWidth: props.selected ? 2 : 1,
      flexDirection: "row",
      gap: member ? spacing.sm : 10,
      minHeight: member ? 56 : 52,
      paddingHorizontal: spacing.sm,
      paddingVertical: spacing.xs,
    },
  });

  return (
    <Touchable
      accessibilityLabel={
        props.accessibilityLabel ??
        [props.title, props.subtitle].filter(Boolean).join(", ")
      }
      accessibilityRole="radio"
      disabled={props.disabled}
      focusRadius={member ? 14 : 12}
      minTouchTarget={false}
      onPress={props.onPress}
      selected={props.selected}
      style={styles.root}
      testID={props.testID}
    >
      {props.leading ?? (
        <View
          style={styles.dot}
          testID={props.testID && `${props.testID}-dot`}
        />
      )}
      <View style={styles.body}>
        <Text.BodyStrong
          color={colors.textPrimary}
          numberOfLines={2}
          size={14}
          testID={props.testID && `${props.testID}-title`}
          value={props.title}
          weight="800"
        />
        {props.subtitle ? (
          <Text.Caption
            numberOfLines={2}
            size={12}
            testID={props.testID && `${props.testID}-subtitle`}
            tone="secondary"
            value={props.subtitle}
            weight="700"
          />
        ) : null}
      </View>
      {props.trailing ? (
        <Text.Caption
          size={12}
          testID={props.testID && `${props.testID}-trailing`}
          tone="secondary"
          value={props.trailing}
          weight="800"
        />
      ) : null}
      {props.trailingTag ? (
        <Badge
          label={props.trailingTag}
          testID={props.testID && `${props.testID}-tag`}
          variant="soft"
        />
      ) : null}
    </Touchable>
  );
}

export default ChoiceTile;
