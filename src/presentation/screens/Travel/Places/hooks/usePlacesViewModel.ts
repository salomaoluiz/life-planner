import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Linking } from "react-native";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  PlacePriority,
  TripPlace,
  TripPlacesPage,
} from "@domain/entities/travel/TripPlaceEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { countryName } from "@screens/Travel/models/countries";
import {
  buildMapsUrl,
  filterPlaces,
  groupPlaces,
  PlaceTab,
} from "@screens/Travel/models/placeModel";
import {
  daysBetween,
  formatDay,
  localToday,
} from "@screens/Travel/models/tripDates";

export type PlacesVM = ReturnType<typeof usePlacesViewModel>;

export default usePlacesViewModel;

// Spec 149 FR 15 to 18: ONE read of the places; the tabs, the filters and the search run on the client.
function usePlacesViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const [tab, setTab] = useState<PlaceTab>("all");
  const [categoryId, setCategoryId] = useState<string>();
  const [priority, setPriority] = useState<PlacePriority>();
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<"category" | "priority">();
  const [rowMenu, setRowMenu] = useState<string>();
  const [pendingDelete, setPendingDelete] = useState<TripPlace>();

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(id),
    fetch: async () => useCases.getTripUseCase.execute({ id, today }),
  });
  const query = useQuery<TripPlacesPage>({
    cacheKey: travelKeys.places(id),
    fetch: async () => useCases.getTripPlacesUseCase.execute({ id, today }),
  });
  const undo = useMutation({
    cacheKey: [useCases.clearPlaceVisitUseCase.uniqueName],
    fetch: useCases.clearPlaceVisitUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteTripPlaceUseCase.uniqueName],
    fetch: useCases.deleteTripPlaceUseCase.execute,
  });

  useEffect(() => {
    if (undo.status === "success" || remove.status === "success") {
      setPendingDelete(undefined);
      void invalidateTravel();
    }
  }, [undo.status, remove.status]);

  const page = query.data;
  const trip = tripQuery.data;
  const places = useMemo(() => page?.items ?? [], [page]);
  const categories = useMemo(() => page?.categories ?? [], [page]);
  const visible = useMemo(
    () => filterPlaces(places, { categoryId, priority, q, tab }),
    [places, categoryId, priority, q, tab],
  );
  const groups = useMemo(
    () => groupPlaces(visible, trip?.destinations ?? []),
    [visible, trip],
  );
  const doneCount = places.filter((place) => place.visit).length;

  function onOpenMaps(place: TripPlace) {
    const destination = trip?.destinations.find(
      (item) => item.id === place.destinationId,
    );

    void Linking.openURL(
      buildMapsUrl(place, {
        country: destination
          ? countryName(destination.countryCode, languageTag)
          : undefined,
        destination: destination?.name,
      }),
    );
  }

  // Spec 150 FR 15: "Day 2 · 15 Apr" for a place on one day, "Days 2 and 5" on several (none: no line).
  function scheduleLine(place: TripPlace):
    | undefined
    | {
        key: "dayLine" | "dayLineMany";
        params: Record<string, number | string>;
      } {
    const dates = place.scheduledOn ?? [];

    if (!trip?.startDate || dates.length === 0) {
      return undefined;
    }

    const startDate = trip.startDate;
    const numbers = dates.map((date) => daysBetween(startDate, date) + 1);

    return numbers.length === 1
      ? {
          key: "dayLine",
          params: {
            date: formatDay(dates[0], languageTag, today),
            number: numbers[0],
          },
        }
      : {
          key: "dayLineMany",
          params: { list: numbers.join(", ") },
        };
  }

  return {
    canWrite: !!page?.canWrite && !trip?.readOnly,
    categories,
    categoryId,
    counts: page?.counts ?? { must: 0, total: 0, visited: 0 },
    destinations: trip?.destinations ?? [],
    doneCount,
    errorKey:
      query.error && !page ? ("travel.places.error" as const) : undefined,
    estimate: page?.estimate,
    groups,
    hasPlaces: places.length > 0,
    id,
    isLoading: query.isFetching && !page,
    isRemoving: remove.status === "pending",
    languageTag,
    menu,
    onAdd: () => openModal("travel_place_form", { tripId: id }),
    onBack: () =>
      router.replace({
        params: { id },
        pathname: "/travel/trip/[id]",
      } as never),
    onCategory: (value?: string) => {
      setCategoryId(value);
      setMenu(undefined);
    },
    onDeleteCancel: () => setPendingDelete(undefined),
    onDeleteConfirm: () => {
      if (pendingDelete) {
        remove.mutate(pendingDelete.id);
      }
    },
    onDeleteRequest: (place: TripPlace) => {
      setRowMenu(undefined);
      setPendingDelete(place);
    },
    onEdit: (place: TripPlace) => {
      setRowMenu(undefined);
      openModal("travel_place_form", { placeId: place.id, tripId: id });
    },
    onMenu: setMenu,
    onOpenMaps,
    onPriority: (value?: PlacePriority) => {
      setPriority(value);
      setMenu(undefined);
    },
    onQuery: setQ,
    onRetry: async () => query.refetch(),
    onRowMenu: setRowMenu,
    onSchedule: (place: TripPlace) => {
      setRowMenu(undefined);
      openModal("travel_day_picker", { placeId: place.id, tripId: id });
    },
    onTab: (value: string) => setTab(value as PlaceTab),
    onUndo: (place: TripPlace) => undo.mutate(place.id),
    onVisit: (place: TripPlace) =>
      openModal("travel_place_visit", { placeId: place.id, tripId: id }),
    pendingDelete,
    priority,
    q,
    rowMenu,
    scheduleLine,
    tab,
    todoCount: places.length - doneCount,
    trip,
    visibleCount: visible.length,
  };
}
