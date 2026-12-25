import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";

export interface WarnPanelProps {
  body?: string;
  /** `row` wraps the fields of a link whose unit changed (the amber line, no title); `confirm` is the amber panel of a delete
   * dialog (a title and a body) */
  children?: React.ReactNode;
  testID?: string;
  title?: string;
  tone: "confirm" | "row";
}

// Spec 186 (artboards "Web · Tarefa", "Web · Estoque"): `confirm` has the amber fill with a 1 px line, radius 14, padding 14x16,
// gap 4, a 14/800 title and a 13/600 body; `row` is the link row of the task form with the amber line and fill (radius 14,
// padding 12x14, gap 8).
function WarnPanel(props: WarnPanelProps) {
  const { isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const confirm = props.tone === "confirm";
  const styles = StyleSheet.create({
    root: confirm
      ? {
          backgroundColor: palette.confirmPanelBackground,
          borderColor: palette.confirmPanelBorder,
          borderRadius: 14,
          borderWidth: 1,
          gap: 4,
          paddingHorizontal: 16,
          paddingVertical: 14,
        }
      : {
          backgroundColor: palette.pausedBackground,
          borderColor: palette.pausedBorder,
          borderRadius: 14,
          borderWidth: 1,
          gap: 8,
          paddingHorizontal: 14,
          paddingVertical: 12,
        },
  });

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
          color={palette.confirmPanelText}
          lineHeight={19}
          size={13}
          testID={props.testID && `${props.testID}-body`}
          value={props.body}
          weight="600"
        />
      ) : null}
      {props.children}
    </View>
  );
}

export default WarnPanel;
