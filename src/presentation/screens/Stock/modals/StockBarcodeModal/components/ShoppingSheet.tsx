import { StyleSheet, View } from "react-native";

import { Button, Text } from "@components";
import { formatAmount } from "@components/AmountText/formatAmount";
import { useKitTheme } from "@components/utils/useKitTheme";
import { useTranslation } from "@presentation/i18n";
import PurchaseRowSheetForm from "@screens/Stock/components/PurchaseRowSheetForm";
import { sheetQuantityError } from "@screens/Stock/models/purchaseSheet";

import { StockBarcodeVM } from "../hooks";
import { lineTotalOf } from "../models/ScanSheetUIModel";
import stockBarcodeTestIds from "../testIds";

interface Props {
  columns?: 1 | 2;
  vm: StockBarcodeVM;
}

// "Remover" and "Salvar e ler o próximo" (FR 4, 6).
export function ShoppingSheetActions({ vm }: Pick<Props, "vm">) {
  const { t } = useTranslation();

  return (
    <>
      <Button.Ghost
        label={t("stock.purchase.unmark")}
        onPress={vm.onShoppingSheetRemove}
        testID={stockBarcodeTestIds.sheetRemove}
      />
      <Button.Primary
        disabled={
          vm.shoppingSheet
            ? !!sheetQuantityError(vm.shoppingSheet.sheet)
            : false
        }
        label={t("stock.barcode.sheet.saveNext")}
        onPress={vm.onShoppingSheetSave}
        testID={stockBarcodeTestIds.sheetSave}
      />
    </>
  );
}

// Web / tablet right column: the header of the row, its fields and the actions (the reader stays on the left).
export function ShoppingSheetColumn({ vm }: Pick<Props, "vm">) {
  const subtitle = useShoppingSheetSubtitle(vm);
  const { spacing } = useKitTheme();
  const styles = StyleSheet.create({
    actions: {
      flexDirection: "row",
      gap: spacing.md,
      justifyContent: "flex-end",
    },
    root: { gap: spacing.lg },
  });

  return (
    <View style={styles.root} testID={stockBarcodeTestIds.shoppingSheet}>
      <View>
        <Text.Heading value={vm.shoppingSheet?.sheet.description ?? ""} />
        <Text.Caption value={subtitle} />
      </View>
      <ShoppingSheetForm columns={2} vm={vm} />
      <View style={styles.actions}>
        <ShoppingSheetActions vm={vm} />
      </View>
    </View>
  );
}

// The "Marcar item" fields of the row a scan created or updated (spec 136 FR 2-3, 9-11).
export function ShoppingSheetForm({ columns, vm }: Props) {
  const { t } = useTranslation();
  const model = vm.shoppingSheet;

  if (!model) {
    return null;
  }

  const total = lineTotalOf(model.sheet);
  const lastPrice = model.lastPrice
    ? t("stock.barcode.sheet.lastPrice", {
        date: shortDay(model.lastPrice.date),
        price: formatAmount(model.lastPrice.cents, vm.languageTag, vm.currency),
      })
    : undefined;
  const totalText =
    total === undefined
      ? undefined
      : t("stock.barcode.sheet.total", {
          total: formatAmount(total, vm.languageTag, vm.currency),
        });

  return (
    <PurchaseRowSheetForm
      columns={columns}
      currency={vm.currency}
      focusPrice={!model.nameHint}
      lastPriceLine={
        [lastPrice, totalText].filter(Boolean).join(" · ") || undefined
      }
      nameHint={model.nameHint ? t("stock.barcode.sheet.nameHint") : undefined}
      notice={
        model.rescanCount === undefined
          ? undefined
          : t("stock.barcode.sheet.rescan", { count: model.rescanCount })
      }
      onChange={vm.onShoppingSheetChange}
      sheet={model.sheet}
      showName={model.showName}
      testIds={{
        expiration: stockBarcodeTestIds.sheetExpiration,
        name: stockBarcodeTestIds.sheetName,
        notice: stockBarcodeTestIds.sheetRescanNotice,
        price: stockBarcodeTestIds.sheetPrice,
        priceType: stockBarcodeTestIds.sheetPriceType,
        quantity: stockBarcodeTestIds.sheetQuantity,
        unit: stockBarcodeTestIds.sheetUnit,
        unitHelper: stockBarcodeTestIds.sheetUnitHelper,
      }}
    />
  );
}

// "Item do estoque · na lista" (FR 8).
export function useShoppingSheetSubtitle(vm: StockBarcodeVM): string {
  const { t } = useTranslation();
  const model = vm.shoppingSheet;
  const sources = {
    sourceItem: t("stock.barcode.sheet.sourceItem"),
    sourceNone: t("stock.barcode.sheet.sourceNone"),
    sourceSuggested: t("stock.barcode.sheet.sourceSuggested"),
  };

  if (!model) {
    return "";
  }

  return [
    sources[model.sourceKey],
    model.onList ? t("stock.barcode.sheet.onList") : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
}

// dd/mm of an ISO day (the "Último preço: R$ X em 12/11" helper).
function shortDay(day: string): string {
  const match = /^\d{4}-(\d{2})-(\d{2})/.exec(day);

  return match ? `${match[2]}/${match[1]}` : day;
}
