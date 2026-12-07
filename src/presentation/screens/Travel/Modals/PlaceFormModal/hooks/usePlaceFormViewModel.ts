import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  CurrencyCode,
  minorUnitDigits,
  toCurrencyCode,
} from "@domain/entities/financial/Currency";
import { Trip } from "@domain/entities/travel/TripEntities";
import { FxRate } from "@domain/entities/travel/TripExpenseEntities";
import {
  PlaceCategoriesResult,
  PlacePriority,
  TripPlace,
  TripPlacesPage,
} from "@domain/entities/travel/TripPlaceEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import {
  NEW_PLACE_CATEGORY_COLOR,
  NEW_PLACE_CATEGORY_ICON,
} from "@presentation/constants/placeColors";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  nameFromMapsUrl,
  NO_DESTINATION,
  searchCategories,
} from "@screens/Travel/models/placeModel";
import { localToday } from "@screens/Travel/models/tripDates";

// What the picker holds: an existing category, a suggestion that is created on save, or nothing.
export type CategoryChoice =
  | { id: string; kind: "existing" }
  | { key: string; kind: "suggestion" }
  | { kind: "none" };

export type PlaceFormVM = ReturnType<typeof usePlaceFormViewModel>;

type LinkHint = "filled" | "short";

export default usePlaceFormViewModel;

