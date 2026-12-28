import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { expensePalette } from "@presentation/constants/expenseAppearance";
import { stockPalette } from "@presentation/constants/stockAppearance";

export interface WarnPanelProps {
  body?: string;
  /** `row` wraps the fields of a link whose unit changed (the amber line, no title); `confirm` is the amber panel of a delete
   * dialog (a title and a body); `note` is the quiet amber note of the item sheet (fill of the "Low stock" badge, radius 12,
   * padding 10x12, a 13/700 body, no line); spec 187: `amber` is the note of the link modal (the orange note fill with a 1 px line,
   * radius 12, padding 12, a 12/600 body with a line height of 1.5) */
  children?: React.ReactNode;
  /** Spec 186: several lines of the body style, one per task ("Feed the dog stops using Dog food: ..."); each can carry an id */
  lines?: { testID?: string; text: string }[];
  testID?: string;
  title?: string;
  tone: "amber" | "confirm" | "note" | "row";
}

// Spec 186 (artboards "Web · Tarefa", "Web · Estoque"): `confirm` has the amber fill with a 1 px line, radius 14, padding 14x16,
// gap 4, a 14/800 title and a 13/600 body; `row` is the link row of the task form with the amber line and fill (radius 14,
// padding 12x14, gap 8).
function WarnPanel(props: WarnPanelProps) {
  const { isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const amberPalette = expensePalette(isDark);
  const note = props.tone === "note";
  const amber = props.tone === "amber";
  let bodyColor = note ? palette.lowText : palette.confirmPanelText;

  if (amber) {
    bodyColor = amberPalette.noteText;
  }

  const roots = {
    amber: {
      backgroundColor: amberPalette.noteBackground,
      borderColor: amberPalette.noteBorder,
      borderRadius: 12,
      borderWidth: 1,
      gap: 4,
      padding: 12,
    },
    confirm: {
      backgroundColor: palette.confirmPanelBackground,
      borderColor: palette.confirmPanelBorder,
      borderRadius: 14,
      borderWidth: 1,
      gap: 4,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    note: {
      backgroundColor: palette.lowBackground,
      borderRadius: 12,
      gap: 4,
      paddingHorizontal: 12,
      paddingVertical: 10,
    },
    row: {
      backgroundColor: palette.pausedBackground,
      borderColor: palette.pausedBorder,
      borderRadius: 14,
      borderWidth: 1,
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
  };
  const styles = StyleSheet.create({ root: roots[props.tone] });

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      {props.title ? (
        <Text.Body
          color={palette.confirmPanelText}
          size={14}
          testID={props.testID && `${props.testID}-title`}
          value={props.title}
          weight="800"
        />
      ) : null}
      {props.body ? (
        <Text.Caption
          color={bodyColor}
          lineHeight={amber ? 18 : 19}
          size={amber ? 12 : 13}
          testID={props.testID && `${props.testID}-body`}
          value={props.body}
          weight={note ? "700" : "600"}
        />
      ) : null}
      {props.lines?.map((line) => (
        <Text.Caption
          color={palette.confirmPanelText}
          key={line.text}
          lineHeight={19}
          size={13}
          testID={line.testID}
          value={line.text}
          weight="600"
        />
      ))}
      {props.children}
    </View>
  );
}

export default WarnPanel;
