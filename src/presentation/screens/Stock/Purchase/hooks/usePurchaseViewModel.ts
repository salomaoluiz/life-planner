import { useIsFocused } from "@react-navigation/native";
import { router, useLocalSearchParams } from "expo-router";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { AppState } from "react-native";

import StockDTO from "@application/dto/stock/StockDTO";
import { useCases } from "@application/useCases";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  PurchaseRowEntity,
  PurchaseRowStates,
  PurchaseStatuses,
} from "@domain/entities/stock/PurchaseEntity";
import { ShoppingListDetailEntity } from "@domain/entities/stock/ShoppingListEntity";
import {
  activeBrands,
  brandLabel,
  hideBrands,
  preselectBrand,
} from "@domain/entities/stock/stockBrand";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import { useQuery } from "@infrastructure/fetcher";
import { purchaseQueue, QueueEntry } from "@infrastructure/offlineQueue";
import { subscribeToEvents } from "@infrastructure/sse";
import { uuidv4 } from "@infrastructure/uuid";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useCurrentUserId from "@screens/Stock/hooks/useCurrentUserId";
import usePurchaseRowWriter from "@screens/Stock/hooks/usePurchaseRowWriter";
import { closingNoticeOf } from "@screens/Stock/models/closingNotice";
import {
  parseExpiration,
  SheetState,
  sheetToRowParams,
} from "@screens/Stock/models/purchaseSheet";
import { classifyFailure } from "@screens/Stock/models/quickMovementErrors";

import {
  buildPurchaseModel,
  CartRow,
  PurchaseModel,
  ToBuyRow,
} from "../models/PurchaseUIModel";

export type PurchaseVM = ReturnType<typeof usePurchaseViewModel>;

// Kept here for the importers of the sheet types and of the date parser (moved to models/purchaseSheet, spec 136).
export { parseExpiration };
export type { SheetState };

const REFETCH_DEBOUNCE_MS = 400;
const QUEUE_KINDS = [
  "PURCHASE_DISCARD",
  "PURCHASE_END",
  "PURCHASE_ROW",
  "PURCHASE_ROW_DELETE",
];

function toOverlayRow(entry: QueueEntry): PurchaseRowEntity {
  const payload = entry.payload as Record<string, unknown>;

  return {
    checkedAt: new Date(entry.createdAt).toISOString(),
    description: entry.itemName,
    expirationDate: (payload.expirationDate as string | undefined) ?? undefined,
    id: entry.itemId,
    lineTotalCents: (payload.lineTotalCents as number | undefined) ?? undefined,
    listRowId: payload.listRowId as string | undefined,
    priceInput: payload.priceInput as PurchaseRowEntity["priceInput"],
    quantity: (payload.quantity as number | undefined) ?? undefined,
    state: (payload.state as PurchaseRowStates) ?? PurchaseRowStates.IN_CART,
    unit: payload.unit as StockUnits | undefined,
    unitPriceCents: (payload.unitPriceCents as number | undefined) ?? undefined,
    unknownPrice: false,
  };
}

function usePurchaseViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const currentUserId = useCurrentUserId();
  const { openModal } = useModalNavigation();
  const isFocused = useIsFocused();
  const { getLocale } = useTranslationLocale();
  const [search, setSearch] = useState("");
  const [sheet, setSheet] = useState<SheetState | undefined>();
  const [notice, setNotice] = useState<string | undefined>();
  const [failed, setFailed] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const refetchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const view = useQuery({
    cacheKey: [useCases.getPurchaseUseCase.uniqueName, id ?? ""],
    enabled: !!id,
    fetch: async () => useCases.getPurchaseUseCase.execute({ id }),
  });
  const listId = view.data?.purchase.listId;
  const detail = useQuery<ShoppingListDetailEntity>({
    cacheKey: [useCases.getShoppingListUseCase.uniqueName, listId ?? ""],
    enabled: !!listId,
    fetch: async () =>
      useCases.getShoppingListUseCase.execute({ id: listId as string }),
  });
  const entries = useSyncExternalStore(
    purchaseQueue.subscribe,
    purchaseQueue.getSnapshot,
    purchaseQueue.getSnapshot,
  );
  const mine = useMemo(
    () => entries.filter((entry) => entry.ownerId === id),
    [entries, id],
  );
  const { overlay, pending } = useMemo(() => {
    const rows = new Map<string, PurchaseRowEntity | undefined>();

    for (const entry of mine) {
      if (entry.kind === "PURCHASE_ROW") {
        rows.set(entry.itemId, toOverlayRow(entry));
      } else if (entry.kind === "PURCHASE_ROW_DELETE") {
        rows.set(entry.itemId, undefined);
      }
    }

    return {
      overlay: rows,
      pending: new Set(
        mine
          .filter((entry) => QUEUE_KINDS.includes(entry.kind))
          .map((entry) => entry.itemId),
      ),
    };
  }, [mine]);
  function queuedStatusOf() {
    if (mine.some((entry) => entry.kind === "PURCHASE_END")) {
      return PurchaseStatuses.ENDED;
    }

    return mine.some((entry) => entry.kind === "PURCHASE_DISCARD")
      ? PurchaseStatuses.DISCARDED
      : undefined;
  }

  const queuedStatus = queuedStatusOf();

  const model: PurchaseModel | undefined = useMemo(
    () =>
      view.data
        ? buildPurchaseModel({
            detail: detail.data,
            overlay,
            pending,
            view: view.data,
          })
        : undefined,
    [view.data, detail.data, overlay, pending],
  );

  // Spec 133 FR 18: marking an item row asks for the brand (preselected = the last bought) unless the item shows none.
  const sheetItem = useQuery<StockDTO>({
    cacheKey: [useCases.getStockItemUseCase.uniqueName, sheet?.itemId ?? ""],
    enabled: !!sheet?.itemId,
    fetch: async () =>
      useCases.getStockItemUseCase.execute({ id: sheet?.itemId as string }),
  });
  const brands = useMemo(() => {
    const item = sheetItem.data;

    if (!sheet?.itemId || !item || hideBrands(item.brands)) {
      return { chosen: undefined, options: [] };
    }

    const latest = [...item.lots]
      .filter((lot) => lot.brandId && lot.purchaseDate)
      .sort(
        (a, b) =>
          (b.purchaseDate?.getTime() ?? 0) - (a.purchaseDate?.getTime() ?? 0),
      )[0];

    return {
      chosen: sheet.brandId ?? preselectBrand(item.brands, latest?.brandId)?.id,
      options: activeBrands(item.brands).map((brand) => ({
        defaultName: brand.isDefault,
        hint: sheet.brandPrices?.find((hint) => hint.brandId === brand.id),
        label: brandLabel(brand),
        value: brand.id,
      })),
    };
  }, [sheet, sheetItem.data]);

  // Spec 137 FR 6: a cart row doesn't carry the stock of its item; the item read for the brands has it.
  const sheetWithStock = useMemo(() => {
    if (!sheet || sheet.itemStock !== undefined || !sheetItem.data) {
      return sheet;
    }

    return {
      ...sheet,
      itemStock: sheetItem.data.lots.reduce(
        (sum, lot) => sum + lot.quantity,
        0,
      ),
    };
  }, [sheet, sheetItem.data]);

  const refetchSoon = useCallback(() => {
    clearTimeout(refetchTimer.current);
    refetchTimer.current = setTimeout(() => {
      void view.refetch();
      void detail.refetch();
    }, REFETCH_DEBOUNCE_MS);
  }, [view.refetch, detail.refetch]);

  async function processEntry(entry: QueueEntry) {
    const payload = entry.payload as Record<string, unknown>;

    try {
      if (entry.kind === "PURCHASE_ROW") {
        await useCases.upsertPurchaseRowUseCase.execute({
          ...(payload as Record<string, unknown>),
          clientId: entry.clientId,
          purchaseId: entry.ownerId,
          rowId: entry.itemId,
        });
      } else if (entry.kind === "PURCHASE_ROW_DELETE") {
        await useCases.deletePurchaseRowUseCase.execute({
          clientId: entry.clientId,
          purchaseId: entry.ownerId,
          rowId: entry.itemId,
        });
      } else {
        await useCases.changePurchaseStatusUseCase.execute({
          action: entry.kind === "PURCHASE_END" ? "END" : "DISCARD",
          clientId: entry.clientId,
          id: entry.ownerId,
        });
      }

      return { status: "SENT" as const };
    } catch (error) {
      const failure = classifyFailure(error);

      return failure.kind === "OFFLINE"
        ? { status: "OFFLINE" as const }
        : { reason: failure.reasonKey, status: "DROPPED" as const };
    }
  }

  const flush = useCallback(async () => {
    if (purchaseQueue.list().length === 0) {
      return;
    }

    const result = await purchaseQueue.flush(processEntry);

    if (result.sent.length > 0 || result.dropped.length > 0) {
      await view.refetch();
    }
    if (result.dropped.length > 0) {
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    if (isFocused) {
      void flush();
      void view.refetch();
    }
  }, [isFocused]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void flush();
        void view.refetch();
      }
    });

    return () => subscription.remove();
  }, [flush]);

  // Spec 120 FR 23-25: the events of the list while the shopping mode is open; no polling timer exists.
  useEffect(() => {
    if (!isFocused || !listId) {
      return undefined;
    }

    const stop = subscribeToEvents({
      onMessage: refetchSoon,
      onResync: refetchSoon,
      onStatus: (status) => {
        if (status === "CONNECTED") {
          void flush();
        }
      },
      path: `/v1/stock/shopping-lists/${encodeURIComponent(listId)}/events`,
    });

    return () => {
      stop();
      clearTimeout(refetchTimer.current);
    };
  }, [isFocused, listId]);

  const { removeRow, saveRow, write } = usePurchaseRowWriter({
    flush,
    onConflict: setNotice,
    onFailed: setFailed,
    onWritten: async () => view.refetch(),
    purchaseId: id,
  });

  function onTick(row: ToBuyRow) {
    if (row.otherCart || !view.data) {
      return;
    }

    setSheet({
      brandPrices: row.brandPrices,
      description: row.description,
      expiration: "",
      isNew: true,
      itemId: row.itemId,
      itemStock: row.itemStock,
      itemUnit: row.itemId ? row.unit : undefined,
      listRowId: row.listRowId,
      priceCents: row.lastUnitPriceCents ?? 0,
      priceInput: "UNIT",
      purchaseRowId: row.purchaseRowId,
      quantity: String(row.quantity).replace(".", ","),
      rowId: row.purchaseRowId ?? uuidv4(),
      unit: row.unit,
      unitLocked: (row.itemStock ?? 0) > 0,
    });
  }

  function onCartRowPress(row: CartRow) {
    setSheet({
      brandId: row.brandId,
      description: row.description,
      expiration: row.expirationDate ?? "",
      isNew: false,
      itemId: row.itemId,
      itemUnit: row.itemUnit,
      listRowId: row.listRowId,
      priceCents: row.unitPriceCents ?? 0,
      priceInput: "UNIT",
      quantity:
        row.quantity === undefined
          ? ""
          : String(row.quantity).replace(".", ","),
      rowId: row.id,
      unit: row.unit ?? row.itemUnit ?? StockUnits.UNIT,
      unitLocked: row.unitLocked,
    });
  }

  function onAddOutside() {
    const text = search.trim();

    if (text.length < 2) {
      return;
    }

    setSheet({
      description: text,
      expiration: "",
      isNew: true,
      priceCents: 0,
      priceInput: "UNIT",
      quantity: "1",
      rowId: uuidv4(),
      unit: StockUnits.UNIT,
    });
    setSearch("");
  }

  async function onSheetSave() {
    const current = sheet;

    if (!current) {
      return;
    }

    setSheet(undefined);
    await saveRow(sheetToRowParams(current, brands.chosen));
  }

  async function onSheetNotFound() {
    const current = sheet;

    if (!current?.listRowId) {
      return;
    }

    setSheet(undefined);
    await saveRow({
      description: current.description,
      listRowId: current.listRowId,
      rowId: current.rowId,
      state: PurchaseRowStates.NOT_FOUND,
      unit: current.unit,
    });
  }

  async function onNotFound(row: ToBuyRow) {
    await saveRow({
      description: row.description,
      listRowId: row.listRowId,
      rowId: row.purchaseRowId ?? uuidv4(),
      state: PurchaseRowStates.NOT_FOUND,
      unit: row.unit,
    });
  }

  async function onUndoNotFound(row: ToBuyRow) {
    if (!row.purchaseRowId) {
      return;
    }

    await removeRow(row.purchaseRowId, row.description);
  }

  async function onSheetRemove() {
    const current = sheet;

    setSheet(undefined);

    if (!current || current.isNew) {
      return;
    }

    await removeRow(current.rowId, current.description);
  }

  async function changeStatus(action: "DISCARD" | "END") {
    const kind = action === "END" ? "PURCHASE_END" : "PURCHASE_DISCARD";

    await write(kind, id, id, {}, async (clientId) => {
      await useCases.changePurchaseStatusUseCase.execute({
        action,
        clientId,
        id,
      });
    });
  }

  const status = queuedStatus ?? view.data?.purchase.status;
  // Spec 138 FR 17: the lock and the saved draft (the notice and the label of "Fechar compra").
  const closing = view.data?.purchase.closing;
  const closingDraft = view.data?.purchase.closingDraft;
  const closingKind = closingNoticeOf({
    closing,
    closingDraft,
    userId: currentUserId,
  })?.kind;

  return {
    brands,
    cartCount: model?.cart.length ?? 0,
    closing,
    closingDraft,
    closingKind,
    confirmDiscard,
    currency: toCurrencyCode(view.data?.purchase.currency),
    errorMessageKey:
      view.error && !view.data
        ? ("stock.purchase.errorLoad" as const)
        : undefined,
    failed,
    isEnded: status === PurchaseStatuses.ENDED,
    isLoading: view.isFetching && !view.data,
    isOpen: status === PurchaseStatuses.OPEN,
    languageTag: getLocale().languageTag,
    model,
    notice,
    offlineCount: mine.length,
    onAddOutside,
    onBack: () =>
      router.replace(
        (listId ? `/stock/list/${listId}` : "/stock/lists") as never,
      ),
    onCartRowPress,
    onClose: () => router.push(`/stock/purchase-close/${id}` as never),
    onDiscard: async () => {
      setConfirmDiscard(false);
      await changeStatus("DISCARD");
      router.replace(
        (listId ? `/stock/list/${listId}` : "/stock/lists") as never,
      );
    },
    onDiscardAsk: () =>
      model && model.cart.length > 0
        ? setConfirmDiscard(true)
        : void (async () => {
            await changeStatus("DISCARD");
            router.replace(
              (listId ? `/stock/list/${listId}` : "/stock/lists") as never,
            );
          })(),
    onDiscardCancel: () => setConfirmDiscard(false),
    onEnd: async () => changeStatus("END"),
    onFailedHide: () => setFailed(false),
    onNotFound,
    onNoticeHide: () => setNotice(undefined),
    onReopen: async () => {
      await useCases.changePurchaseStatusUseCase.execute({
        action: "REOPEN",
        id,
      });
      await view.refetch();
    },
    onRetry: async () => view.refetch(),
    // Spec 121 FR 25: the reader adds a row by code to this purchase.
    onScanPress: () => openModal("stock_barcode", { purchaseId: id }),
    onSearchChange: setSearch,
    onSheetChange: (patch: Partial<SheetState>) =>
      setSheet((current) => (current ? { ...current, ...patch } : current)),
    onSheetClose: () => setSheet(undefined),
    onSheetNotFound,
    onSheetRemove,
    onSheetSave,
    onTick,
    onUndoNotFound,
    purchase: view.data,
    search,
    sheet: sheetWithStock,
    visibleToBuy: model
      ? model.toBuy.filter(
          (row) =>
            search.trim().length < 2 ||
            row.description.toLowerCase().includes(search.trim().toLowerCase()),
        )
      : [],
  };
}

export default usePurchaseViewModel;
