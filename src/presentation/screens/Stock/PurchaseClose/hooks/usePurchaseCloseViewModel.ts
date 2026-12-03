import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import StockDTO from "@application/dto/stock/StockDTO";
import { useCases } from "@application/useCases";
import {
  ApiBusinessError,
  GenericError,
  StockBrandRule,
} from "@domain/entities/errors";
import { toCurrencyCode } from "@domain/entities/financial/Currency";
import {
  PurchaseRowEntity,
  PurchaseRowStates,
} from "@domain/entities/stock/PurchaseEntity";
import { activeBrands, brandLabel } from "@domain/entities/stock/stockBrand";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import { invalidateFetcherData, useQuery } from "@infrastructure/fetcher";
import { uuidv4 } from "@infrastructure/uuid";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { toTreeNodes } from "@presentation/utils/categoryTreeNodes";
import { todayIso } from "@screens/Stock/modals/StartPurchaseModal/hooks/useStartPurchaseViewModel";
import { parseExpiration } from "@screens/Stock/Purchase/hooks/usePurchaseViewModel";
import { compareCartRows } from "@screens/Stock/Purchase/models/PurchaseUIModel";

import { lockConflictOf, lostLockOf } from "../models/ClosingLock";
import {
  applyDraft,
  breakdownOf,
  CloseStep,
  parseWeight,
  RowEdit,
  toDraft,
  visibleSteps,
} from "../models/ClosingModel";
import useClosingDraftSave from "./useClosingDraftSave";
import useClosingLock from "./useClosingLock";

export type PurchaseCloseVM = ReturnType<typeof usePurchaseCloseViewModel>;

type ErrorKey =
  | "stock.close.errorDefault"
  | "stock.close.errorPrice"
  | "stock.close.errorWeight"
  | "stock.purchase.brandRequired"
  | "stock.purchase.errorSave";

function codeOf(error: unknown): string | undefined {
  if (!(error instanceof GenericError)) {
    return undefined;
  }

  const cause = error.context.error;

  return cause instanceof ApiBusinessError
    ? (cause.body?.code as string | undefined)
    : undefined;
}

function isoDate(text: string): string | undefined {
  const parsed = parseExpiration(text);

  return typeof parsed === "string" ? parsed : undefined;
}

export default usePurchaseCloseViewModel;

function usePurchaseCloseViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getLocale } = useTranslationLocale();
  const owners = useOwners();
  const [stepIndex, setStepIndex] = useState(0);
  const [receiptTotalCents, setReceiptTotal] = useState(0);
  const [edits, setEdits] = useState<Record<string, RowEdit | undefined>>({});
  const [matches, setMatches] = useState<Record<string, string | undefined>>(
    {},
  );
  const [accepted, setAccepted] = useState<Record<string, boolean | undefined>>(
    {},
  );
  const [source, setSource] = useState<
    undefined | { id: string; type: "ACCOUNT" | "CARD" }
  >();
  const [dateText, setDateText] = useState("");
  const [defaultCategoryId, setDefaultCategoryId] = useState<
    string | undefined
  >();
  const [errorKey, setErrorKey] = useState<ErrorKey | undefined>();
  const [saving, setSaving] = useState(false);
  // Spec 138: the wizard state is restored from the saved draft once, after the lock is taken and the preview is fresh.
  const [hydrated, setHydrated] = useState(false);
  const [restoreTick, setRestoreTick] = useState(0);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [confirmTakeBack, setConfirmTakeBack] = useState(false);
  const restoring = useRef(true);
  // Spec 133 FR 18: the item rows the API refused for lack of a brand, and the brand picked for each.
  const [brandRows, setBrandRows] = useState<string[]>([]);
  const [brandChoices, setBrandChoices] = useState<Record<string, string>>({});

  const view = useQuery({
    cacheKey: [useCases.getPurchaseUseCase.uniqueName, id ?? ""],
    enabled: !!id,
    fetch: async () => useCases.getPurchaseUseCase.execute({ id }),
  });
  const purchase = view.data?.purchase;
  // staleTime 0: a cached preview can hold an older draft; the draft is read fresh every time the wizard opens.
  const preview = useQuery({
    cacheKey: [useCases.getClosePreviewUseCase.uniqueName, id ?? ""],
    enabled: !!id,
    fetch: async () => useCases.getClosePreviewUseCase.execute({ id }),
    staleTime: 0,
  });
  const list = useQuery({
    cacheKey: [
      useCases.getShoppingListUseCase.uniqueName,
      purchase?.listId ?? "",
    ],
    enabled: !!purchase,
    fetch: async () =>
      useCases.getShoppingListUseCase.execute({
        id: purchase?.listId as string,
      }),
  });
  const brandItems = useQuery<Record<string, StockDTO>>({
    cacheKey: [
      useCases.getStockItemUseCase.uniqueName,
      "close-brands",
      brandRows.join(","),
    ],
    enabled: brandRows.length > 0,
    fetch: async () => {
      const entries = await Promise.all(
        brandRows.map(async (rowId) => {
          const row = (view.data?.rows ?? []).find(
            (entry) => entry.id === rowId,
          );
          const itemId = row?.itemId ?? matches[rowId];

          return itemId
            ? ([
                rowId,
                await useCases.getStockItemUseCase.execute({ id: itemId }),
              ] as const)
            : undefined;
        }),
      );

      return Object.fromEntries(entries.filter((entry) => !!entry));
    },
  });
  const ownerIds = useMemo(
    () => (owners.data ?? []).map((owner) => owner.id),
    [owners.data],
  );
  const accounts = useQuery({
    cacheKey: [useCases.getFinancialAccountsUseCase.uniqueName, "stock-close"],
    enabled: ownerIds.length > 0,
    fetch: async () => useCases.getFinancialAccountsUseCase.execute(ownerIds),
  });
  const cards = useQuery({
    cacheKey: [
      useCases.getFinancialCreditCardsUseCase.uniqueName,
      "stock-close",
    ],
    enabled: ownerIds.length > 0,
    fetch: async () =>
      useCases.getFinancialCreditCardsUseCase.execute(ownerIds),
  });
  const categories = useQuery({
    cacheKey: [
      useCases.getFinancialCategoriesUseCase.uniqueName,
      "stock-close",
    ],
    enabled: ownerIds.length > 0,
    fetch: async () => useCases.getFinancialCategoriesUseCase.execute(ownerIds),
  });

  const userId = (owners.data ?? []).find((owner) => owner.type === "USER")?.id;
  // Declared before the lock, so on leave the last draft is flushed before the lock is released.
  const flushDraft = useRef<() => Promise<void>>();
  const lock = useClosingLock({
    beforeRelease: async () => flushDraft.current?.(),
    id,
    listId: purchase?.listId,
    userId,
  });

  const cartRows: PurchaseRowEntity[] = (view.data?.rows ?? [])
    .filter((row) => row.state === PurchaseRowStates.IN_CART)
    .sort(compareCartRows);
  const cartOrder = new Map(cartRows.map((row, index) => [row.id, index]));
  function byCartOrder(left: { rowId: string }, right: { rowId: string }) {
    return (cartOrder.get(left.rowId) ?? 0) - (cartOrder.get(right.rowId) ?? 0);
  }
  // Spec 137 FR 10/11: rows in another unit than their item once the item got stock; closing waits for them.
  const unitConflicts = preview.data?.unitConflicts ?? [];
  const missing = new Set(preview.data?.missingPrices ?? []);
  const weightRows = new Set(preview.data?.unknownWeight ?? []);
  const newItems = [...(preview.data?.newItems ?? [])].sort(byCartOrder);
  const expirations = [...(preview.data?.expirations ?? [])].sort(byCartOrder);
  const steps = visibleSteps({
    hasExpirations: expirations.length > 0,
    hasNewItems: newItems.length > 0,
  });
  const step: CloseStep = steps[Math.min(stepIndex, steps.length - 1)];
  const breakdown = breakdownOf({ edits, receiptTotalCents, rows: cartRows });
  const readOnly = lock.lost !== undefined;
  const draftSave = useClosingDraftSave({
    draft: toDraft({
      accepted,
      brandChoices,
      dateText,
      defaultCategoryId,
      edits,
      matches,
      receiptTotalCents,
      source,
      step,
    }),
    enabled: hydrated && !readOnly && lock.ready,
    id,
    onLost: lock.markLost,
    userId,
  });

  flushDraft.current = draftSave.flush;

  useEffect(() => {
    if (
      !restoring.current ||
      !lock.ready ||
      preview.isFetching ||
      !preview.data ||
      !view.data
    ) {
      return;
    }

    restoring.current = false;

    if (preview.data.draft) {
      const restored = applyDraft(preview.data.draft, steps);

      setAccepted(restored.accepted);
      setBrandChoices(restored.brandChoices);
      setDateText(restored.dateText);
      setDefaultCategoryId(restored.defaultCategoryId);
      setEdits(restored.edits);
      setMatches(restored.matches);
      setReceiptTotal(restored.receiptTotalCents);
      setSource(restored.source);
      setStepIndex(restored.stepIndex);
    }

    setHydrated(true);
  }, [lock.ready, preview.isFetching, preview.data, view.data, restoreTick]);
  const currency = toCurrencyCode(purchase?.currency);
  const date = dateText || todayIso();
  const accountOptions = (accounts.data ?? []).filter(
    (account) =>
      account.status === "ACTIVE" &&
      account.ownerId === list.data?.list.ownerId &&
      toCurrencyCode(account.currency) === currency,
  );
  const cardOptions = (cards.data ?? []).filter(
    (card) =>
      card.status === "ACTIVE" &&
      card.ownerId === list.data?.list.ownerId &&
      toCurrencyCode(card.currency) === currency,
  );
  const expenseCategories = (categories.data ?? []).filter(
    (category) => category.type === "EXPENSE" && category.status !== "ARCHIVED",
  );
  const needsDefault =
    preview.data?.needsDefaultFinanceCategory === true &&
    !list.data?.list.defaultFinanceCategoryId;

  function patchEdit(rowId: string, patch: RowEdit) {
    setEdits((current) => ({
      ...current,
      [rowId]: { ...current[rowId], ...patch },
    }));
  }

  function validateStep(): ErrorKey | undefined {
    if (step === "prices") {
      const lacksWeight = [...weightRows].some(
        (rowId) => parseWeight(edits[rowId]?.weight) === undefined,
      );

      if (lacksWeight) {
        return "stock.close.errorWeight";
      }

      return breakdown.mode === "TOTAL_BELOW" || breakdown.mode === "UNPRICED"
        ? "stock.close.errorPrice"
        : undefined;
    }

    if (step === "payment" && needsDefault && !defaultCategoryId) {
      return "stock.close.errorDefault";
    }

    return undefined;
  }

  function onContinue() {
    const error = validateStep();

    setErrorKey(error);

    if (!error) {
      setStepIndex((current) => Math.min(current + 1, steps.length - 1));
    }
  }

  // FR 11: the row goes back to the unit of its item (the API checks the quantity against it).
  async function onUseUnit(rowId: string, unit: StockUnits) {
    try {
      await useCases.upsertPurchaseRowUseCase.execute({
        clientId: uuidv4(),
        purchaseId: id,
        rowId,
        state: PurchaseRowStates.IN_CART,
        unit,
      });
      setErrorKey(undefined);
    } catch {
      setErrorKey("stock.purchase.errorSave");
    }

    await Promise.all([view.refetch(), preview.refetch()]);
  }

  // FR 9: "Continuar aqui" / "Assumir de volta": takes the lock again and reloads the draft from the server.
  async function onRetake(takeOver: boolean) {
    setConfirmTakeBack(false);
    restoring.current = false;
    setHydrated(false);

    if (!(await lock.take(takeOver))) {
      return;
    }

    await preview.refetch();
    restoring.current = true;
    setRestoreTick((tick) => tick + 1);
  }

  // FR 15: "Recomeçar fechamento" deletes the draft and goes back to step 1 with the defaults.
  async function onRestart() {
    setConfirmRestart(false);
    setErrorKey(undefined);
    restoring.current = false;
    setHydrated(false);

    try {
      await useCases.clearClosingDraftUseCase.execute(id);
    } catch {
      setErrorKey("stock.purchase.errorSave");
    }

    setAccepted({});
    setBrandChoices({});
    setDateText("");
    setDefaultCategoryId(undefined);
    setEdits({});
    setMatches({});
    setReceiptTotal(0);
    setSource(undefined);
    setStepIndex(0);
    await preview.refetch();
    restoring.current = true;
    setRestoreTick((tick) => tick + 1);
  }

  function onBackStep() {
    setErrorKey(undefined);

    if (stepIndex === 0) {
      router.back();
    } else {
      setStepIndex((current) => current - 1);
    }
  }

  async function onFinish() {
    const error = validateStep();

    setErrorKey(error);

    if (error || !purchase || !source || saving) {
      return;
    }

    setSaving(true);

    try {
      await useCases.closePurchaseUseCase.execute({
        accountId: source.type === "ACCOUNT" ? source.id : undefined,
        clientId: uuidv4(),
        creditCardId: source.type === "CARD" ? source.id : undefined,
        date: isoDate(date.includes("/") ? date : "") ?? date,
        defaultFinanceCategoryId: defaultCategoryId,
        id,
        receiptTotalCents,
        rows: cartRows.map((row) => {
          const edit = edits[row.id];
          const expiration = expirations.find((item) => item.rowId === row.id);

          return {
            brandId: brandChoices[row.id],
            expirationDate:
              expiration && accepted[row.id]
                ? expiration.suggestedDate
                : undefined,
            itemId: matches[row.id],
            quantity: parseWeight(edit?.weight),
            rowId: row.id,
            unitPriceCents:
              edit?.priceCents && edit.priceCents > 0
                ? edit.priceCents
                : undefined,
            unknownPrice: edit?.unknown === true ? true : undefined,
          };
        }),
      });
      await invalidateFetcherData();
      router.replace(`/stock/list/${purchase.listId}` as never);
    } catch (failure) {
      const code = codeOf(failure);

      if (
        failure instanceof StockBrandRule &&
        failure.reason === "ROW_BRAND_REQUIRED"
      ) {
        setBrandRows(failure.rowIds);
        setErrorKey("stock.purchase.brandRequired");

        return;
      }

      const conflict = lockConflictOf(failure);

      if (conflict) {
        lock.markLost(lostLockOf(conflict, userId));
      }

      // Spec 137 FR 12: stock entered while the closing was open; step 1 lists the rows to bring back.
      if (code === "UNIT_CONFLICT") {
        setStepIndex(0);
        await preview.refetch();
      }

      setErrorKey(
        ({
          PURCHASE_DEFAULT_FINANCE_CATEGORY_REQUIRED:
            "stock.close.errorDefault",
          PURCHASE_PRICE_REQUIRED: "stock.close.errorPrice",
          PURCHASE_TOTAL_BELOW_ITEMS: "stock.close.errorPrice",
          PURCHASE_WEIGHT_REQUIRED: "stock.close.errorWeight",
        }[code ?? ""] as ErrorKey | undefined) ?? "stock.purchase.errorSave",
      );
    } finally {
      setSaving(false);
    }
  }

  return {
    accepted,
    accountOptions,
    brandChoices,
    brandOptions: (rowId: string) => {
      const item = brandItems.data?.[rowId];

      return item
        ? activeBrands(item.brands).map((brand) => ({
            defaultName: brand.isDefault,
            label: brandLabel(brand),
            value: brand.id,
          }))
        : [];
    },
    brandRows,
    breakdown,
    cardOptions,
    confirmRestart,
    confirmTakeBack,
    currency,
    dateText: date,
    defaultCategoryId,
    draftNotice: preview.data?.draftChanges,
    draftStatus: draftSave.status,
    edits,
    errorKey,
    expenseCategories,
    expenseCategoryNodes: toTreeNodes(expenseCategories),
    expirations,
    isLoading: view.isFetching && !view.data,
    languageTag: getLocale().languageTag,
    lost: lock.lost,
    marketId: purchase?.marketId,
    matches,
    missingPrices: missing,
    needsDefault,
    newItems,
    onBackStep,
    onBrandChoice: (rowId: string, brandId: string) =>
      setBrandChoices((current) => ({ ...current, [rowId]: brandId })),
    onContinue,
    onDateChange: setDateText,
    onDefaultCategoryChange: setDefaultCategoryId,
    onExpirationToggle: (rowId: string) =>
      setAccepted((current) => ({ ...current, [rowId]: !current[rowId] })),
    onFinish,
    onMatch: (rowId: string, itemId?: string) =>
      setMatches((current) => ({ ...current, [rowId]: itemId })),
    onPriceChange: (rowId: string, priceCents: number) =>
      patchEdit(rowId, { priceCents, unknown: false }),
    onReceiptChange: setReceiptTotal,
    onRestart,
    onRestartAsk: () => setConfirmRestart(true),
    onRestartCancel: () => setConfirmRestart(false),
    onRetake,
    onRetrySave: draftSave.retry,
    onSourceChange: setSource,
    onTakeBackAsk: () => setConfirmTakeBack(true),
    onTakeBackCancel: () => setConfirmTakeBack(false),
    onToPurchase: () => router.replace(`/stock/purchases/${id}` as never),
    onUnknownToggle: (rowId: string) =>
      patchEdit(rowId, { unknown: !edits[rowId]?.unknown }),
    onUseUnit,
    onWeightChange: (rowId: string, weight: string) =>
      patchEdit(rowId, { weight }),
    previewParts: preview.data?.financeParts,
    readOnly,
    receiptTotalCents,
    rows: cartRows,
    saving,
    source,
    step,
    stepIndex: Math.min(stepIndex, steps.length - 1),
    steps,
    unitConflicts,
    unknownWeight: weightRows,
  };
}
