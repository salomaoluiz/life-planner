import { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import {
  AmountInput,
  SegmentedControl,
  StatusBanner,
  Text,
  TextField,
} from "@components";
import { useKitTheme } from "@components/utils/useKitTheme";
import { CurrencyCode } from "@domain/entities/financial/Currency";
import { useTranslation } from "@presentation/i18n";
import { SheetState } from "@screens/Stock/models/purchaseSheet";

export interface PurchaseRowSheetFormProps {
  // 2 = web/tablet: quantity and (spec 137) unit side by side, price and expiration side by side.
  columns?: 1 | 2;
  currency: CurrencyCode;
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
  };
}

// The fields of "Marcar item" (spec 120), shared by the purchase screen and the reader (spec 136).
function PurchaseRowSheetForm(props: PurchaseRowSheetFormProps) {
  const { t } = useTranslation();
  const { spacing } = useKitTheme();
  const { sheet, testIds } = props;
  const styles = StyleSheet.create({
    body: { gap: spacing.md },
    cell: { flex: 1 },
    row: { flexDirection: "row", gap: spacing.md },
  });

  function pair(first: ReactNode, second?: ReactNode) {
    if (props.columns !== 2) {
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

  const quantity = (
    <TextField
      keyboardType="decimal-pad"
      label={t("stock.purchase.quantity")}
      onChangeText={(value) => props.onChange({ quantity: value })}
      testID={testIds.quantity}
      value={sheet.quantity}
    />
  );
  const price = (
    <AmountInput
      currency={props.currency}
      label={t("stock.purchase.price")}
      onChange={(priceCents) => props.onChange({ priceCents })}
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
      {pair(quantity)}
      <SegmentedControl
        accessibilityLabel={t("stock.purchase.price")}
        onChange={(value) =>
          props.onChange({ priceInput: value as "LINE" | "UNIT" })
        }
        options={[
          { label: t("stock.purchase.perUnit"), value: "UNIT" },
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
