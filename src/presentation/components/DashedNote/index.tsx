import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface DashedNoteProps {
  testID?: string;
  text: string;
}

// Spec 177: the dashed hint box of the request dialogs: 1 px dashed line, radius 14, padding 12x14, 12/600.
function DashedNote(props: DashedNoteProps) {
  const { colors, spacing } = useKitTheme();
  const styles = StyleSheet.create({
    root: {
      borderColor: colors.border,
      borderRadius: 14,
      borderStyle: "dashed",
      borderWidth: 1,
      paddingHorizontal: 14,
      paddingVertical: spacing.sm,
    },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      <Text.Caption
        color={colors.textSecondary}
        lineHeight={19}
        size={12}
        testID={props.testID && `${props.testID}-text`}
        value={props.text}
        weight="600"
      />
    </View>
  );
}

export default DashedNote;
