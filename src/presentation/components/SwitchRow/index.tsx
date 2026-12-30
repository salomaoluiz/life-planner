import { StyleSheet, View, ViewStyle } from "react-native";

import Badge from "@components/Badge";
import Switch from "@components/Switch";
import Text from "@components/Text";
import { Tone } from "@components/utils/tones";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface SwitchRowProps {
  /** Spec 180: a small chip after the label ("New"), in the tone color */
  badge?: { label: string; testID?: string; tone?: Tone };
  hint?: string;
  label: string;
  onToggle: (value: boolean) => void;
  testID?: string;
  value: boolean;
  /** Spec 180: `flat` is the row of a settings card (no fill, a line above, 15/800 label, 13/600 hint); `panel` the page-colored mute panel of the notices modal (radius 16, padding 16x18, gap 14) */
  variant?: "default" | "flat" | "panel";
}

const FLAT_PADDING = 14;
const FLAT_HINT_LINE_HEIGHT = 1.45;

// A raised row with a label, an optional hint and a switch (the "Paid" / "Received" row of the transaction form).
function SwitchRow(props: SwitchRowProps) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const panel = props.variant === "panel";
  const flat = props.variant === "flat" || panel;
  const styles = StyleSheet.create({
    labelLine: {
      alignItems: "center",
      flexDirection: "row",
      flexWrap: "wrap",
      gap: spacing.xs,
    },
    root: rootStyle(),
    text: { flex: 1, gap: flat ? 3 : spacing.xxs, minWidth: 0 },
  });

  function rootStyle(): ViewStyle {
    if (panel) {
      return {
        alignItems: "center",
        backgroundColor: colors.background,
        borderRadius: 16,
        flexDirection: "row",
        gap: FLAT_PADDING,
        paddingHorizontal: 18,
        paddingVertical: spacing.md,
      };
    }

    if (flat) {
      return {
        alignItems: "center",
        borderTopColor: colors.surfaceRaised,
        borderTopWidth: 1,
        flexDirection: "row",
        gap: FLAT_PADDING,
        justifyContent: "space-between",
        paddingVertical: FLAT_PADDING,
      };
    }

    return {
      alignItems: "center",
      backgroundColor: colors.surfaceRaised,
      borderRadius: radius.md,
      flexDirection: "row",
      gap: spacing.sm,
      justifyContent: "space-between",
      minHeight: sizes.touchTarget,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    };
  }

  function renderHint() {
    if (!props.hint) {
      return null;
    }

    return flat ? (
      <Text.Caption
        lineHeight={Math.round(13 * FLAT_HINT_LINE_HEIGHT)}
        size={13}
        value={props.hint}
        weight="600"
      />
    ) : (
      <Text.Caption tone={"secondary"} value={props.hint} />
    );
  }

  return (
    <View style={styles.root} testID={props.testID && `${props.testID}-row`}>
      <View style={styles.text}>
        <View style={styles.labelLine}>
          {flat ? (
            <Text.Body size={15} value={props.label} weight="800" />
          ) : (
            <Text.BodyStrong value={props.label} />
          )}
          {props.badge ? (
            <Badge
              label={props.badge.label}
              size="tagCompact"
              testID={props.badge.testID}
              tone={props.badge.tone}
            />
          ) : null}
        </View>
        {renderHint()}
      </View>
      <Switch
        initialStatus={props.value}
        onToggle={props.onToggle}
        testID={props.testID}
      />
    </View>
  );
}

export default SwitchRow;
