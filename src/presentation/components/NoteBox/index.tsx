import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface NoteBoxProps {
  testID?: string;
  text: string;
  /** `note` is the accent hint box (radius 12, padding 12x14, 13/600, line 1.5); `state` the centered page-colored
   * empty or muted state (radius 14, padding 20, 14/700) */
  variant?: "note" | "state";
}

// Spec 180 (artboards "Configurações com Rotinas" and "Avisos desta rotina"): the quiet hours note and the muted state.
function NoteBox(props: NoteBoxProps) {
  const { colors } = useKitTheme();
  const state = props.variant === "state";
  const styles = StyleSheet.create({
    root: state
      ? {
          backgroundColor: colors.background,
          borderRadius: 14,
          padding: 20,
        }
      : {
          backgroundColor: colors.accentSoft,
          borderRadius: 12,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
  });

  return (
    <View style={styles.root} testID={props.testID}>
      {state ? (
        <Text.Body
          align="center"
          size={14}
          tone="secondary"
          value={props.text}
          weight="700"
        />
      ) : (
        <Text.Caption
          color={colors.accentText}
          lineHeight={20}
          size={13}
          value={props.text}
          weight="600"
        />
      )}
    </View>
  );
}

export default NoteBox;
