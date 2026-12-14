import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  PackingItem,
  TripPacking,
} from "@domain/entities/travel/TripPackingEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useCurrentUserId from "@screens/Stock/hooks/useCurrentUserId";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import usePackingToggle from "@screens/Travel/hooks/usePackingToggle";
import { departureText } from "@screens/Travel/models/checklistModel";
import {
  groupPacking,
  packedInScope,
  PackingPerson,
  PackingTab,
  tabCount,
  unpackScopeOf,
  withPackedOverlay,
} from "@screens/Travel/models/packingModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type PackingVM = ReturnType<typeof usePackingViewModel>;

export default usePackingViewModel;

// Spec 156 FR 23: ONE read of the whole list; the tabs, the person chips and the category cards run on the client.
function usePackingViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const userId = useCurrentUserId();
  const today = localToday();
  const [tab, setTab] = useState<PackingTab>("missing");
  const [person, setPerson] = useState<PackingPerson>("all");
  const [menu, setMenu] = useState(false);
  const [confirmUnpack, setConfirmUnpack] = useState(false);
  const [renaming, setRenaming] = useState<{ key: string; name: string }>();
  const [renameText, setRenameText] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [actionFailed, setActionFailed] = useState(false);
  const toggle = usePackingToggle();

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const query = useQuery<TripPacking>({
    cacheKey: travelKeys.packing(id),
    fetch: async () => useCases.getTripPackingUseCase.execute({ tripId: id }),
  });
  const packing = query.data;
  const trip = tripQuery.data;
  const items = useMemo(
    () => withPackedOverlay(packing?.items ?? [], toggle.overlay, userId),
    [packing, toggle.overlay, userId],
  );
  const travelers = packing?.lookups?.travelers ?? [];
  const me = travelers.find((traveler) => traveler.isMe);
  const groups = useMemo(
    () => groupPacking(items, packing?.categories ?? [], tab, person),
    [items, packing, tab, person],
  );
  const packed = items.filter((item) => !!item.packedAt).length;
  const unpackScope = unpackScopeOf(person);
  const unpackName =
    travelers.find((traveler) => traveler.id === person)?.name ?? "";

  async function run(work: () => Promise<unknown>) {
    setActionFailed(false);
    try {
      await work();
      await invalidateTravel();
    } catch {
      setActionFailed(true);
    }
  }

  async function onQuickAdd(category: string, key: string) {
    const name = (drafts[key] ?? "").trim();

    if (name === "") {
      return;
    }

    setDrafts((current) => ({ ...current, [key]: "" }));
    await run(async () =>
      useCases.createPackingItemsUseCase.execute({
        category,
        name,
        travelerId: travelers.some((traveler) => traveler.id === person)
          ? person
          : undefined,
        tripId: id,
      }),
    );
  }

  return {
    actionFailed,
    canWrite: !!packing?.canWrite && !trip?.readOnly,
    confirmUnpack,
    counts: {
      packed,
      toBuy: items.filter((item) => item.toBuy).length,
      total: items.length,
    },
    departure: trip ? departureText(trip, today, languageTag) : undefined,
    drafts,
    errorKey:
      query.error && !packing ? ("travel.packing.error" as const) : undefined,
    failed: toggle.failed,
    groups,
    id,
    isEmpty: !!packing && items.length === 0,
    isLoading: query.isFetching && !packing,
    lookups: packing?.lookups,
    menu,
    onAdd: () => openModal("travel_packing_item", { tripId: id }),
    onApply: () =>
      openModal("travel_packing_apply", {
        tripId: id,
        ...(travelers.some((traveler) => traveler.id === person)
          ? { travelerId: person }
          : {}),
      }),
    onBack: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onBought: async (item: PackingItem) =>
      run(async () =>
        useCases.updatePackingItemUseCase.execute({
          id: item.id,
          toBuy: false,
        }),
      ),
    onDismissFailure: () => {
      toggle.onDismissFailure();
      setActionFailed(false);
    },
    onDraftChange: (key: string, value: string) =>
      setDrafts((current) => ({ ...current, [key]: value })),
    onEdit: (item: PackingItem) =>
      openModal("travel_packing_item", { itemId: item.id, tripId: id }),
    onMenu: setMenu,
    onPerson: setPerson,
    onQuickAdd,
    onRenameCancel: () => setRenaming(undefined),
    onRenameOpen: (key: string, name: string) => {
      setRenaming({ key, name });
      setRenameText(name);
    },
    onRenameSave: async () => {
      const next = renameText.trim();

      if (!renaming || next === "") {
        return;
      }

      setRenaming(undefined);
      await run(async () =>
        useCases.renamePackingCategoryUseCase.execute({
          from: renaming.name,
          to: next,
          tripId: id,
        }),
      );
    },
    onRenameText: setRenameText,
    onRetry: async () => query.refetch(),
    onSaveAsTemplate: () =>
      openModal("travel_packing_save_template", { tripId: id }),
    onTab: (value: string) => setTab(value as PackingTab),
    onToggle: toggle.toggle,
    onUnpackCancel: () => setConfirmUnpack(false),
    onUnpackConfirm: async () => {
      setConfirmUnpack(false);
      await run(async () =>
        useCases.unpackTripItemsUseCase.execute({ tripId: id, ...unpackScope }),
      );
    },
    onUnpackRequest: () => setConfirmUnpack(true),
    people: [
      { key: "all", testID: "all" },
      ...(me ? [{ key: me.id, testID: "me" }] : []),
      ...travelers
        .filter((traveler) => !traveler.isMe)
        .map((traveler, index) => ({
          key: traveler.id,
          name: traveler.name,
          testID: String(index),
        })),
      { key: "shared", testID: "shared" },
      { key: "toBuy", testID: "toBuy" },
    ] as { key: string; name?: string; testID: string }[],
    person,
    renameText,
    renaming,
    tab,
    tabs: [
      { count: tabCount(items, "missing", person), value: "missing" },
      { count: tabCount(items, "all", person), value: "all" },
      { count: tabCount(items, "packed", person), value: "packed" },
    ] as const,
    today,
    trip,
    tripDays: packing?.tripDays ?? 1,
    unpackCount: packedInScope(items, person),
    unpackName,
    unpackScope: unpackScope.scope,
  };
}
