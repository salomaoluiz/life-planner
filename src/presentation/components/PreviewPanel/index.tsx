import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface PreviewPanelProps {
  hint?: string;
  /** The id of the hint line (default `<testID>-hint`) */
  hintTestID?: string;
  /** The small uppercase label of the web panel ("NEXT DATES") */
  label?: string;
  /** The `compact` line in 800 instead of 700 (the phone task sheet: "Next: overdue since 12/11/2026") */
  strong?: boolean;
  testID?: string;
  value: string;
  /** `panel` (radius 14, padding 14x16: label, value and hint), `compact` (radius 12, padding 12x14, one line of 13/700: the
   * "Next time" line of the Mark done dialog), `line` (no fill, one line of 12/700: the same line on the phone sheet) */
  variant?: "compact" | "line" | "panel";
}

// Spec 185 (artboards "Web · Tarefa", "Marcar feita", "Celular · Tarefa"): the soft panel that shows what a date would be.
function PreviewPanel(props: PreviewPanelProps) {
  const { colors } = useKitTheme();
  const variant = props.variant ?? "panel";
  const styles = StyleSheet.create({
    compact: {
      backgroundColor: colors.accentSoft,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    panel: {
      backgroundColor: colors.accentSoft,
      borderRadius: 14,
      gap: 4,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
  });

  if (variant === "line") {
    return (
      <Text.Caption
        color={colors.accentText}
        size={12}
        testID={props.testID}
        value={props.value}
        weight="700"
      />
    );
  }

  if (variant === "compact") {
    return (
      <View style={styles.compact} testID={props.testID}>
        <Text.Caption
          color={colors.accentText}
          size={13}
          testID={props.testID && `${props.testID}-value`}
          value={props.value}
          weight={props.strong ? "800" : "700"}
        />
      </View>
    );
  }

  return (
    <View style={styles.panel} testID={props.testID}>
      {props.label ? (
        <Text.Caption
          color={colors.accentText}
          size={12}
          testID={props.testID && `${props.testID}-label`}
          value={props.label}
          weight="800"
        />
      ) : null}
      <Text.Body
        size={14}
        testID={props.testID && `${props.testID}-value`}
        value={props.value}
        weight="800"
      />
      {props.hint ? (
        <Text.Caption
          color={colors.textSecondary}
          size={12}
          testID={props.hintTestID ?? (props.testID && `${props.testID}-hint`)}
          value={props.hint}
          weight="600"
        />
      ) : null}
    </View>
  );
}

export default PreviewPanel;
