import { StyleSheet, View } from "react-native";

import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { getHitSlop } from "@components/utils/getHitSlop";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface PillSwitchOption {
  label: string;
  testID?: string;
  value: string;
}

export interface PillSwitchProps {
  accessibilityLabel: string;
  onChange: (value: string) => void;
  options: PillSwitchOption[];
  /** The options share the width (the phone period block) instead of hugging their label */
  stretch?: boolean;
  testID?: string;
  value: string;
}

const HEIGHT = 36;
const TRACK_PADDING = 4;
const TRACK_RADIUS = 12;
const OPTION_RADIUS = 9;
const OPTION_PADDING = 18;

/** Spec 183 (artboards "Resumo", the Week | Month switch): a track on the raised fill (radius 12, padding 4) with plain
 * pressables 36 px high (radius 9, 14/800); the chosen one is white. Plain buttons with `aria-pressed` (selected), never
 * a radio group: Maestro on the web does not find a radio group by id. The ids are the group and each option. */
function PillSwitch(props: PillSwitchProps) {
  const { colors, sizes } = useKitTheme();
  const styles = StyleSheet.create({
    option: {
      alignItems: "center",
      borderRadius: OPTION_RADIUS,
      height: HEIGHT,
      justifyContent: "center",
      ...(props.stretch ? { flex: 1 } : { paddingHorizontal: OPTION_PADDING }),
    },
    root: {
      backgroundColor: colors.surfaceRaised,
      borderRadius: TRACK_RADIUS,
      flexDirection: "row",
      padding: TRACK_PADDING,
    },
  });

  return (
    <View
      accessibilityLabel={props.accessibilityLabel}
      accessibilityRole="toolbar"
      nativeID={props.testID}
      style={styles.root}
      testID={props.testID}
    >
      {props.options.map((option) => {
        const selected = option.value === props.value;

        return (
          <Touchable
            accessibilityLabel={option.label}
            accessibilityRole="button"
            focusRadius={OPTION_RADIUS}
            hitSlop={getHitSlop({ height: HEIGHT }, sizes.touchTarget)}
            key={option.value}
            minTouchTarget={false}
            onPress={() => props.onChange(option.value)}
            selected={selected}
            style={[
              styles.option,
              selected && { backgroundColor: colors.surface },
            ]}
            testID={option.testID}
          >
            <Text.BodyStrong
              color={colors.textPrimary}
              size={14}
              value={option.label}
              weight="800"
            />
          </Touchable>
        );
      })}
    </View>
  );
}

export default PillSwitch;
