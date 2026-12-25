import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import StockDTO from "@application/dto/stock/StockDTO";
import { useCases } from "@application/useCases";
import {
  StockBrandRule,
  StockLotAlreadyOpen,
  StockNotEnoughQuantity,
} from "@domain/entities/errors";
import { StockMovementTypes } from "@domain/entities/stock/StockMovementEntity";
import {
  initialInput,
  QuantityInput,
  toQuantity,
} from "@domain/entities/stock/stockQuantity";
import {
  invalidateFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutineStock from "@screens/Routine/hooks/invalidateRoutineStock";
import { parsePriceCents } from "@screens/Stock/modals/BrandFormModal/hooks/useBrandFormViewModel";

import StockMovementUIModel from "../models/StockMovementUIModel";

export type StockMovementVM = ReturnType<typeof useStockMovementViewModel>;

const AUTO_LOT = "";

export default useStockMovementViewModel;

function useStockMovementViewModel() {
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const params = useLocalSearchParams<{
    itemId: string;
    lotId?: string;
    ownerId: string;
    type: string;
  }>();
  const type = (params.type as StockMovementTypes) ?? StockMovementTypes.ENTRY;
  const locale = getLocale().languageTag;

  const item = useQuery<StockDTO>({
    cacheKey: [useCases.getStockItemUseCase.uniqueName, params.itemId],
    fetch: async () =>
      useCases.getStockItemUseCase.execute({ id: params.itemId }),
  });
  const movement = useMutation({
    cacheKey: [useCases.createStockMovementUseCase.uniqueName],
    fetch: useCases.createStockMovementUseCase.execute,
  });

  const model = useMemo(
    () =>
      item.data ? new StockMovementUIModel(item.data, type, locale) : undefined,
    [item.data, type, locale],
  );

  const [quantity, setQuantity] = useState<QuantityInput | undefined>();
  const [lotId, setLotId] = useState<string | undefined>();
  const [reason, setReason] = useState<string | undefined>();
  const [expirationDate, setExpirationDate] = useState<Date | undefined>();
  const [purchaseDate, setPurchaseDate] = useState<Date | undefined>();
  const [note, setNote] = useState("");
  // Spec 133 FR 13: the brand of an ENTRY (preselected), a new one typed inline, the price paid per unit.
  const [brandId, setBrandId] = useState<string | undefined>();
  const [isNewBrand, setIsNewBrand] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandDescription, setNewBrandDescription] = useState("");
  const [newBrandCode, setNewBrandCode] = useState<string | undefined>();
  const [isScanning, setIsScanning] = useState(false);
  const [price, setPrice] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // The defaults come with the item: 1 to open, the whole lot to discard, the lot of the shortcut.
  const defaults = useMemo(() => {
    function defaultReason() {
      if (type !== StockMovementTypes.DISCARD) {
        return "PURCHASE";
      }

      return model?.lotById(params.lotId ?? model.defaultDiscardLotId())
        ?.expirationStatus === "EXPIRED"
        ? "EXPIRED"
        : "OTHER";
    }

    if (!model) {
      return undefined;
    }

    const discardLot =
      type === StockMovementTypes.DISCARD
        ? (params.lotId ?? model.defaultDiscardLotId())
        : undefined;
    const lot = params.lotId ?? discardLot ?? AUTO_LOT;

    return {
      lotId: lot,
      quantity: initialInput(
        model.initialQuantity(discardLot ?? params.lotId),
        model.unit,
      ),
      reason: defaultReason(),
    };
  }, [model, params.lotId, type]);

  const chosenBrand = brandId ?? model?.defaultBrandId;
  const input = quantity ?? defaults?.quantity;
  const chosenLot = lotId ?? defaults?.lotId;
  const chosenReason = reason ?? defaults?.reason;
  // The automatic choice is an empty value in the select and no lot for the API.
  const lotParam = chosenLot === "" ? undefined : chosenLot;
  const value = input && model ? toQuantity(input, model.unit) : undefined;
  const isAdjust = type === StockMovementTypes.ADJUST;
  const quantityError: TranslationKeys | undefined =
    submitted && (value === undefined || (!isAdjust && value <= 0))
      ? "stock.movement.errors.invalid"
      : undefined;

  useEffect(() => {
    if (movement.status === "success") {
      void invalidateFetcherData([useCases.getStockItemUseCase.uniqueName]);
      void invalidateFetcherData([
        useCases.getStockMovementsUseCase.uniqueName,
      ]);
      // Spec 186: the low/out state of the routine links moved.
      void invalidateRoutineStock();
      closeModal();
    }
  }, [movement.status]);

  function onSave() {
    setSubmitted(true);

    if (movement.isFetching || !model || value === undefined) {
      return;
    }

    if (!isAdjust && value <= 0) {
      return;
    }

    const brandChoice =
      model.showsBrand && isNewBrand && newBrandName.trim()
        ? {
            newBrand: {
              barcode: newBrandCode,
              description: newBrandDescription.trim() || undefined,
              name: newBrandName.trim(),
            },
          }
        : { brandId: model.showsBrand ? chosenBrand : undefined };

    movement.mutate({
      ...brandChoice,
      countedQuantity: isAdjust ? value : undefined,
      expirationDate,
      itemId: params.itemId,
      lotId: lotParam,
      note: note.trim() || undefined,
      ownerId: params.ownerId,
      purchaseDate,
      quantity: isAdjust ? undefined : value,
      reason: model.showsReason ? chosenReason : undefined,
      type,
      unitPriceCents:
        model.showsBrand || type === StockMovementTypes.ENTRY
          ? parsePriceCents(price)
          : undefined,
    });
  }

  function errorKey(): TranslationKeys | undefined {
    if (movement.status !== "error") {
      return undefined;
    }

    if (movement.error instanceof StockNotEnoughQuantity) {
      return "stock.movement.errors.notEnough";
    }

    if (movement.error instanceof StockLotAlreadyOpen) {
      return "stock.movement.errors.alreadyOpen";
    }

    if (
      movement.error instanceof StockBrandRule &&
      movement.error.reason === "BRAND_REQUIRED"
    ) {
      return "stock.entryBrand.title";
    }

    return "common.errors.generic";
  }

  // The code read: the brand that owns it, else a new brand carrying the code.
  function onScanned(code: string) {
    const owner = model?.brandByCode(code);

    setIsScanning(false);

    if (owner) {
      setBrandId(owner);
      setIsNewBrand(false);

      return;
    }

    setIsNewBrand(true);
    setNewBrandCode(code);
  }

  return {
    brandOptions: model?.brandOptions ?? [],
    chosenBrand,
    chosenLot: chosenLot ?? AUTO_LOT,
    chosenReason,
    discardValue:
      type === StockMovementTypes.DISCARD
        ? model?.discardValue(lotParam, value)
        : undefined,
    errorKey: errorKey(),
    expirationDate,
    input,
    isLoading: item.isFetching && !item.data,
    isNewBrand,
    isSaving: movement.isFetching,
    isScanning,
    loadErrorKey:
      item.error && !item.data
        ? ("stock.movement.loadError" as const)
        : undefined,
    model,
    newBrandDescription,
    newBrandName,
    note,
    onBrandChange: (value: string) => {
      setBrandId(value);
      setIsNewBrand(false);
    },
    onClose: () => closeModal(),
    onLotChange: setLotId,
    onNewBrand: () => setIsNewBrand((current) => !current),
    onNewBrandDescriptionChange: setNewBrandDescription,
    onNewBrandNameChange: setNewBrandName,
    onNoteChange: setNote,
    onPriceChange: setPrice,
    onQuantityChange: setQuantity,
    onReasonChange: setReason,
    onRetry: async () => item.refetch(),
    onSave,
    onScanClose: () => setIsScanning(false),
    onScanned,
    onScanOpen: () => setIsScanning(true),
    openPreview: model?.openPreview(lotParam, value),
    price,
    purchaseDate,
    quantityError,
    setExpirationDate,
    setPurchaseDate,
    type,
  };
}
