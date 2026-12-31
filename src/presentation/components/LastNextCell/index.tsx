import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import { roomPalette } from "@presentation/constants/roomAppearance";

export interface LastNextCellProps {
  /** Phone: only the value, in one line (the label and the sub line are not drawn) */
  compact?: boolean;
  label: string;
  /** Phone: the value is the 12/700 muted "Last: 12/08 - Ana" line; otherwise 13/800 in the tone color */
  muted?: boolean;
  sub?: string;
  testID?: string;
  /** The color of the value: `danger` overdue, `warning` due within 30 days, `default` later */
  tone?: "danger" | "default" | "warning";
  value: string;
}

// Spec 185 (artboard "Web · Manutenção"): a "Last time" or "Next time" cell: a 12/700 label, a 14/800 value (its color tells
// how close the date is, the words say it too) and a 12/600 line under it.
function LastNextCell(props: LastNextCellProps) {
  const { colors, isDark } = useKitTheme();
  const palette = roomPalette(isDark);
  const colorOf = {
    danger: colors.expense,
    default: colors.textPrimary,
    warning: palette.amber,
  }[props.tone ?? "default"];
  const styles = StyleSheet.create({ root: { gap: 2, minWidth: 0 } });

  if (props.compact) {
    return (
      <View style={styles.root} testID={props.testID}>
        <Text.Caption
          color={props.muted ? colors.textSecondary : colorOf}
          size={props.muted ? 12 : 13}
          testID={props.testID && `${props.testID}-value`}
          value={props.value}
          weight={props.muted ? "700" : "800"}
        />
      </View>
    );
  }

  return (
    <View style={styles.root} testID={props.testID}>
      <Text.Caption
        color={colors.textSecondary}
        size={12}
        value={props.label}
        weight="700"
      />
      <Text.Body
        color={colorOf}
        size={14}
        testID={props.testID && `${props.testID}-value`}
        value={props.value}
        weight="800"
      />
      {props.sub ? (
        <Text.Caption
          color={colors.textSecondary}
          size={12}
          testID={props.testID && `${props.testID}-sub`}
          value={props.sub}
          weight="600"
        />
      ) : null}
    </View>
  );
}

export default LastNextCell;
