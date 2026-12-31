import { StyleSheet, View } from "react-native";

import QuantityBox from "@components/StockLinkRow/QuantityBox";
import StockStateBadge, { StockBadgeState } from "@components/StockStateBadge";
import Text from "@components/Text";
import Touchable from "@components/Touchable";
import { useKitTheme } from "@components/utils/useKitTheme";
import { stockPalette } from "@presentation/constants/stockAppearance";

export interface StockAskCardProps {
  badgeLabel: string;
  badgeState: StockBadgeState;
  badgeTestID?: string;
  /** The phone sheet: padding 12, a 90x44 box with the skip button on the same row (web: padding 16, a 44 px box, the button at
   * the bottom) */
  compact?: boolean;
  name: string;
  onQuantityChange: (text: string) => void;
  onToggleSkip: () => void;
  /** "Quantity": the label above the box on the dialog and its accessible name */
  quantityLabel: string;
  quantityTestID?: string;
  quantityText: string;
  /** The card is dimmed and its quantity is not taken out */
  skipped: boolean;
  /** "5 un · enough for ~5 times" */
  stockLine: string;
  testID?: string;
  /** "Don't take out this time" / "Take out this time" */
  toggleLabel: string;
  toggleTestID?: string;
  unitLabel: string;
}

// Spec 186 (artboards "Web · Marcar feita", "Celular · Hoje" sheet): one linked item of the ask modal: its name and state, the
// quantity in the unit of the item, the stock line and the toggle that leaves it in the stock this time. A skipped card is dimmed
// (0.55) and its toggle takes the quiet fill. Radius 14, padding 16 (12 on the phone), gap 10 (8), a 1 px line.
function StockAskCard(props: StockAskCardProps) {
  const { colors, isDark } = useKitTheme();
  const palette = stockPalette(isDark);
  const compact = !!props.compact;
  const styles = StyleSheet.create({
    header: { alignItems: "center", flexDirection: "row", gap: 8 },
    name: { flex: 1, minWidth: 0 },
    quantityColumn: { gap: 6 },
    root: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
      borderRadius: 14,
      borderWidth: 1,
      gap: compact ? 8 : 10,
      opacity: props.skipped ? 0.55 : 1,
      padding: compact ? 12 : 16,
    },
    row: {
      alignItems: compact ? "center" : "flex-end",
      flexDirection: "row",
      gap: compact ? 8 : 10,
    },
    toggle: {
      alignItems: "center",
      alignSelf: compact ? "auto" : "flex-start",
      backgroundColor: props.skipped
        ? palette.skippedBackground
        : colors.surface,
      borderColor: colors.border,
      borderRadius: 10,
      borderWidth: 1,
      height: compact ? 44 : 38,
      justifyContent: "center",
      paddingHorizontal: compact ? 12 : 14,
    },
    unit: {
      flex: compact ? 1 : 0,
      height: compact ? undefined : 44,
      justifyContent: "center",
    },
  });
  const toggle = (
    <Touchable
      accessibilityLabel={props.toggleLabel}
      accessibilityRole="button"
      focusRadius={10}
      hitSlop={compact ? undefined : { bottom: 3, top: 3 }}
      minTouchTarget={false}
      onPress={props.onToggleSkip}
      selected={props.skipped}
      style={styles.toggle}
      testID={props.toggleTestID}
    >
      <Text.Caption
        size={compact ? 12 : 13}
        value={props.toggleLabel}
        weight="800"
      />
    </Touchable>
  );
  const unit = (
    <View style={styles.unit}>
      <Text.Body
        color={colors.textPrimary}
        size={14}
        value={props.unitLabel}
        weight="800"
      />
    </View>
  );
  const input = (
    <QuantityBox
      disabled={props.skipped}
      height={44}
      label={props.quantityLabel}
      onChange={props.onQuantityChange}
      paddingHorizontal={compact ? 10 : 12}
      testID={props.quantityTestID}
      value={props.quantityText}
      width={compact ? 90 : 120}
    />
  );

  return (
    <View nativeID={props.testID} style={styles.root} testID={props.testID}>
      <View style={styles.header}>
        <View style={styles.name}>
          <Text.Body
            numberOfLines={2}
            size={compact ? 14 : 15}
            value={props.name}
            weight="800"
          />
        </View>
        <StockStateBadge
          label={props.badgeLabel}
          showOk
          size={compact ? "compact" : "default"}
          state={props.badgeState}
          testID={props.badgeTestID}
        />
      </View>
      {compact ? (
        <View style={styles.row}>
          {input}
          {unit}
          {toggle}
        </View>
      ) : (
        <View style={styles.row}>
          <View style={styles.quantityColumn}>
            <Text.Caption size={13} value={props.quantityLabel} weight="800" />
            {input}
          </View>
          {unit}
        </View>
      )}
      <Text.Caption
        color={colors.textSecondary}
        size={12}
        value={props.stockLine}
        weight="600"
      />
      {compact ? null : toggle}
    </View>
  );
}

export default StockAskCard;
