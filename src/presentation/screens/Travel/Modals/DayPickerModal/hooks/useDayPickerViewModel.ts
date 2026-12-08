import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  Itinerary,
  ItineraryItemKind,
} from "@domain/entities/travel/TripItineraryEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  cityLabel,
  dayHeading,
  dayPickerOrder,
  defaultTargetDay,
} from "@screens/Travel/models/itineraryModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type DayPickerVM = ReturnType<typeof useDayPickerViewModel>;

export default useDayPickerViewModel;

const SHORT_LIST = 5;

// Spec 150 FR 14: the days whose city or places match the destination of the place first, then all of them; the day
// the item is on is checked. "Schedule" appends (or places by time) a new item, "Move" sends the item to the day.
function useDayPickerViewModel() {
  const { itemId, placeId, tripId } = useLocalSearchParams<{
    itemId?: string;
    placeId?: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [picked, setPicked] = useState<string>();
  const [showAll, setShowAll] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const pageQuery = useQuery<Itinerary>({
    cacheKey: travelKeys.itinerary(tripId),
    fetch: async () =>
      useCases.getItineraryUseCase.execute({ id: tripId, today }),
  });
  const create = useMutation({
    cacheKey: [useCases.createItineraryItemUseCase.uniqueName],
    fetch: useCases.createItineraryItemUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateItineraryItemUseCase.uniqueName],
    fetch: useCases.updateItineraryItemUseCase.execute,
  });
  const page = pageQuery.data;
  const days = useMemo(() => page?.days ?? [], [page]);
  const places = useMemo(() => page?.places ?? [], [page]);
  const destinations = tripQuery.data?.destinations ?? [];
  const item = days
    .flatMap((day) => day.items)
    .find((entry) => entry.id === itemId);
  const currentDay = days.find((day) =>
    day.items.some((entry) => entry.id === itemId),
  )?.date;
  const place = places.find((entry) => entry.id === (placeId ?? item?.placeId));
  const selected = picked ?? currentDay ?? defaultTargetDay(days, today, place);
  const ordered = dayPickerOrder(days, places, place);
  const visible = showAll ? ordered : ordered.slice(0, SHORT_LIST);

  useEffect(() => {
    if (create.status === "success" || update.status === "success") {
      void invalidateTravel();
      closeModal();
    }
  }, [create.status, update.status]);

  return {
    count: days.length,
    currentDay,
    days: visible.map((day) => ({
      city: cityLabel(day, places, destinations),
      date: day.date,
      heading: dayHeading(day.date, languageTag, today),
      number: day.number,
    })),
    failed: create.status === "error" || update.status === "error",
    isLoading: !page,
    isMove: !!itemId,
    isSaving: create.status === "pending" || update.status === "pending",
    name: place?.name ?? item?.title ?? "",
    onClose: closeModal,
    onConfirm: () => {
      if (!selected) {
        return;
      }
      if (itemId) {
        update.mutate({ day: selected, id: itemId });

        return;
      }

      create.mutate({
        day: selected,
        kind: ItineraryItemKind.PLACE,
        placeId,
        tripId,
      });
    },
    onPick: setPicked,
    onShowAll: () => setShowAll(true),
    selected,
    showAllVisible: !showAll && ordered.length > SHORT_LIST,
  };
}
