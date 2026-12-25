import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { dangerLine } from "@components/utils/dangerLine";
import { useKitTheme } from "@components/utils/useKitTheme";
import { roomPalette } from "@presentation/constants/roomAppearance";

export interface DangerPanelProps {
  body: string;
  cancelLabel: string;
  confirmLabel: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  testID?: string;
  title: string;
}

const BUTTON = { height: 36, paddingHorizontal: 12, radius: 10 };

// Spec 185 (artboard "Web · Cômodos"): the inline delete confirmation: the danger fill with a soft red line (radius 14, padding
// 14x16, gap 8), a 14/800 title, a 13/600 body and a Cancel and a Delete button (36 px, radius 10, 13/800) on the right. The
// ids of the buttons are `<testID>-cancel` and `<testID>-confirm`.
function DangerPanel(props: DangerPanelProps) {
  const { colors, isDark } = useKitTheme();
  const text = roomPalette(isDark).dangerPanelText;
  const styles = StyleSheet.create({
    actions: { flexDirection: "row", gap: 8, justifyContent: "flex-end" },
    button: {
      alignItems: "center",
      borderRadius: BUTTON.radius,
      height: BUTTON.height,
      justifyContent: "center",
      paddingHorizontal: BUTTON.paddingHorizontal,
    },
    cancel: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderWidth: 1,
    },
    confirm: { backgroundColor: colors.expense },
    root: {
      backgroundColor: colors.expenseSoft,
      borderColor: dangerLine(colors),
      borderRadius: 14,
      borderWidth: 1,
      gap: 8,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
  });

  return (
    <View accessibilityRole="alert" style={styles.root} testID={props.testID}>
      <Text.Body
        color={text}
        size={14}
        testID={props.testID && `${props.testID}-title`}
        value={props.title}
        weight="800"
      />
      <Text.Caption
        color={text}
        lineHeight={Math.round(13 * 1.45)}
        size={13}
        testID={props.testID && `${props.testID}-body`}
        value={props.body}
        weight="600"
      />
      <View style={styles.actions}>
        <Touchable
          accessibilityLabel={props.cancelLabel}
          accessibilityRole="button"
          focusRadius={BUTTON.radius}
          minTouchTarget={false}
          onPress={props.onCancel}
          style={[styles.button, styles.cancel]}
          testID={props.testID && `${props.testID}-cancel`}
        >
          <Text.Caption
            color={colors.textPrimary}
            size={13}
            value={props.cancelLabel}
            weight="800"
          />
        </Touchable>
        <Touchable
          accessibilityLabel={props.confirmLabel}
          accessibilityRole="button"
          busy={props.loading}
          focusRadius={BUTTON.radius}
          focusRingColor={colors.surface}
          minTouchTarget={false}
          onPress={props.onConfirm}
          style={[styles.button, styles.confirm]}
          testID={props.testID && `${props.testID}-confirm`}
        >
          <Text.Caption
            color={colors.onAccent}
            size={13}
            value={props.confirmLabel}
            weight="800"
          />
        </Touchable>
      </View>
    </View>
  );
}

export default DangerPanel;
