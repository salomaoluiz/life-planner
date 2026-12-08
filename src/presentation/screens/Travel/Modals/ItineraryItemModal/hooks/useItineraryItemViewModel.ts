import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  Itinerary,
  ItineraryItem,
  ItineraryItemKind,
} from "@domain/entities/travel/TripItineraryEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  dayHeading,
  defaultTargetDay,
  positionPreview,
} from "@screens/Travel/models/itineraryModel";
import { foldText } from "@screens/Travel/models/placeModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type ItineraryItemVM = ReturnType<typeof useItineraryItemViewModel>;

export default useItineraryItemViewModel;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const ERROR_CODES: Record<string, true> = {
  "travel.itineraryForm.errors.ITINERARY_DAY_LIMIT": true,
  "travel.itineraryForm.errors.ITINERARY_DAY_OUT_OF_RANGE": true,
  "travel.itineraryForm.errors.ITINERARY_ORDER_STALE": true,
  "travel.itineraryForm.errors.ITINERARY_PLACE_INVALID": true,
  "travel.itineraryForm.errors.ITINERARY_TIME_INVALID": true,
  "travel.itineraryForm.errors.ITINERARY_TRIP_LIMIT": true,
};

// "0930" / "9:30" typed by hand become `09:30`; anything that is not a time is kept as typed.
function normalizeTime(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length <= 2) {
    return value.includes(":") ? `${digits}:` : digits;
  }

  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

