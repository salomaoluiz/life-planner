import { StyleSheet, View } from "react-native";

import Icon from "@components/Icon";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";

export interface ExpenseCandidateRowProps {
  /** "R$ 48,90" */
  amount: string;
  description: string;
  /** "linked to Walks": the routine that has the row now (it moves here on confirm) */
  linkedLabel?: string;
  /** "22 dec · Pet › Food · Visa card · Bruno" */
  meta: string;
  onPress: () => void;
  selected: boolean;
  /** `wide` is the dialog row (grid `24 | 1fr | 110`, padding 12x14), `compact` the sheet row (padding 10x12, 13/800 amount) */
  size?: "compact" | "wide";
  testID?: string;
}

const BOX = 20;
const CHECK = 13;

// Spec 187 (artboards "Web · Rotina Gastos" modal, "Celular · Gastos" sheet): a pressable row with a 1 px line and radius 12; the
// picked one has a 1 px accent line on the soft accent fill and a filled 20x20 box (radius 6, 2 px accent line) with a white
// check. Description 14/800, meta 12/600 (11 on the phone), amount 14/800 on the right (13 on the phone). It is exposed as a
// checkbox (the kit radio and press states are not read on the web); the texts stay readable (no label on the wrapper).
function ExpenseCandidateRow(props: ExpenseCandidateRowProps) {
  const { colors } = useKitTheme();
  const compact = props.size === "compact";
  const styles = StyleSheet.create({
    amount: { minWidth: compact ? 0 : 110 },
    box: {
      alignItems: "center",
      backgroundColor: props.selected ? colors.accentText : colors.surface,
      borderColor: colors.accentText,
      borderRadius: 6,
      borderWidth: 2,
      height: BOX,
      justifyContent: "center",
      width: BOX,
    },
    boxCell: { alignItems: "flex-start", width: compact ? BOX : 24 },
    root: {
      alignItems: "center",
      backgroundColor: props.selected ? colors.accentSoft : colors.surface,
      borderColor: props.selected ? colors.accentText : colors.border,
      borderRadius: 12,
      borderWidth: 1,
      flexDirection: "row",
      gap: compact ? 10 : 12,
      paddingHorizontal: compact ? 12 : 14,
      paddingVertical: compact ? 10 : 12,
    },
    texts: { flex: 1, gap: 2, minWidth: 0 },
  });
  const testID = props.testID;

  return (
    <Touchable
      accessibilityRole="checkbox"
      checked={props.selected}
      focusRadius={12}
      minTouchTarget={false}
      onPress={props.onPress}
      style={styles.root}
      testID={testID}
    >
      <View style={styles.boxCell}>
        <View style={styles.box}>
          {props.selected ? (
            <Icon color={colors.onAccent} name="check" size={CHECK} />
          ) : null}
        </View>
      </View>
      <View style={styles.texts}>
        <Text.Body
          numberOfLines={2}
          size={14}
          value={props.description}
          weight="800"
        />
        <Text.Caption
          color={colors.textSecondary}
          size={compact ? 11 : 12}
          weight="600"
        >
          {props.meta}
          {props.linkedLabel ? (
            <>
              {" · "}
              <Text.Caption
                color={colors.textSecondary}
                size={compact ? 11 : 12}
                testID={testID && `${testID}.linked`}
                value={props.linkedLabel}
                weight="600"
              />
            </>
          ) : null}
        </Text.Caption>
      </View>
      <View style={styles.amount}>
        <Text.Body
          align="right"
          size={compact ? 13 : 14}
          value={props.amount}
          weight="800"
        />
      </View>
    </Touchable>
  );
}

export default ExpenseCandidateRow;
