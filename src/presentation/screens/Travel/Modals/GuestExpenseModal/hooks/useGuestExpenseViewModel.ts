import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import { FxRate } from "@domain/entities/travel/TripExpenseEntities";
import { SplitItemsPage } from "@domain/entities/travel/TripSplitEntities";
import { useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { localToday } from "@screens/Travel/models/tripDates";
import { toIsoDay } from "@screens/Travel/models/tripForm";

export type GuestExpenseVM = ReturnType<typeof useGuestExpenseViewModel>;

export default useGuestExpenseViewModel;

// Spec 159 FR 15 to 18 ("Web · Gasto pago por outra pessoa"): description, who paid (a guest), the amount in BRL or the
// trip currency with the rate of the day (editable), the date and who shares it (equally among the chosen people).
function useGuestExpenseViewModel() {
  const params = useLocalSearchParams<{ expenseId?: string; tripId: string }>();
  const { closeModal } = useModalNavigation();
  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(params.tripId),
    fetch: async () =>
      useCases.getTripUseCase.execute({
        id: params.tripId,
        today: localToday(),
      }),
  });
  const guestsQuery = useQuery<SplitItemsPage>({
    cacheKey: travelKeys.splitItems(params.tripId, "GUEST"),
    fetch: async () =>
      useCases.getSplitItemsUseCase.execute({
        id: params.tripId,
        state: "GUEST",
      }),
  });
  const trip = tripQuery.data;
  const stored = params.expenseId
    ? guestsQuery.data?.items.find(
        (item) => item.target.id === params.expenseId,
      )
    : undefined;
  const travelers = trip?.travelers ?? [];
  const guests = travelers.filter((traveler) => traveler.kind === "GUEST");
  const [description, setDescription] = useState("");
  const [payerId, setPayerId] = useState("");
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState("BRL");
  const [date, setDate] = useState(localToday());
  const [manualRate, setManualRate] = useState<string>();
  const [editingRate, setEditingRate] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [rate, setRate] = useState<FxRate>();
  const [rateMissing, setRateMissing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!trip) {
      return;
    }

    setChecked(trip.travelers.map((traveler) => traveler.id));
    setPayerId((current) => current || guests[0]?.id || "");
  }, [trip?.id]);
  useEffect(() => {
    if (!stored) {
      return;
    }

    setDescription(stored.description);
    setPayerId(stored.paidByTravelerId ?? "");
    setAmount(stored.amount ?? stored.amountBrl);
    setCurrency(stored.currency ?? "BRL");
    setDate(stored.date);
    setChecked(stored.people.map((person) => person.travelerId));
  }, [stored]);
  useEffect(() => {
    setRate(undefined);
    setRateMissing(false);

    if (currency === "BRL") {
      return;
    }

    let live = true;

    useCases.getFxRateUseCase
      .execute({ currency, date })
      .then((found) => live && setRate(found))
      .catch(() => live && setRateMissing(true));

    return () => {
      live = false;
    };
  }, [currency, date]);

  const currencies = ["BRL", ...(trip?.currency ? [trip.currency] : [])];
  const canSave =
    !saving &&
    description.trim().length > 0 &&
    !!payerId &&
    amount > 0 &&
    checked.length > 0 &&
    (currency === "BRL" || !!manualRate || !!rate);

  async function save() {
    setSaving(true);
    setFailed(false);

    try {
      const fields = {
        amount,
        currency,
        date,
        description: description.trim(),
        ...(manualRate ? { fxRate: manualRate } : {}),
        paidByTravelerId: payerId,
        share: {
          mode: "EQUAL" as const,
          people: checked.map((travelerId) => ({ travelerId })),
        },
      };

      if (params.expenseId) {
        await useCases.updateGuestExpenseUseCase.execute({
          ...fields,
          id: params.expenseId,
        });
      } else {
        await useCases.createGuestExpenseUseCase.execute({
          ...fields,
          tripId: params.tripId,
        });
      }

      await invalidateTravel();
      closeModal();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return {
    amount,
    canSave,
    checked,
    currencies,
    currency,
    date,
    description,
    editingRate,
    failed,
    guests,
    isEditing: !!params.expenseId,
    isLoading: tripQuery.isFetching && !trip,
    manualRate,
    onAmount: setAmount,
    onClose: closeModal,
    onCurrency: setCurrency,
    onDate: (value?: Date) => value && setDate(toIsoDay(value)),
    onDelete: async () => {
      if (!params.expenseId) {
        return;
      }

      setSaving(true);

      try {
        await useCases.deleteGuestExpenseUseCase.execute(params.expenseId);
        await invalidateTravel();
        closeModal();
      } catch {
        setFailed(true);
      } finally {
        setSaving(false);
      }
    },
    onDescription: setDescription,
    onEditRate: () => setEditingRate((current) => !current),
    onManualRate: (value: string) => setManualRate(value || undefined),
    onPayer: setPayerId,
    onSave: save,
    onToggle: (travelerId: string) =>
      setChecked((current) =>
        current.includes(travelerId)
          ? current.filter((id) => id !== travelerId)
          : [...current, travelerId],
      ),
    payerId,
    rate,
    rateMissing,
    saving,
    travelers,
  };
}
