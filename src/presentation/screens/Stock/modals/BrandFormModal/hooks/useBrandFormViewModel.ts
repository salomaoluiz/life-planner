import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import StockDTO from "@application/dto/stock/StockDTO";
import { useCases } from "@application/useCases";
import { StockBarcodeInUse, StockBrandRule } from "@domain/entities/errors";
import { cleanBarcode } from "@domain/entities/stock/barcode";
import {
  invalidateFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export type BrandFormVM = ReturnType<typeof useBrandFormViewModel>;

export default useBrandFormViewModel;

// "4,29" or "4.29" (reais) to cents; empty or invalid = no price.
export function parsePriceCents(text: string): number | undefined {
  const value = Number(text.trim().replace(",", "."));

  return text.trim() && Number.isFinite(value) && value >= 0
    ? Math.round(value * 100)
    : undefined;
}

function formatPrice(cents?: number) {
  return cents === undefined ? "" : (cents / 100).toFixed(2).replace(".", ",");
}

// Spec 133: the form of a brand. Without `brandId` it creates one; with it, it edits (and moves codes).
function useBrandFormViewModel() {
  const { closeModal } = useModalNavigation();
  const params = useLocalSearchParams<{
    barcode?: string;
    brandId?: string;
    itemId: string;
    ownerId: string;
  }>();
  const isEdit = !!params.brandId;

  const item = useQuery<StockDTO>({
    cacheKey: [useCases.getStockItemUseCase.uniqueName, params.itemId],
    fetch: async () =>
      useCases.getStockItemUseCase.execute({ id: params.itemId }),
  });
  const create = useMutation({
    cacheKey: [useCases.createStockBrandUseCase.uniqueName],
    fetch: useCases.createStockBrandUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateStockBrandUseCase.uniqueName],
    fetch: useCases.updateStockBrandUseCase.execute,
  });
  const brand = item.data?.brands.find((entry) => entry.id === params.brandId);

  const [name, setName] = useState<string>();
  const [description, setDescription] = useState<string>();
  const [barcode, setBarcode] = useState<string>();
  const [price, setPrice] = useState<string>();
  const [notes, setNotes] = useState<string>();
  const [submitted, setSubmitted] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  const values = {
    barcode: barcode ?? params.barcode ?? brand?.barcodes[0] ?? "",
    description: description ?? brand?.description ?? "",
    name: name ?? (brand?.isDefault ? "" : (brand?.name ?? "")),
    notes: notes ?? brand?.notes ?? "",
    price: price ?? formatPrice(brand?.estimatedUnitPriceCents),
  };
  const mutation = isEdit ? update : create;
  const nameMissing = submitted && !values.name.trim() && !brand?.isDefault;

  useEffect(() => {
    if (mutation.status === "success") {
      void invalidateFetcherData([useCases.getStockItemUseCase.uniqueName]);
      void invalidateFetcherData([useCases.getStockItemsUseCase.uniqueName]);
      void invalidateFetcherData([
        useCases.getStockBrandPricesUseCase.uniqueName,
      ]);
      closeModal();
    }
  }, [mutation.status]);

  function onSave() {
    setSubmitted(true);

    if (mutation.isFetching || !item.data) {
      return;
    }

    const typedName = values.name.trim();

    if (!typedName && !brand?.isDefault) {
      return;
    }

    const code = cleanBarcode(values.barcode) ?? "";
    const estimated = parsePriceCents(values.price);

    if (!isEdit) {
      create.mutate({
        barcode: code || undefined,
        description: values.description.trim() || undefined,
        estimatedUnitPriceCents: estimated,
        itemId: params.itemId,
        name: typedName,
        ownerId: params.ownerId,
      });

      return;
    }

    const held = brand?.barcodes ?? [];

    update.mutate({
      addBarcodes: code && !held.includes(code) ? [code] : undefined,
      brandId: params.brandId as string,
      description: values.description.trim() || null,
      estimatedUnitPriceCents: estimated ?? null,
      itemId: params.itemId,
      name: typedName || undefined,
      notes: values.notes.trim() || null,
      ownerId: params.ownerId,
      removeBarcodes: held.filter((held_) => held_ !== code).length
        ? held.filter((held_) => held_ !== code)
        : undefined,
    });
  }

  function errorKey(): TranslationKeys | undefined {
    if (mutation.status !== "error") {
      return undefined;
    }

    if (mutation.error instanceof StockBarcodeInUse) {
      return "stock.brandForm.inUse";
    }

    if (
      mutation.error instanceof StockBrandRule &&
      mutation.error.reason === "BRAND_DUPLICATE"
    ) {
      return "stock.brandForm.duplicate";
    }

    return "common.errors.generic";
  }

  return {
    barcodeError: mutation.error instanceof StockBarcodeInUse,
    errorKey: errorKey(),
    inUse:
      mutation.error instanceof StockBarcodeInUse
        ? { brand: "", item: mutation.error.description }
        : undefined,
    isEdit,
    isLoading: item.isFetching && !item.data,
    isSaving: mutation.isFetching,
    isScanning,
    itemName: item.data?.description ?? "",
    nameError: nameMissing
      ? ("stock.brandForm.nameRequired" as TranslationKeys)
      : undefined,
    onClose: () => closeModal(),
    onSave,
    onScanClose: () => setIsScanning(false),
    onScanned: (code: string) => {
      setBarcode(code);
      setIsScanning(false);
    },
    onScanOpen: () => setIsScanning(true),
    setBarcode,
    setDescription,
    setName,
    setNotes,
    setPrice,
    values,
  };
}
