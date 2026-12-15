import { router } from "expo-router";

import { Trip } from "@domain/entities/travel/TripEntities";
import { SplitGroup } from "@domain/entities/travel/TripSplitEntities";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useTripSplit from "@screens/Travel/hooks/useTripSplit";
import { allZero, splitMode } from "@screens/Travel/models/splitModel";

export interface SplitGroupCard {
  group: SplitGroup;
  // The names of the people of the group, in the order of the trip.
  people: string[];
}

export default useTripSplitSectionViewModel;

export type TripSplitSectionVM = ReturnType<
  typeof useTripSplitSectionViewModel
>;

// Spec 159 FR 22 ("Web · Detalhe da viagem: seção Divisão"): hidden while the split is not available, a prompt while it is
// off, otherwise one card per group with paid, share and net, the review banner and the shortcuts. Never fails the trip.
function useTripSplitSectionViewModel(trip: Trip, canWrite: boolean) {
  const { openModal } = useModalNavigation();
  const query = useTripSplit(trip.id);
  const split = query.data;
  function nameOf(travelerId: string): string {
    return (
      trip.travelers.find((traveler) => traveler.id === travelerId)?.name ?? ""
    );
  }
  const guests = trip.travelers.filter((traveler) => traveler.kind === "GUEST");

  return {
    allZero: !!split && allZero(split),
    canWrite: canWrite && !trip.readOnly,
    cards: (split?.groups ?? []).map(
      (group): SplitGroupCard => ({
        group,
        people: group.travelerIds.map(nameOf),
      }),
    ),
    counts: split?.counts,
    groups: split?.groups ?? [],
    guestNames: guests.map((traveler) => traveler.name),
    isLoading: query.isFetching && !split,
    mode: splitMode(split),
    onAddGuestExpense: () =>
      openModal("travel_split_guest", { tripId: trip.id }),
    onOpen: () =>
      router.push({
        params: { id: trip.id },
        pathname: "/travel/trip/[id]/split",
      } as never),
    onOpenSettlements: () =>
      router.push({
        params: { id: trip.id, tab: "settlements" },
        pathname: "/travel/trip/[id]/split",
      } as never),
    onRecord: (payment?: { amount: number; from: string; to: string }) =>
      openModal(
        "travel_settlement",
        payment
          ? {
              amount: String(payment.amount),
              from: payment.from,
              to: payment.to,
              tripId: trip.id,
            }
          : { tripId: trip.id },
      ),
    onSetup: () => openModal("travel_split_setup", { tripId: trip.id }),
    ruleKey: split?.defaultRule === "NONE" ? "none" : "equalAll",
    settlement: split?.settlement,
    totals: split?.totals,
  };
}
