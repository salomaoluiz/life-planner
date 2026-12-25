import { useIsFocused } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import StockDTO from "@application/dto/stock/StockDTO";
import StockMovementDTO from "@application/dto/stock/StockMovementDTO";
import { useCases } from "@application/useCases";
import { StockBrandPrices } from "@domain/entities/stock/StockBrandEntity";
import { StockMovementTypes } from "@domain/entities/stock/StockMovementEntity";
import { StockMovementRoutine } from "@domain/entities/stock/StockRoutineEntities";
import { ConsumptionWeekEntity } from "@domain/entities/stock/StockWasteEntity";
import { routineTaskLink } from "@domain/services/routine/routineTaskLink";
import {
  invalidateFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutineStock from "@screens/Routine/hooks/invalidateRoutineStock";
import { localToday } from "@screens/Routine/models/dates";
import StockItemUIModel from "@screens/Stock/models/StockItemUIModel";

import { RoutineTaskRowUI } from "../models/routineTaskRows";
import StockItemDetailsUIModel from "../models/StockItemDetailsUIModel";

export interface Props {
  item: StockItemUIModel;
  onClose: () => void;
  onDeleted: () => void;
}

interface MovementsPage {
  items: StockMovementDTO[];
  nextCursor?: string;
}

function useStockItemDetailsViewModel(props: Props) {
  const { getLocale } = useTranslationLocale();
  const { openModal } = useModalNavigation();
  const router = useRouter();
  // The details sheet lives in the list screen: while a modal route (edit, movement) is open on top, it is hidden.
  const isFocused = useIsFocused();
  const owners = useOwners();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [extraPages, setExtraPages] = useState<MovementsPage[]>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [highlightedLotId, setHighlightedLotId] = useState<string>();
  const id = props.item.id;

  const detail = useQuery<StockDTO>({
    cacheKey: [useCases.getStockItemUseCase.uniqueName, id],
    fetch: async () => useCases.getStockItemUseCase.execute({ id }),
  });
  const firstPage = useQuery<MovementsPage>({
    cacheKey: [useCases.getStockMovementsUseCase.uniqueName, id],
    fetch: async () =>
      useCases.getStockMovementsUseCase.execute({ itemId: id }),
  });
  // Spec 123 FR 19: the 12-week chart (a "stock only" item has no forecast).
  const weeks = useQuery<ConsumptionWeekEntity[]>({
    cacheKey: [useCases.getConsumptionWeeksUseCase.uniqueName, id],
    enabled: detail.data ? !detail.data.stockOnly : false,
    fetch: async () =>
      useCases.getConsumptionWeeksUseCase.execute({ itemId: id }),
  });
  // Spec 133 FR 26: the prices of the brands (market, last purchase, 6-month series), once the item shows brands.
  const brandPrices = useQuery<StockBrandPrices[]>({
    cacheKey: [useCases.getStockBrandPricesUseCase.uniqueName, id],
    enabled: detail.data ? detail.data.brands.length > 0 : false,
    fetch: async () =>
      useCases.getStockBrandPricesUseCase.execute({ itemId: id }),
  });
  const brandUpdate = useMutation({
    cacheKey: [useCases.updateStockBrandUseCase.uniqueName],
    fetch: useCases.updateStockBrandUseCase.execute,
  });
  const brandSplit = useMutation({
    cacheKey: [useCases.splitStockBrandUseCase.uniqueName],
    fetch: useCases.splitStockBrandUseCase.execute,
  });
  const [splitBrandId, setSplitBrandId] = useState<string>();
  const dismiss = useMutation({
    cacheKey: [useCases.dismissLeftoverUseCase.uniqueName],
    fetch: useCases.dismissLeftoverUseCase.execute,
  });
  const deleteItem = useMutation({
    cacheKey: [useCases.deleteStockItemUseCase.uniqueName],
    fetch: useCases.deleteStockItemUseCase.execute,
  });

  // A movement refreshes the first page: the pages loaded after it are stale.
  useEffect(() => {
    setExtraPages([]);
  }, [firstPage.data]);

  // The warning is read from the item: refresh it once the dismissal is stored.
  useEffect(() => {
    if (dismiss.status === "success") {
      void detail.refetch();
    }
  }, [dismiss.status]);

  // A brand edit, archive or split changes the item, its prices and (split) the list.
  useEffect(() => {
    if (brandUpdate.status === "success" || brandSplit.status === "success") {
      setSplitBrandId(undefined);
      void detail.refetch();
      void brandPrices.refetch();
      void invalidateFetcherData([useCases.getStockItemsUseCase.uniqueName]);
    }
  }, [brandUpdate.status, brandSplit.status]);

  useEffect(() => {
    if (deleteItem.status === "success") {
      // Spec 186: the item's routine links went with it.
      void invalidateRoutineStock();
      setIsConfirmOpen(false);
      props.onDeleted();
    }

    if (deleteItem.status === "error") {
      setIsConfirmOpen(false);
    }
  }, [deleteItem.status]);

  const locale = getLocale().languageTag;
  const model = useMemo(
    () =>
      detail.data
        ? new StockItemDetailsUIModel(detail.data, owners.data ?? [], locale)
        : undefined,
    [detail.data, owners.data, locale],
  );
  const pages = firstPage.data ? [firstPage.data, ...extraPages] : [];
  const nextCursor = pages.length
    ? pages[pages.length - 1].nextCursor
    : undefined;
  const history = model?.history(pages.flatMap((page) => page.items)) ?? [];
  const chart = model && weeks.data ? model.chart(weeks.data) : undefined;
  const params = { itemId: id, ownerId: props.item.ownerId };

  async function onLoadMore() {
    if (!nextCursor || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);

    try {
      const page = await useCases.getStockMovementsUseCase.execute({
        cursor: nextCursor,
        itemId: id,
      });

      setExtraPages((current) => [...current, page]);
    } finally {
      setIsLoadingMore(false);
    }
  }

  function onConfirmDelete() {
    if (deleteItem.isFetching) {
      return;
    }

    deleteItem.mutate({ id, ownerId: props.item.ownerId });
  }

  function openMovement(type: StockMovementTypes, lotId?: string) {
    openModal("stock_movement", { ...params, lotId, type });
  }

  // The item sheet lives in the list screen: it closes first, then the push waits one tick (a push in the same tick is lost).
  function openLater(open: () => void) {
    props.onClose();
    setTimeout(open, 0);
  }

  const splitBrand = splitBrandId
    ? model?.brandCards().find((brand) => brand.id === splitBrandId)
    : undefined;

  return {
    brandCards: model?.brandCards(brandPrices.data) ?? [],
    canAddToList: detail.data ? !detail.data.stockOnly : false,
    chart,
    errorKey:
      deleteItem.status === "error"
        ? ("common.errors.generic" as const)
        : undefined,
    hasMore: !!nextCursor,
    highlightedLotId,
    history,
    isBrandBusy: brandUpdate.isFetching || brandSplit.isFetching,
    isConfirmOpen,
    isDeleting: deleteItem.isFetching,
    isDismissing: dismiss.isFetching,
    isFocused,
    isHistoryLoading: firstPage.isFetching && !firstPage.data,
    isLoading: detail.isFetching && !detail.data,
    isLoadingMore,
    loadErrorKey:
      detail.error && !detail.data
        ? ("stock.details.error" as const)
        : undefined,
    model,
    onAddToList: () => openModal("stock_add_to_list", { itemId: id }),
    onAdjust: () => openMovement(StockMovementTypes.ADJUST),
    onArchiveBrand: (brandId: string, archived: boolean) =>
      brandUpdate.mutate({
        archived,
        brandId,
        itemId: id,
        ownerId: props.item.ownerId,
      }),
    onCancelDelete: () => setIsConfirmOpen(false),
    onCancelSplit: () => setSplitBrandId(undefined),
    onConfirmDelete,
    onConfirmSplit: () =>
      splitBrandId
        ? brandSplit.mutate({
            brandId: splitBrandId,
            itemId: id,
            ownerId: props.item.ownerId,
          })
        : undefined,
    onConsume: () => openMovement(StockMovementTypes.CONSUME),
    onDeletePress: () => setIsConfirmOpen(true),
    onDiscard: (lotId: string) =>
      openMovement(StockMovementTypes.DISCARD, lotId),
    onDismissLeftover: (lotId: string) =>
      dismiss.mutate({ dismissed: true, lotId }),
    onEdit: () => openModal("add_new_stock_item", params),
    onEditBrand: (brandId: string) =>
      openModal("stock_brand", { ...params, brandId }),
    onEntry: () => openMovement(StockMovementTypes.ENTRY),
    onLoadMore,
    onMerge: () => openModal("stock_group", params),
    onNewBrand: () => openModal("stock_brand", params),
    onOpen: () => openMovement(StockMovementTypes.OPEN),
    // Spec 186 FR 22: "Open task" of a routine movement: the day of that mark when it is inside the Today window, else the routine.
    onOpenMovementTask: (
      routine: Extract<StockMovementRoutine, { deleted: false }>,
    ) => {
      const link = routineTaskLink({
        dueDate: routine.dueDate,
        routineId: routine.routineId,
        taskId: routine.taskId,
        today: localToday(),
      });

      openLater(() =>
        router.push(
          ("params" in link
            ? { params: link.params, pathname: link.path }
            : link.path) as never,
        ),
      );
    },
    // Spec 186 FR 22: a row of "Used in routines" opens the routine of the task.
    onOpenRoutineTask: (row: RoutineTaskRowUI) =>
      openLater(() =>
        router.push(`/routines/detail/${row.routineId}` as never),
      ),
    onOpenWaste: () => router.push("/stock/waste" as never),
    onRetry: async () => detail.refetch(),
    onSplitPress: (brandId: string) => setSplitBrandId(brandId),
    onViewList: () => router.push("/stock/lists" as never),
    onViewLot: (lotId: string) =>
      setHighlightedLotId((current) => (current === lotId ? undefined : lotId)),
    splitBrand,
  };
}

export default useStockItemDetailsViewModel;
