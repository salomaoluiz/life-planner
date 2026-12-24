import { Modal, Pressable, StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface DaySheetProps {
  /** The dialog name read by screen readers ("Mon 21 Dec") */
  accessibilityLabel: string;
  children: React.ReactNode;
  closeLabel: string;
  onClose: () => void;
  testID?: string;
  visible: boolean;
}

const RADIUS = 22;
const GRABBER = { height: 5, radius: 3, width: 40 };

/** Spec 182 (artboard "Celular · Detalhe do dia"): the phone sheet of a day: a scrim, a white sheet with a 22 px top
 * radius, padding 12x18x28, gap 14 and a 40x5 handle. The content (kicker, title, info card, buttons) is the caller's. */
function DaySheet(props: DaySheetProps) {
  const { colors } = useKitTheme();
  const styles = StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.scrim,
    },
    grabber: {
      alignSelf: "center",
      backgroundColor: colors.border,
      borderRadius: GRABBER.radius,
      height: GRABBER.height,
      width: GRABBER.width,
    },
    overlay: { flex: 1, justifyContent: "flex-end" },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: RADIUS,
      borderTopRightRadius: RADIUS,
      gap: 14,
      paddingBottom: 28,
      paddingHorizontal: 18,
      paddingTop: 12,
    },
  });

  if (!props.visible) {
    return null;
  }

  return (
    <Modal
      animationType="fade"
      onRequestClose={props.onClose}
      transparent
      visible
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityLabel={props.closeLabel}
          accessibilityRole="button"
          onPress={props.onClose}
          style={styles.backdrop}
          testID={props.testID && `${props.testID}-backdrop`}
        />
        <View
          accessibilityLabel={props.accessibilityLabel}
          nativeID={props.testID}
          role="dialog"
          style={styles.sheet}
          testID={props.testID}
        >
          <View style={styles.grabber} />
          {props.children}
        </View>
      </View>
    </Modal>
  );
}

export default DaySheet;
