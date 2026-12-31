import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface NoteBoxProps {
  testID?: string;
  text: string;
  /** Spec 184 `panel`: the "Not included" box of the template dialog, with this bold title above the text */
  title?: string;
  /** `note` is the accent hint box (radius 12, padding 12x14, 13/600, line 1.5); `state` the centered page-colored
   * empty or muted state (radius 14, padding 20, 14/700). Spec 184: `warning` is the soft warning note (radius 10, padding
   * 10x12, 12/700, line 1.5) and `panel` the page-colored box (radius 12, padding 12x14, gap 4, title 13/800, text 12/600) */
  variant?: "note" | "panel" | "state" | "warning";
}

// Spec 180 (artboards "Configurações com Rotinas" and "Avisos desta rotina"): the quiet hours note and the muted state.
function NoteBox(props: NoteBoxProps) {
  const { colors } = useKitTheme();
  const state = props.variant === "state";
  const warning = props.variant === "warning";
  const panel = props.variant === "panel";
  const styles = StyleSheet.create({
    panel: {
      backgroundColor: colors.background,
      borderRadius: 12,
      gap: 4,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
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
    warning: {
      backgroundColor: colors.warningSoft,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
  });

  if (warning || panel) {
    return (
      <View
        style={warning ? styles.warning : styles.panel}
        testID={props.testID}
      >
        {panel && props.title ? (
          <Text.Caption
            color={colors.textPrimary}
            size={13}
            value={props.title}
            weight="800"
          />
        ) : null}
        <Text.Caption
          color={warning ? colors.warning : colors.textPrimary}
          lineHeight={18}
          size={12}
          testID={props.testID && `${props.testID}-text`}
          value={props.text}
          weight={warning ? "700" : "600"}
        />
      </View>
    );
  }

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
