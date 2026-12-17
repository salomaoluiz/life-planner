import { router } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripStatus } from "@domain/entities/travel/TripEntities";
import {
  HomePlacement,
  TripHome,
  TripHomeLineKind,
} from "@domain/entities/travel/TripHomeEntities";
import { copyText } from "@infrastructure/clipboard";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

import {
  TravelHomeContext,
  TravelHomeSectionUIModel,
} from "../models/TravelHomeUIModel";
import {
  getLastTravelPlacement,
  setLastTravelPlacement,
} from "./homeTravelPlacementStore";

interface Params {
  enabled: boolean;
  languageTag: string;
  ownerIds: string[];
  ownersKey: string;
  today: string;
}

const LINE_ROUTES: Record<TripHomeLineKind, string> = {
  BOOKINGS: "/travel/trip/[id]/bookings",
  BUDGET: "/travel/trip/[id]",
  CHECKLIST: "/travel/trip/[id]/checklist",
  CURRENCY: "/travel/trip/[id]",
  ITINERARY: "/travel/trip/[id]/itinerary",
  PLACES: "/travel/trip/[id]/places",
  SAVINGS: "/travel/trip/[id]",
  WEATHER: "/travel/trip/[id]",
};

// Spec 154: the trip cards of the Home. ONE request; the server decides the cards, the order and the placement.
function useTravelHomeViewModel(params: Params) {
  const { enabled, languageTag, ownerIds, ownersKey, today } = params;
  const { openModal } = useModalNavigation();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const query = useQuery<TripHome>({
    cacheKey: travelKeys.home(ownersKey),
    enabled,
    fetch: async () =>
      useCases.getHomeTripsUseCase.execute({ ownerIds, today }),
  });
  const update = useMutation({
    cacheKey: [useCases.updateTripUseCase.uniqueName, "home"],
    fetch: useCases.updateTripUseCase.execute,
  });
  const dismiss = useMutation({
    cacheKey: [useCases.dismissTripFromHomeUseCase.uniqueName],
    fetch: useCases.dismissTripFromHomeUseCase.execute,
  });
  const home = query.data;

  useEffect(() => {
    if (home) {
      setLastTravelPlacement(home.placement);
    }
  }, [home]);

  useEffect(() => {
    if (update.status === "success") {
      void invalidateTravel();
    }
  }, [update.status]);

  useEffect(() => {
    if (dismiss.status === "success") {
      void invalidateTravel();
    }
    if (dismiss.status === "error") {
      // Optimistic hide rolled back (FR 16).
      setDismissedIds([]);
    }
  }, [dismiss.status]);

  const context: TravelHomeContext = { languageTag, today };
  const visible = home && {
    ...home,
    cards: home.cards.filter((card) => !dismissedIds.includes(card.trip.id)),
  };
  const model = visible && new TravelHomeSectionUIModel(visible, context);

  function tripOf(id: string) {
    return home?.cards.find((card) => card.trip.id === id)?.trip;
  }

  return {
    copied,
    data: model && !model.isEmpty ? model : undefined,
    isError: !!query.error && !home,
    isLoading: !query.error && !home,
    lastPlacement: getLastTravelPlacement(),
    onAddExpense: (id: string) => {
      const trip = tripOf(id);

      openModal("add_new_transaction", {
        ...(trip?.currency ? { tripCurrency: trip.currency } : {}),
        tripId: id,
        tripName: trip?.name ?? "",
      });
    },
    // Spec 163 FR 2: "Complete trip" and the closing line open the closing screen.
    onClosing: (id: string) =>
      router.push(`/travel/trip/${id}/closing` as never),
    onComplete: (id: string) =>
      router.push(`/travel/trip/${id}/closing` as never),
    onCopied: () => setCopied(false),
    onCopyCode: async (code: string) => {
      await copyText(code);
      setCopied(true);
    },
    onDismiss: (id: string) => {
      setDismissedIds((ids) => [...ids, id]);
      dismiss.mutate({ id });
    },
    // Spec 154 FR 15: opens the trip, where the expenses list the estimated rows to confirm (the list is not pre-filtered).
    onEstimated: (id: string) => router.push(`/travel/trip/${id}` as never),
    onLine: (id: string, kind: TripHomeLineKind) =>
      router.push({
        // Spec 155: the checklist opens the template modal when it has no item yet.
        params: kind === "CHECKLIST" ? { id, template: "open" } : { id },
        pathname: LINE_ROUTES[kind],
      } as never),
    onOpen: (id: string) => router.push(`/travel/trip/${id}` as never),
    onReport: (id: string) =>
      router.push({
        params: { id },
        pathname: "/travel/trip/[id]/report",
      } as never),
    onSeeAll: () => router.push("/travel" as never),
    // Spec 160 FR 24: the line opens the Settlements tab of the split.
    onSettlement: (id: string) =>
      router.push(`/travel/trip/${id}/split?tab=settlements` as never),
    onStart: (id: string) =>
      update.mutate({ id, status: TripStatus.IN_PROGRESS, today }),
    placement: (model?.placement ?? null) as HomePlacement | null,
    refetch: async () => query.refetch(),
  };
}

export default useTravelHomeViewModel;
