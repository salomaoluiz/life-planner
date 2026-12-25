import { StyleSheet, View } from "react-native";

import { IconButton } from "@components/Icon";
import Text from "@components/Text";
import { useKitTheme } from "@components/utils/useKitTheme";
import WarnPanel from "@components/WarnPanel";
import { stockPalette } from "@presentation/constants/stockAppearance";

import QuantityBox from "./QuantityBox";

export interface StockLinkRowProps {
  /** `true` on the phone sheet: input 70x44 and a 44 px remove button (web: 80x40 and 40) */
  compact?: boolean;
  /** "1.2 kg in stock · enough for ~6 times", or the paused text */
  hint: string;
  hintTestID?: string;
  name: string;
  onQuantityChange: (text: string) => void;
  onRemove: () => void;
  /** "Quantity of Dog food" */
  quantityLabel: string;
  quantityTestID?: string;
  quantityText: string;
  /** "Remove Dog food" */
  removeLabel: string;
  removeTestID?: string;
  testID?: string;
  /** "g", "mL", "kg", "L", "un" */
  unitLabel: string;
  /** The unit of the item changed after the link was saved: the amber row */
  warn?: boolean;
}

const WEB = { box: 80, gap: 10, height: 40, remove: 40 };
const PHONE = { box: 70, gap: 8, height: 44, remove: 44 };

// Spec 186 (artboards "Web · Tarefa", "Celular · Tarefa"): a linked item of the task form: the name 14/800, the quantity box, the
// 28 px unit label, the remove button and a 12/700 hint under them. Radius 14, padding 12x14, gap 8, a 1 px line; the `warn`
// variant is the amber row of a link whose unit changed (the hint takes the amber text).
function StockLinkRow(props: StockLinkRowProps) {
  const { colors, isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const size = props.compact ? PHONE : WEB;
  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      gap: props.compact ? 6 : 8,
      paddingHorizontal: props.compact ? 12 : 14,
      paddingVertical: 12,
    },
    name: { flex: 1, minWidth: 0 },
    top: { alignItems: "center", flexDirection: "row", gap: size.gap },
    unit: { width: 28 },
  });
  const body = (
    <>
      <View style={styles.top}>
        <View style={styles.name}>
          <Text.Body
            numberOfLines={2}
            size={14}
            value={props.name}
            weight="800"
          />
        </View>
        <QuantityBox
          height={size.height}
          label={props.quantityLabel}
          onChange={props.onQuantityChange}
          paddingHorizontal={10}
          testID={props.quantityTestID}
          value={props.quantityText}
          width={size.box}
        />
        <View style={styles.unit}>
          <Text.Body
            color={colors.textPrimary}
            size={14}
            value={props.unitLabel}
            weight="800"
          />
        </View>
        <IconButton
          accessibilityLabel={props.removeLabel}
          color={colors.textPrimary}
          cornerRadius={10}
          diameter={size.remove}
          name="close"
          onPress={props.onRemove}
          size={14}
          testID={props.removeTestID}
          variant="outlined"
        />
      </View>
      <Text.Caption
        color={props.warn ? palette.pausedText : colors.textSecondary}
        lineHeight={17}
        size={12}
        testID={props.hintTestID}
        value={props.hint}
        weight="700"
      />
    </>
  );

  if (props.warn) {
    return (
      <WarnPanel testID={props.testID} tone="row">
        {body}
      </WarnPanel>
    );
  }

  return (
    <View nativeID={props.testID} style={styles.card} testID={props.testID}>
      {body}
    </View>
  );
}

export default StockLinkRow;
