import { ReactNode } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";

import { useKitTheme } from "@components/utils/useKitTheme";

export interface HighlightProps {
  /** Tints the content (the soft income tone, or the favorite's warning tone) while true */
  active?: boolean;
  children: ReactNode;
  /** Takes the free space of a row, so tinted and plain cells stay the same width (spec 094.2) */
  fill?: boolean;
  onLayout?: (event: LayoutChangeEvent) => void;
  /** Also outlines the content with a 2 px border in the tone colour (spec 142: a changed answer) */
  outlined?: boolean;
  testID?: string;
  tone?: "income" | "warning";
}

// A row that blinks after something happened to it (spec 048 FR 29: the value just matched).
function Highlight(props: HighlightProps) {
  const { colors, radius } = useKitTheme();
  const styles = StyleSheet.create({
    active: {
      backgroundColor:
        props.tone === "warning" ? colors.warningSoft : colors.incomeSoft,
    },
    fill: { flex: 1 },
    outlined: {
      borderColor: props.tone === "warning" ? colors.warning : colors.income,
      borderRadius: radius.sm,
      borderWidth: 2,
    },
  });

  return (
    <View
      onLayout={props.onLayout}
      style={[
        props.active && styles.active,
        props.active && props.outlined && styles.outlined,
        props.fill && styles.fill,
      ]}
      testID={props.testID}
    >
      {props.children}
    </View>
  );
}

export default Highlight;
