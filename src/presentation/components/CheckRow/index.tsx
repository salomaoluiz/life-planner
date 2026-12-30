import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface CheckRowProps {
  checked: boolean;
  /** Phone: radius 12, padding 8x12, gap 10, min height 52, one line "Mon 21 Dec · Missed"; wide: radius 14, padding 10x14,
   * gap 12, min height 60, the state under the date */
  compact?: boolean;
  onChange: () => void;
  /** The second line (wide) or the end of the single line (phone) */
  sub: string;
  testID?: string;
  title: string;
}

const BOX = 20;
const BOX_ICON = 14;

// Spec 179 (artboards "Pular todas"): a bordered row with a 20 px checkbox, a date and its state. The whole row is the
// target.
function CheckRow(props: CheckRowProps) {
  const { colors, radius } = useKitTheme();
  const compact = !!props.compact;
  const styles = StyleSheet.create({
    box: {
      alignItems: "center",
      backgroundColor: props.checked ? colors.accent : colors.surface,
      borderColor: props.checked ? colors.accent : colors.textSecondary,
      borderRadius: radius.sm / 2,
      borderWidth: 2,
      height: BOX,
      justifyContent: "center",
      width: BOX,
    },
    root: {
      alignItems: "center",
      borderColor: colors.border,
      borderRadius: compact ? 12 : 14,
      borderWidth: 1,
      flexDirection: "row",
      gap: compact ? 10 : 12,
      minHeight: compact ? 52 : 60,
      paddingHorizontal: compact ? 12 : 14,
      paddingVertical: compact ? 8 : 10,
    },
    text: { flex: 1, gap: 2, minWidth: 0 },
  });

  return (
    <Touchable
      accessibilityLabel={`${props.title}, ${props.sub}`}
      accessibilityRole="checkbox"
      checked={props.checked}
      minTouchTarget={false}
      onPress={props.onChange}
      style={styles.root}
      testID={props.testID}
    >
      <View style={styles.box} testID={props.testID && `${props.testID}-box`}>
        {props.checked ? (
          <Icon color={colors.onAccent} name="check" size={BOX_ICON} />
        ) : null}
      </View>
      <View style={styles.text}>
        {compact ? (
          <Text.BodyStrong
            size={14}
            value={`${props.title} · ${props.sub}`}
            weight="800"
          />
        ) : (
          <>
            <Text.BodyStrong size={15} value={props.title} weight="800" />
            <Text.Caption
              color={colors.textSecondary}
              size={13}
              value={props.sub}
              weight="600"
            />
          </>
        )}
      </View>
    </Touchable>
  );
}

export default CheckRow;
