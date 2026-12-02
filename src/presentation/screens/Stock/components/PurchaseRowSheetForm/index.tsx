import { ReactNode, useEffect, useRef, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

import {
  AmountInput,
  SegmentedControl,
  StatusBanner,
  Text,
  TextField,
} from "@components";
import { useSheetLayout } from "@components/BottomSheet/SheetLayoutContext";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import { useTranslation } from "@presentation/i18n";
import {
  sheetQuantityError,
  SheetState,
  unitHelperOf,
} from "@screens/Stock/models/purchaseSheet";

const FOCUS_DELAY_MS = 300;

export interface PurchaseRowSheetFormProps {
  // 2 = web/tablet: quantity and (spec 137) unit side by side, price and expiration side by side.
  // Without it the form follows the layout of the sheet it sits in (spec 137).
  columns?: 1 | 2;
  currency: CurrencyCode;
  // Spec 136: the sheet opened by a scan puts the focus on the price (its text selected when already filled).
  focusPrice?: boolean;
  // The brands of the purchase screen sheet, above the fields.
  header?: ReactNode;
  // Spec 136 FR 3: "Último preço: R$ X em dd/mm" and the line total.
  lastPriceLine?: string;
  // Spec 136 FR 11: the helper under "Nome"; when set the field takes focus with its text selected.
  nameHint?: string;
  // Spec 136 FR 9: "Já estava no carrinho: somamos +1 (agora N)."
  notice?: string;
  onChange: (patch: Partial<SheetState>) => void;
  sheet: SheetState;
  // Spec 136 FR 10: a row without item and list row can be named.
  showName?: boolean;
  testIds: {
    expiration: string;
    name?: string;
    notice?: string;
    price: string;
    priceType: string;
    quantity: string;
    unit?: string;
    unitHelper?: string;
  };
}

// The fields of "Marcar item" (spec 120), shared by the purchase screen and the reader (spec 136).
function PurchaseRowSheetForm(props: PurchaseRowSheetFormProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const { sheet, testIds } = props;
  const priceRef = useRef<TextInput>(null);
  // Only a price the sheet opened with is selected; it must not turn on again while the user types.
  const [selectPrice] = useState(
    !!props.focusPrice && props.sheet.priceCents > 0,
  );
  const layout = useSheetLayout();
  const columns = props.columns ?? layout.columns;
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    bottom: { alignItems: "flex-end" },
    cell: { flex: 1 },
    quantityCell: { flex: 2 },
    row: { flexDirection: "row", gap: spacing.md },
    unit: { gap: spacing.xs },
    unitCell: { flex: 3 },
  });

  function lockedText() {
    return sheet.itemStock === undefined
      ? t("stock.purchase.unitLockedShort")
      : t("stock.purchase.unitLocked", {
          qty: `${String(sheet.itemStock).replace(".", ",")} ${t(
            `stock.purchase.unitSuffix.${sheet.itemUnit ?? sheet.unit}`,
          )}`,
        });
  }

  // The sheet slides in first: focusing at once would lose the first keystroke.
  useEffect(() => {
    if (!props.focusPrice) {
      return undefined;
    }

    const timer = setTimeout(() => priceRef.current?.focus(), FOCUS_DELAY_MS);

    return () => clearTimeout(timer);
  }, [props.focusPrice]);

  function perUnitLabel() {
    const keys = {
      [StockUnits.KILOGRAM]: "stock.purchase.perKilogram",
      [StockUnits.LITER]: "stock.purchase.perLiter",
      [StockUnits.UNIT]: "stock.purchase.perUnit",
    } as const;

    return t(keys[sheet.unit]);
  }

  // Compact (mobile): quantity ~40% and the unit selector ~60% on one row; two columns on web/tablet.
  function quantityRow(first: ReactNode, second: ReactNode) {
    return (
      <View style={[styles.row, styles.bottom]}>
        <View style={styles.quantityCell}>{first}</View>
        <View style={styles.unitCell}>{second}</View>
      </View>
    );
  }

  function pair(first: ReactNode, second?: ReactNode) {
    if (columns !== 2) {
      return (
        <>
          {first}
          {second}
        </>
      );
    }

    return (
      <View style={styles.row}>
        <View style={styles.cell}>{first}</View>
        {second ? <View style={styles.cell}>{second}</View> : null}
      </View>
    );
  }

  const quantityError = sheetQuantityError(sheet);
  const helperKind = unitHelperOf(sheet);
  const unitLabel = t(`stock.purchase.unitSuffix.${sheet.unit}`);
  const quantity = (
    <TextField
      error={quantityError ? t(`stock.purchase.${quantityError}`) : undefined}
      keyboardType="decimal-pad"
      label={t("stock.purchase.quantityIn", { unit: unitLabel })}
      onChangeText={(value) => props.onChange({ quantity: value })}
      testID={testIds.quantity}
      value={sheet.quantity}
    />
  );
  const unit = (
    <View style={styles.unit}>
      {columns === 2 ? <Text.Caption value={t("stock.purchase.unit")} /> : null}
      <SegmentedControl
        accessibilityLabel={t("stock.purchase.unit")}
        disabled={sheet.unitLocked}
        onChange={(value) => props.onChange({ unit: value as StockUnits })}
        options={Object.values(StockUnits).map((value) => ({
          label: t(`stock.purchase.unitName.${value}`),
          value,
        }))}
        testID={testIds.unit}
        value={sheet.unit}
      />
      {helperKind ? (
        <Text.Caption
          testID={testIds.unitHelper}
          value={
            helperKind === "locked"
              ? lockedText()
              : t("stock.purchase.unitWillChange", {
                  item: sheet.description,
                  unit: t(
                    `stock.purchase.unitName.${sheet.unit}`,
                  ).toLowerCase(),
                })
          }
        />
      ) : null}
    </View>
  );
  const price = (
    <AmountInput
      currency={props.currency}
      inputRef={priceRef}
      label={t(`stock.purchase.pricePer.${sheet.unit}`)}
      onChange={(priceCents) => props.onChange({ priceCents })}
      selectAll={selectPrice}
      testID={testIds.price}
      value={sheet.priceCents}
    />
  );
  const expiration = (
    <TextField
      label={t("stock.purchase.expiration")}
      onChangeText={(value) => props.onChange({ expiration: value })}
      placeholder="dd/mm/aaaa"
      testID={testIds.expiration}
      value={sheet.expiration}
    />
  );

  return (
    <View style={styles.body}>
      {props.header}
      {props.notice ? (
        <StatusBanner
          icon="plus"
          message={props.notice}
          testID={testIds.notice}
          tone="info"
        />
      ) : null}
      {props.showName ? (
        <TextField
          autoFocus={!!props.nameHint}
          helper={props.nameHint}
          label={t("stock.barcode.sheet.name")}
          maxLength={200}
          onChangeText={(value) => props.onChange({ description: value })}
          selectTextOnFocus={!!props.nameHint}
          testID={testIds.name}
          value={sheet.description}
        />
      ) : null}
      {columns === 2 ? pair(quantity, unit) : quantityRow(quantity, unit)}
      <SegmentedControl
        accessibilityLabel={t("stock.purchase.price")}
        onChange={(value) =>
          props.onChange({ priceInput: value as "LINE" | "UNIT" })
        }
        options={[
          { label: perUnitLabel(), value: "UNIT" },
          { label: t("stock.purchase.lineTotal"), value: "LINE" },
        ]}
        testID={testIds.priceType}
        value={sheet.priceInput}
      />
      {pair(price, expiration)}
      {props.lastPriceLine ? (
        <Text.Caption value={props.lastPriceLine} />
      ) : null}
    </View>
  );
}

export default PurchaseRowSheetForm;
