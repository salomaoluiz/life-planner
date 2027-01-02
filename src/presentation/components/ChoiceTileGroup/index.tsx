import { StyleSheet, View } from "react-native";

import FieldShell from "@components/FieldShell";
import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ChoiceTileGroupProps {
  /** Tiles per row: 2 (default) or 3 (the frequency kinds of a routine task, spec 173) */
  columns?: 2 | 3;
  disabled?: boolean;
  label?: string;
  onChange: (value: string) => void;
  options: ChoiceTileOption[];
  testID?: string;
  value: string;
}

export interface ChoiceTileOption {
  /** Spec 191: this tile is off (a kind the current choice cannot use); the group stays enabled */
  disabled?: boolean;
  /** Without an icon the label is centered in the tile (spec 173) */
  icon?: string;
  label: string;
  /** Overrides `<group testID>-<value>` for this tile. */
  testID?: string;
  value: string;
}

// A two-column grid of radio tiles (icon + label): the roomy twin of a chip row, for web and tablet.
function ChoiceTileGroup(props: ChoiceTileGroupProps) {
  const { colors, radius, sizes, spacing } = useKitTheme();
  const centered = props.options.every((option) => !option.icon);
  const styles = StyleSheet.create({
    grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
    tile: {
      alignItems: "center",
      backgroundColor: colors.surfaceRaised,
      borderColor: colors.border,
      borderRadius: radius.sm,
      borderWidth: 1,
      flexBasis: props.columns === 3 ? "30%" : "47%",
      flexDirection: "row",
      flexGrow: 1,
      gap: spacing.sm,
      justifyContent: centered ? "center" : "flex-start",
      minHeight: sizes.touchTarget,
      paddingHorizontal: spacing.md,
    },
    tileSelected: {
      backgroundColor: colors.accentSoft,
      borderColor: colors.accent,
    },
  });

  return (
    <FieldShell
      disabled={props.disabled}
      label={props.label}
      testID={props.testID}
    >
      <View accessibilityRole={"radiogroup"} style={styles.grid}>
        {props.options.map((option) => {
          const selected = option.value === props.value;

          return (
            <Touchable
              accessibilityLabel={option.label}
              accessibilityRole={"radio"}
              disabled={props.disabled === true || option.disabled === true}
              key={option.value}
              onPress={() => props.onChange(option.value)}
              selected={selected}
              style={[styles.tile, selected && styles.tileSelected]}
              testID={
                option.testID ??
                (props.testID && `${props.testID}-${option.value}`)
              }
            >
              {option.icon ? (
                <Icon
                  color={selected ? colors.accentText : colors.textPrimary}
                  name={option.icon}
                  size={20}
                />
              ) : null}
              <Text.Body
                tone={selected ? "accent" : "primary"}
                value={option.label}
              />
            </Touchable>
          );
        })}
      </View>
    </FieldShell>
  );
}

export default ChoiceTileGroup;
