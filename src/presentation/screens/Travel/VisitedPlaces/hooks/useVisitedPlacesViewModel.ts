import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import {
  PlaceCategoryLookup,
  VisitedPlace,
  VisitedPlacesPage,
} from "@domain/entities/travel/TripPlaceEntities";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { countryName } from "@screens/Travel/models/countries";
import { foldText } from "@screens/Travel/models/placeModel";

export interface VisitedGroup {
  country: string;
  destinations: { key: string; name: string; places: VisitedPlace[] }[];
}

export type VisitedPlacesVM = ReturnType<typeof useVisitedPlacesViewModel>;

export default useVisitedPlacesViewModel;

// Spec 149 FR 19, 20: filters on the server (category by normalized name, minimum rating, recommended, name), keyset
// pages of 50 behind "Load more".
function useVisitedPlacesViewModel() {
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const [categoryKey, setCategoryKey] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [recommended, setRecommended] = useState(false);
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<"category" | "rating">();
  const [extra, setExtra] = useState<VisitedPlacesPage[]>([]);

  const query = useQuery<VisitedPlacesPage>({
    cacheKey: travelKeys.visitedPlaces(categoryKey, minRating, recommended, q),
    fetch: async () =>
      useCases.getVisitedPlacesUseCase.execute({
        categoryKey: categoryKey || undefined,
        minRating: minRating || undefined,
        q: q || undefined,
        recommended: recommended || undefined,
      }),
    keepPreviousData: true,
  });
  const first = query.data;

  // Another filter starts again from the first page.
  useEffect(() => {
    setExtra([]);
  }, [categoryKey, minRating, recommended, q]);

  const items = useMemo(
    () => [...(first?.items ?? []), ...extra.flatMap((page) => page.items)],
    [first, extra],
  );
  const categories = useMemo(() => {
    const seen = new Map<string, PlaceCategoryLookup>();

    for (const page of [first, ...extra]) {
      for (const category of page?.categories ?? []) {
        seen.set(foldText(category.name), category);
      }
    }

    return [...seen.entries()].map(([key, category]) => ({ category, key }));
  }, [first, extra]);
  const nextCursor =
    extra.length > 0 ? extra[extra.length - 1].nextCursor : first?.nextCursor;
  const categoryOf = new Map(
    categories.flatMap(({ category }) => [[category.id, category] as const]),
  );

  const groups: VisitedGroup[] = useMemo(() => {
    const result: VisitedGroup[] = [];

    for (const place of items) {
      let country = result.find((item) => item.country === place.countryCode);

      if (!country) {
        country = { country: place.countryCode, destinations: [] };
        result.push(country);
      }

      const key = `${place.countryCode}|${place.destinationName}`;
      let destination = country.destinations.find((item) => item.key === key);

      if (!destination) {
        destination = { key, name: place.destinationName, places: [] };
        country.destinations.push(destination);
      }

      destination.places.push(place);
    }

    return result;
  }, [items]);

  async function onLoadMore() {
    if (!nextCursor) {
      return;
    }

    const page = await useCases.getVisitedPlacesUseCase.execute({
      categoryKey: categoryKey || undefined,
      cursor: nextCursor,
      minRating: minRating || undefined,
      q: q || undefined,
      recommended: recommended || undefined,
    });

    setExtra((current) => [...current, page]);
  }

  return {
    categories,
    categoryKey,
    categoryOf,
    countryLabel: (code: string) => countryName(code, languageTag),
    errorKey:
      query.error && !first ? ("travel.visited.error" as const) : undefined,
    groups,
    hasFilters: !!categoryKey || !!minRating || recommended || !!q,
    hasMore: !!nextCursor,
    isLoading: query.isFetching && !first,
    languageTag,
    menu,
    minRating,
    onCategory: (value: string) => {
      setCategoryKey(value);
      setMenu(undefined);
    },
    onLoadMore,
    onMenu: setMenu,
    onOpen: (place: VisitedPlace) =>
      router.push({
        params: { id: place.tripId, placeId: place.id },
        pathname: "/travel/trip/[id]/places",
      } as never),
    onQuery: setQ,
    onRating: (value: number) => {
      setMinRating(value);
      setMenu(undefined);
    },
    onRecommendedToggle: () => setRecommended((value) => !value),
    onRetry: async () => query.refetch(),
    q,
    recommended,
    total: items.length,
    trips: new Set(items.map((item) => item.tripId)).size,
  };
}
