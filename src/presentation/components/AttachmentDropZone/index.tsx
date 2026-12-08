import { Platform, StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useDropTarget } from "@infrastructure/files/dropTarget";
import type { PickedAttachment } from "@infrastructure/files/types";

export interface AttachmentDropZoneProps {
  /** Show only the dashed frame around its children when files already exist */
  children?: React.ReactNode;
  chooseLabel: string;
  disabled?: boolean;
  hint: string;
  /** The "choose files" link */
  onChoose: () => void;
  /** Files dropped on the zone (web) */
  onFiles: (files: PickedAttachment[]) => void;
  testID?: string;
  title: string;
}

// Spec 152 FR 22: web only (a phone has the attach sheet). A dashed frame with a real file button, and files dropped
// anywhere on it are handed to `onFiles`; with children it frames the grid instead of showing the invitation.
function AttachmentDropZone(props: AttachmentDropZoneProps) {
  const { colors, radius, spacing } = useKitTheme();
  const { isOver, setNode } = useDropTarget(props.onFiles);
  const styles = StyleSheet.create({
    frame: {
      alignItems: "center",
      borderColor: isOver ? colors.accent : colors.border,
      borderRadius: radius.md,
      borderStyle: "dashed",
      borderWidth: 2,
      gap: spacing.xs,
      padding: spacing.md,
    },
    wrapper: { gap: spacing.xs },
  });

  if (Platform.OS !== "web") {
    return <>{props.children}</>;
  }

  if (props.children) {
    return (
      <View ref={setNode} style={styles.wrapper} testID={props.testID}>
        {props.children}
      </View>
    );
  }

  return (
    <View ref={setNode} style={styles.frame} testID={props.testID}>
      <Icon color={colors.textSecondary} name="paperclip" size={24} />
      <Text.BodyStrong value={props.title} />
      <Touchable
        accessibilityLabel={props.chooseLabel}
        accessibilityRole="button"
        disabled={props.disabled}
        onPress={props.onChoose}
        testID={props.testID && `${props.testID}-choose`}
      >
        <Text.Caption tone="secondary" value={props.hint} />
      </Touchable>
    </View>
  );
}

export default AttachmentDropZone;