// Spec 149 section 8: Maps link first (the name is filled from a long link), category picker, destination, priority,
// estimated cost per person (BRL or the trip currency), hours, note and address.
function usePlaceFormViewModel() {
  const { placeId, tripId } = useLocalSearchParams<{
    placeId?: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const isEditing = !!placeId;
  const [ready, setReady] = useState(false);
  const [mapsUrl, setMapsUrl] = useState("");
  const [linkHint, setLinkHint] = useState<LinkHint>();
  // The name the link filled in: it keeps following the link until the user types a name of their own.
  const [autoName, setAutoName] = useState("");
  const [name, setName] = useState("");
  const [choice, setChoice] = useState<CategoryChoice>({ kind: "none" });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [categoryQuery, setCategoryQuery] = useState("");
  const [destinationId, setDestinationId] = useState<string>();
  const [priority, setPriority] = useState(PlacePriority.WANT);
  const [cost, setCost] = useState(0);
  const [currency, setCurrency] = useState<CurrencyCode>("BRL");
  const [hours, setHours] = useState("");
  const [notes, setNotes] = useState("");
  const [address, setAddress] = useState("");
  const [showExtra, setShowExtra] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const trip = tripQuery.data;
  const pageQuery = useQuery<TripPlacesPage>({
    cacheKey: travelKeys.places(tripId),
    fetch: async () =>
      useCases.getTripPlacesUseCase.execute({ id: tripId, today }),
  });
  const categoriesQuery = useQuery<PlaceCategoriesResult>({
    cacheKey: travelKeys.placeCategories(
      trip?.owner.type ?? "",
      trip?.owner.id ?? "",
    ),
    enabled: !!trip,
    fetch: async () =>
      useCases.getPlaceCategoriesUseCase.execute({
        ownerId: (trip as Trip).owner.id,
        ownerType: (trip as Trip).owner.type,
      }),
  });
  const create = useMutation({
    cacheKey: [useCases.createTripPlaceUseCase.uniqueName],
    fetch: useCases.createTripPlaceUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateTripPlaceUseCase.uniqueName],
    fetch: useCases.updateTripPlaceUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteTripPlaceUseCase.uniqueName],
    fetch: useCases.deleteTripPlaceUseCase.execute,
  });
  const createCategory = useMutation({
    cacheKey: [useCases.createPlaceCategoryUseCase.uniqueName],
    fetch: useCases.createPlaceCategoryUseCase.execute,
  });
  const editing: TripPlace | undefined = pageQuery.data?.items.find(
    (item) => item.id === placeId,
  );
  const tripCurrency = trip?.currency
    ? toCurrencyCode(trip.currency)
    : undefined;
  const digits = minorUnitDigits(currency);
  const rateQuery = useQuery<FxRate | null>({
    cacheKey: travelKeys.fxRate(currency, today),
    enabled: currency !== "BRL" && cost > 0,
    fetch: async () => {
      try {
        return await useCases.getFxRateUseCase.execute({
          currency,
          date: today,
        });
      } catch {
        return null;
      }
    },
  });

  // The form starts from the stored place (edit) or the trip defaults (create), once.
  useEffect(() => {
    if (ready || !trip || (isEditing && !editing)) {
      return;
    }

    if (editing) {
      setMapsUrl(editing.mapsUrl ?? "");
      setName(editing.name);
      setChoice(
        editing.categoryId
          ? { id: editing.categoryId, kind: "existing" }
          : { kind: "none" },
      );
      setDestinationId(editing.destinationId);
      setPriority(editing.priority);
      setCost(editing.cost?.amount ?? 0);
      setCurrency(editing.cost ? toCurrencyCode(editing.cost.currency) : "BRL");
      setHours(editing.openingHours ?? "");
      setNotes(editing.notes ?? "");
      setAddress(editing.address ?? "");
      setShowExtra(!!editing.notes || !!editing.address);
    } else if (trip.destinations.length === 1) {
      setDestinationId(trip.destinations[0].id);
    }

    setReady(true);
  }, [ready, trip, isEditing, editing]);

  useEffect(() => {
    if (
      create.status === "success" ||
      update.status === "success" ||
      remove.status === "success"
    ) {
      void invalidateTravel();
      closeModal();
    }
  }, [create.status, update.status, remove.status]);

  // Creating a category from the picker selects it at once.
  useEffect(() => {
    if (createCategory.status === "success" && createCategory.data) {
      void invalidateTravel();
      setChoice({ id: createCategory.data.id, kind: "existing" });
      setPickerOpen(false);
      setCategoryQuery("");
    }
  }, [createCategory.status]);

  const categories = useMemo(
    () =>
      (categoriesQuery.data?.items ?? []).filter(
        (item) =>
          !item.archived ||
          (choice.kind === "existing" && choice.id === item.id),
      ),
    [categoriesQuery.data, choice],
  );
  const suggestions = categoriesQuery.data?.suggestions ?? [];
  const selectedCategory =
    choice.kind === "existing"
      ? categories.find((item) => item.id === choice.id)
      : undefined;
  const selectedSuggestion =
    choice.kind === "suggestion"
      ? suggestions.find((item) => item.key === choice.key)
      : undefined;
  const failure = create.error ?? update.error ?? remove.error;
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused &&
      `travel.placeForm.errors.${failure.tripCode}` in ERROR_CODES
        ? (`travel.placeForm.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.placeForm.errors.generic";
  }

  const rate = rateQuery.data ? Number(rateQuery.data.rate) : undefined;
  const approxBrl =
    currency !== "BRL" && cost > 0 && rate
      ? Math.round((cost * 100 * rate) / 10 ** digits)
      : undefined;

  function onMapsUrlChange(value: string) {
    setMapsUrl(value);

    const parsed = nameFromMapsUrl(value);

    if (
      parsed.kind === "long" &&
      parsed.name &&
      (!name.trim() || name === autoName)
    ) {
      setName(parsed.name);
      setAutoName(parsed.name);
      setLinkHint("filled");
    } else {
      setLinkHint(parsed.kind === "short" ? "short" : undefined);
    }
  }

  function onSave() {
    setAttempted(true);

    if (!name.trim() || !trip) {
      return;
    }

    const fields = {
      address: address.trim() || null,
      cost: cost > 0 ? { amount: cost, currency } : null,
      destinationId: destinationId ?? null,
      language: languageTag.startsWith("pt") ? "pt-BR" : "en-US",
      mapsUrl: mapsUrl.trim() || null,
      name: name.trim(),
      notes: notes.trim() || null,
      openingHours: hours.trim() || null,
      priority,
      ...(choice.kind === "suggestion"
        ? { categorySuggestionKey: choice.key }
        : { categoryId: choice.kind === "existing" ? choice.id : null }),
    };

    if (isEditing) {
      update.mutate({ ...fields, id: placeId as string });
    } else {
      create.mutate({ ...fields, tripId });
    }
  }

  return {
    address,
    approxBrl,
    attempted,
    categories: searchCategories(categories, categoryQuery),
    categoryQuery,
    choice,
    confirmingDelete,
    cost,
    currency,
    currencyOptions: tripCurrency
      ? (["BRL", tripCurrency] as CurrencyCode[])
      : [],
    destinationId,
    destinations: trip?.destinations ?? [],
    digits,
    failureKey,
    hours,
    isCreatingCategory: createCategory.status === "pending",
    isEditing,
    isLoading: !ready,
    isNotFound: isEditing && !!pageQuery.data && !editing,
    isRemoving: remove.status === "pending",
    isSaving: create.status === "pending" || update.status === "pending",
    languageTag,
    linkHint,
    mapsUrl,
    name,
    nameError: attempted && !name.trim(),
    notes,
    onAddressChange: setAddress,
    onCategoryQueryChange: setCategoryQuery,
    onClose: closeModal,
    onCostChange: setCost,
    onCreateCategory: () => {
      if (trip && categoryQuery.trim()) {
        createCategory.mutate({
          icon: NEW_PLACE_CATEGORY_ICON,
          name: categoryQuery.trim(),
          ownerId: trip.owner.id,
          ownerType: trip.owner.type,
          swatch: NEW_PLACE_CATEGORY_COLOR,
        });
      }
    },
    onCurrencyChange: (value: string) => {
      setCurrency(toCurrencyCode(value));
      setCost(0);
    },
    onDeleteCancel: () => setConfirmingDelete(false),
    onDeleteConfirm: () => remove.mutate(placeId as string),
    onDeleteRequest: () => setConfirmingDelete(true),
    onDestinationChange: (value: string) =>
      setDestinationId(value === NO_DESTINATION ? undefined : value),
    onExtraToggle: () => setShowExtra(true),
    onHoursChange: setHours,
    onMapsUrlChange,
    onNameChange: setName,
    onNotesChange: setNotes,
    onPickCategory: (next: CategoryChoice) => {
      setChoice(next);
      setPickerOpen(false);
      setCategoryQuery("");
    },
    onPickerToggle: () => setPickerOpen((open) => !open),
    onPriorityChange: (value: string) => setPriority(value as PlacePriority),
    onSave,
    pickerOpen,
    priority,
    selectedCategory,
    selectedSuggestion,
    showExtra,
    suggestions,
    tripName: trip?.name ?? "",
  };
}

const ERROR_CODES: Record<string, true> = {
  "travel.placeForm.errors.MAPS_URL_INVALID": true,
  "travel.placeForm.errors.PLACE_CATEGORY_ARCHIVED": true,
  "travel.placeForm.errors.PLACE_CATEGORY_NOT_ALLOWED": true,
  "travel.placeForm.errors.PLACE_COST_CURRENCY_INVALID": true,
  "travel.placeForm.errors.PLACE_DESTINATION_INVALID": true,
  "travel.placeForm.errors.TRIP_PLACES_LIMIT": true,
};
