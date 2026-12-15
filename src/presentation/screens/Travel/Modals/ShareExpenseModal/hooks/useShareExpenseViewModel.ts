import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  ShareMode,
  SharePersonInput,
  ShareTargetKind,
  SplitItem,
  SplitItemsPage,
} from "@domain/entities/travel/TripSplitEntities";
import {
  allocate,
  distribution,
} from "@domain/services/travel/shareAllocation";
import { useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ShareExpenseVM = ReturnType<typeof useShareExpenseViewModel>;

export default useShareExpenseViewModel;

export interface ShareRow {
  amount: number;
  checked: boolean;
  id: string;
  name: string;
  part: number;
  weight: string;
}

// Spec 159 FR 7 to 9 ("Web · Dividir gasto"): Shared / Ours, the three modes, the participants with their input and the
// parts the server will store (same algorithm), and the bar "distributed / left to distribute / over the total".
function useShareExpenseViewModel() {
  const params = useLocalSearchParams<{
    targetId: string;
    targetKind: ShareTargetKind;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(params.tripId),
    fetch: async () =>
      useCases.getTripUseCase.execute({
        id: params.tripId,
        today: localToday(),
      }),
  });
  const itemsQuery = useQuery<SplitItemsPage>({
    cacheKey: travelKeys.splitItems(params.tripId, "ALL"),
    fetch: async () =>
      useCases.getSplitItemsUseCase.execute({
        id: params.tripId,
        state: "ALL",
      }),
  });
  const trip = tripQuery.data;
  const item: SplitItem | undefined = itemsQuery.data?.items.find(
    (candidate) =>
      candidate.target.id === params.targetId &&
      candidate.target.kind === params.targetKind,
  );
  const [state, setState] = useState<"OURS" | "SHARED">("SHARED");
  const [mode, setMode] = useState<ShareMode>("EQUAL");
  const [checked, setChecked] = useState<string[]>([]);
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [amounts, setAmounts] = useState<Record<string, number>>({});
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const travelers = trip?.travelers ?? [];

  useEffect(() => {
    if (!item || travelers.length === 0) {
      return;
    }

    setState(item.state === "OURS" ? "OURS" : "SHARED");
    setMode(item.mode ?? "EQUAL");
    setChecked(
      item.people.length > 0
        ? item.people.map((person) => person.travelerId)
        : travelers.map((traveler) => traveler.id),
    );
    setWeights(
      Object.fromEntries(
        item.people.map((person) => [
          person.travelerId,
          String(person.weight ?? 1),
        ]),
      ),
    );
    setAmounts(
      Object.fromEntries(
        item.people.map((person) => [
          person.travelerId,
          person.amount ?? person.part,
        ]),
      ),
    );
    // Only when the item or the trip arrive: typing must not reset the form.
  }, [item?.target.id, trip?.id]);

  const amount = item?.amountBrl ?? 0;
  const household = travelers
    .filter((traveler) => traveler.kind === "MEMBER")
    .map((traveler) => traveler.id);
  const people = travelers
    .map((traveler, position) => ({
      amount: amounts[traveler.id] ?? 0,
      position,
      travelerId: traveler.id,
      weight: Number.parseFloat(weights[traveler.id] ?? "1") || 1,
    }))
    .filter((person) => checked.includes(person.travelerId));
  const parts = useMemo(
    () =>
      allocate({
        amount,
        mode,
        payerGroupTravelerIds: household,
        people,
      }),
    [amount, mode, checked, weights, amounts, trip],
  );
  const bar = distribution(amount, mode, people);
  const rows: ShareRow[] = travelers.map((traveler) => ({
    amount: amounts[traveler.id] ?? 0,
    checked: checked.includes(traveler.id),
    id: traveler.id,
    name: traveler.name,
    part: parts.find((part) => part.travelerId === traveler.id)?.part ?? 0,
    weight: weights[traveler.id] ?? "1",
  }));
  const canSave =
    !saving &&
    !!item &&
    (state === "OURS" || (checked.length > 0 && bar.state === "ok"));

  function payload(): SharePersonInput[] {
    return people.map((person) => {
      if (mode === "WEIGHTS") {
        return { travelerId: person.travelerId, weight: person.weight };
      }

      return mode === "AMOUNTS"
        ? { amount: person.amount, travelerId: person.travelerId }
        : { travelerId: person.travelerId };
    });
  }
  async function write(action: () => Promise<unknown>) {
    setSaving(true);
    setFailed(false);

    try {
      await action();
      await invalidateTravel();
      closeModal();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return {
    bar,
    canSave,
    canUndo: !!item && item.state !== "UNDECIDED",
    checkedCount: checked.length,
    failed,
    isLoading:
      (itemsQuery.isFetching && !item) || (tripQuery.isFetching && !trip),
    item,
    mode,
    onAll: () => setChecked(travelers.map((traveler) => traveler.id)),
    onAmount: (travelerId: string, cents: number) =>
      setAmounts((current) => ({ ...current, [travelerId]: cents })),
    onClose: closeModal,
    onMode: (value: string) => setMode(value as ShareMode),
    onSave: async () =>
      write(async () =>
        useCases.setTripShareUseCase.execute({
          id: params.tripId,
          ...(state === "SHARED" ? { mode, people: payload() } : {}),
          state,
          target: { id: params.targetId, kind: params.targetKind },
        }),
      ),
    onState: (value: string) => setState(value as "OURS" | "SHARED"),
    onToggle: (travelerId: string) =>
      setChecked((current) =>
        current.includes(travelerId)
          ? current.filter((id) => id !== travelerId)
          : [...current, travelerId],
      ),
    onUndo: async () =>
      write(async () =>
        useCases.deleteTripShareUseCase.execute({
          id: params.tripId,
          target: { id: params.targetId, kind: params.targetKind },
        }),
      ),
    onWeight: (travelerId: string, text: string) =>
      setWeights((current) => ({ ...current, [travelerId]: text })),
    rows,
    saving,
    state,
  };
}
