import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface CommentBadgeProps {
  /** Spoken label, e.g. "3 comments, new ones" */
  accessibilityLabel: string;
  /** Hidden at 0; "99+" above 99 */
  count: number;
  onPress: () => void;
  /** `chip` (spec 190, the week chip corner): a small round counter with no icon */
  size?: "chip" | "row";
  testID?: string;
  /** Someone else wrote after the viewer's last read: filled accent; otherwise a neutral outline */
  unread: boolean;
}

const MAX = 99;
const ROW_HEIGHT = 32;
const CHIP_SIZE = 22;

// Spec 190 (artboards "Hoje com selos", "Semana · chip com selo"): a 32 px pill with the speech bubble and the count on the
// row (a 44 px target around it), a 22 px round counter in the chip corner. Filled accent when unread, else white with a
// neutral outline; the unread state is also in the accessible label.
function CommentBadge(props: CommentBadgeProps) {
  const { colors, radius } = useKitTheme();
  const chip = props.size === "chip";
  const height = chip ? CHIP_SIZE : ROW_HEIGHT;
  const foreground = props.unread ? colors.onAccent : colors.textPrimary;
  const styles = StyleSheet.create({
    body: {
      alignItems: "center",
      backgroundColor: props.unread ? colors.accent : colors.surface,
      borderColor: props.unread ? colors.accent : colors.border,
      borderRadius: height / 2,
      borderWidth: 1,
      flexDirection: "row",
      gap: 6,
      height,
      justifyContent: "center",
      minWidth: height,
      paddingHorizontal: chip ? 4 : 10,
    },
  });

  if (props.count <= 0) {
    return null;
  }

  return (
    <Touchable
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="button"
      focusRadius={radius.full}
      minTouchTarget={!chip}
      onPress={props.onPress}
      testID={props.testID}
    >
      <View style={styles.body} testID={props.testID && `${props.testID}-body`}>
        {chip ? null : (
          <Icon color={foreground} name="comment-outline" size={16} />
        )}
        <Text.Caption
          color={foreground}
          size={chip ? 11 : 13}
          value={props.count > MAX ? `${MAX}+` : String(props.count)}
          weight="800"
        />
      </View>
    </Touchable>
  );
}

export default CommentBadge;