// Spec 150 section 8: kind tabs (fixed when editing), the place picker (to schedule first, then the places already in
// the itinerary with their days), the day, start / end, the "Position in Day N" preview and a note.
function useItineraryItemViewModel() {
  const {
    day: dayParam,
    itemId,
    tripId,
  } = useLocalSearchParams<{
    day?: string;
    itemId?: string;
    tripId: string;
  }>();
  const { closeModal, openModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const isEditing = !!itemId;
  const [ready, setReady] = useState(false);
  const [kind, setKind] = useState(ItineraryItemKind.PLACE);
  const [placeId, setPlaceId] = useState<string>();
  const [title, setTitle] = useState("");
  const [day, setDay] = useState<string>();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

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
  const remove = useMutation({
    cacheKey: [useCases.deleteItineraryItemUseCase.uniqueName],
    fetch: useCases.deleteItineraryItemUseCase.execute,
  });
  const trip = tripQuery.data;
  const page = pageQuery.data;
  const days = useMemo(() => page?.days ?? [], [page]);
  const places = useMemo(() => page?.places ?? [], [page]);
  const editing: ItineraryItem | undefined = useMemo(
    () =>
      [
        ...days.flatMap((entry) => entry.items),
        ...(page?.outside ?? []).flatMap((entry) => entry.items),
      ].find((item) => item.id === itemId),
    [days, page, itemId],
  );
  const editingDay = useMemo(
    () =>
      [
        ...days.map((entry) => ({ date: entry.date, items: entry.items })),
        ...(page?.outside ?? []),
      ].find((entry) => entry.items.some((item) => item.id === itemId))?.date,
    [days, page, itemId],
  );

  useEffect(() => {
    if (ready || !trip || !page) {
      return;
    }
    if (isEditing) {
      if (!editing) {
        return;
      }

      setKind(editing.kind);
      setPlaceId(editing.placeId);
      setTitle(editing.title ?? "");
      setDay(editingDay);
      setStart(editing.startTime ?? "");
      setEnd(editing.endTime ?? "");
      setNotes(editing.notes ?? "");
      setShowNotes(!!editing.notes);
    } else {
      setDay(dayParam ?? defaultTargetDay(days, today));
    }

    setReady(true);
  }, [
    ready,
    trip,
    page,
    isEditing,
    editing,
    editingDay,
    dayParam,
    days,
    today,
  ]);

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

  const dayRow = days.find((entry) => entry.date === day);
  const placeName = places.find((place) => place.id === placeId)?.name;
  const startError = !!start && !TIME.test(start);
  const endError =
    !!end && (!TIME.test(end) || !TIME.test(start) || end <= start);
  const placeMissing = kind === ItineraryItemKind.PLACE && !placeId;
  const titleMissing = kind === ItineraryItemKind.NOTE && !title.trim();
  const invalid =
    startError || endError || placeMissing || titleMissing || !day;
  const failure = create.error ?? update.error ?? remove.error;
  let failureKey: TranslationKeys | undefined;

  if (failure) {
    failureKey =
      failure instanceof TripRefused &&
      `travel.itineraryForm.errors.${failure.tripCode}` in ERROR_CODES
        ? (`travel.itineraryForm.errors.${failure.tripCode}` as TranslationKeys)
        : "travel.itineraryForm.errors.generic";
  }

  const scheduledIds = new Set(
    days.flatMap((entry) => entry.items.flatMap((item) => item.placeId ?? [])),
  );
  const term = foldText(query);
  const matching = places.filter(
    (place) => !term || foldText(place.name).includes(term),
  );
  const placeOptions = {
    already: matching
      .filter((place) => scheduledIds.has(place.id))
      .map((place) => ({
        days: days
          .filter((entry) =>
            entry.items.some((item) => item.placeId === place.id),
          )
          .map((entry) => entry.number),
        place,
      })),
    todo: matching.filter((place) => !scheduledIds.has(place.id)),
  };
  const others = (dayRow?.items ?? [])
    .filter((item) => item.id !== itemId)
    .map((item) => ({
      ...item,
      name:
        places.find((place) => place.id === item.placeId)?.name ?? item.title,
    }));
  const preview = positionPreview(others, TIME.test(start) ? start : undefined);

  function onSave() {
    setAttempted(true);

    if (invalid || !day) {
      return;
    }

    const common = {
      endTime: end || null,
      notes: notes.trim() || null,
      startTime: start || null,
    };

    if (isEditing) {
      update.mutate({
        ...common,
        ...(day !== editingDay ? { day } : {}),
        id: itemId,
        ...(kind === ItineraryItemKind.NOTE
          ? { title: title.trim() }
          : { placeId }),
      });

      return;
    }

    create.mutate({
      ...common,
      day,
      kind,
      ...(kind === ItineraryItemKind.NOTE
        ? { title: title.trim() }
        : { placeId }),
      tripId,
    });
  }

  return {
    attempted,
    confirmingDelete,
    day,
    dayOptions: days.map((entry) => ({
      date: entry.date,
      heading: dayHeading(entry.date, languageTag, today),
      number: entry.number,
    })),
    dayRow,
    end,
    endError,
    failureKey,
    isEditing,
    isLoading: !ready,
    isNotFound: isEditing && !!page && !editing,
    isRemoving: remove.status === "pending",
    isSaving: create.status === "pending" || update.status === "pending",
    kind,
    notes,
    onClose: closeModal,
    onDayChange: setDay,
    onDeleteCancel: () => setConfirmingDelete(false),
    onDeleteConfirm: () => itemId && remove.mutate(itemId),
    onDeleteRequest: () => setConfirmingDelete(true),
    onEndChange: (value: string) => setEnd(normalizeTime(value)),
    onKindChange: (value: string) =>
      setKind(
        value === "note" ? ItineraryItemKind.NOTE : ItineraryItemKind.PLACE,
      ),
    onNewPlace: () => openModal("travel_place_form", { tripId }),
    onNotesChange: setNotes,
    onNotesToggle: () => setShowNotes(true),
    onPickerToggle: () => setPickerOpen((open) => !open),
    onPlaceChange: (id: string) => {
      setPlaceId(id);
      setPickerOpen(false);
    },
    onQueryChange: setQuery,
    onSave,
    onStartChange: (value: string) => setStart(normalizeTime(value)),
    onTitleChange: setTitle,
    others,
    pickerOpen,
    placeMissing: attempted && placeMissing,
    placeName,
    placeOptions,
    preview,
    query,
    showNotes,
    start,
    startError,
    title,
    titleMissing: attempted && titleMissing,
    tripName: trip?.name ?? "",
  };
}
