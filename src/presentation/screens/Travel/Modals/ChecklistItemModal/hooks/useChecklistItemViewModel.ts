import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  ChecklistGroup,
  ChecklistItem,
  TripChecklist,
} from "@domain/entities/travel/TripChecklistEntities";
import { Trip } from "@domain/entities/travel/TripEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import {
  deadlineOf,
  pendingState,
} from "@screens/Travel/models/checklistModel";
import { formatDay, localToday } from "@screens/Travel/models/tripDates";

export type ChecklistItemVM = ReturnType<typeof useChecklistItemViewModel>;

export type DeadlineKind = "days" | "none";

export default useChecklistItemViewModel;

const MAX_DAYS = 365;
const MAX_NOTES = 500;
const GENERIC_FAILURE = "travel.checklistForm.error" as const;
const FAILURE_KEYS: Record<string, TranslationKeys> = {
  CHECKLIST_TRAVELER_INVALID: GENERIC_FAILURE,
  TRIP_CHECKLIST_LIMIT: "travel.checklistForm.limit",
};

// Spec 155 FR 1, 3, 19: title, group, note, a deadline of N days before the departure, a responsible traveler and,
// when creating, "one for each traveler".
function useChecklistItemViewModel() {
  const { itemId, tripId } = useLocalSearchParams<{
    itemId?: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const isEditing = !!itemId;
  const [ready, setReady] = useState(!itemId);
  const [title, setTitle] = useState("");
  const [group, setGroup] = useState<ChecklistGroup>(ChecklistGroup.OTHER);
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [deadline, setDeadline] = useState<DeadlineKind>("none");
  const [days, setDays] = useState("");
  const [travelerId, setTravelerId] = useState<string>();
  const [perTraveler, setPerTraveler] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const query = useQuery<TripChecklist>({
    cacheKey: travelKeys.checklist(tripId),
    fetch: async () =>
      useCases.getTripChecklistUseCase.execute({ today, tripId }),
  });
  const create = useMutation({
    cacheKey: [useCases.createChecklistItemsUseCase.uniqueName],
    fetch: useCases.createChecklistItemsUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateChecklistItemUseCase.uniqueName],
    fetch: useCases.updateChecklistItemUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteChecklistItemUseCase.uniqueName],
    fetch: useCases.deleteChecklistItemUseCase.execute,
  });
  const checklist = query.data;
  const trip = tripQuery.data;
  const editing: ChecklistItem | undefined = checklist?.items.find(
    (item) => item.id === itemId,
  );
  const travelers = checklist?.lookups?.travelers ?? [];

  useEffect(() => {
    if (!ready && editing) {
      setTitle(editing.title);
      setGroup(editing.group);
      setNotes(editing.notes ?? "");
      setShowNotes(!!editing.notes);
      setDeadline(editing.daysBefore === undefined ? "none" : "days");
      setDays(
        editing.daysBefore === undefined ? "" : String(editing.daysBefore),
      );
      setTravelerId(editing.travelerId);
      setReady(true);
    }
  }, [ready, editing]);

  const busy =
    create.status === "pending" ||
    update.status === "pending" ||
    remove.status === "pending";

  useEffect(() => {
    if (
      create.status === "success" ||
      update.status === "success" ||
      remove.status === "success"
    ) {
      void invalidateTravel();
      closeModal();
    }
  }, [create.status, update.status, remove.status, closeModal]);

  const failure = create.error ?? update.error ?? remove.error;
  let failureKey: TranslationKeys | undefined;

  if (failure instanceof TripRefused) {
    failureKey = FAILURE_KEYS[failure.tripCode] ?? GENERIC_FAILURE;
  } else if (failure) {
    failureKey = GENERIC_FAILURE;
  }

  const emptyTitle = !title.trim();
  const daysNumber = Number(days);
  const daysValid =
    deadline === "none" ||
    (days !== "" &&
      Number.isInteger(daysNumber) &&
      daysNumber >= 0 &&
      daysNumber <= MAX_DAYS);
  const dueDate =
    deadline === "days" && daysValid && trip?.startDate
      ? deadlineOf(trip.startDate, daysNumber)
      : undefined;

  function onSave() {
    setAttempted(true);

    if (emptyTitle || !daysValid) {
      return;
    }

    const body = {
      daysBefore: deadline === "days" ? daysNumber : null,
      group,
      notes: notes.trim() === "" ? null : notes.trim(),
      title: title.trim(),
    };

    if (itemId) {
      update.mutate({ ...body, id: itemId, travelerId: travelerId ?? null });
    } else {
      create.mutate({
        ...body,
        perTraveler: perTraveler || undefined,
        travelerId: perTraveler ? undefined : travelerId,
        tripId,
      });
    }
  }

  return {
    attempted,
    busy,
    confirmDelete,
    days,
    daysError: attempted && !daysValid,
    deadline,
    dueDate,
    dueLine: dueDate
      ? {
          date: formatDay(dueDate, languageTag, today),
          state: pendingState(dueDate, today),
        }
      : undefined,
    editing,
    failureKey,
    group,
    isDeleting: remove.status === "pending",
    isEditing,
    isLoading: !ready || !trip,
    isNotFound: isEditing && !!checklist && !editing,
    isSaving: create.status === "pending" || update.status === "pending",
    maxNotes: MAX_NOTES,
    notes,
    onClose: closeModal,
    onDaysChange: (value: string) => setDays(value.replace(/[^0-9]/g, "")),
    onDeadlineChange: (value: string) => setDeadline(value as DeadlineKind),
    onDeleteCancel: () => setConfirmDelete(false),
    onDeleteConfirm: () => {
      if (itemId) {
        remove.mutate(itemId);
      }
    },
    onDeleteRequest: () => setConfirmDelete(true),
    onGroupChange: (value: string) => setGroup(value as ChecklistGroup),
    onNotesChange: setNotes,
    onPerTravelerChange: () => {
      setPerTraveler((value) => !value);
      setTravelerId(undefined);
    },
    onSave,
    onShowNotes: () => setShowNotes(true),
    onTitleChange: setTitle,
    onTravelerChange: (value: string) =>
      setTravelerId(value === "none" ? undefined : value),
    perTraveler,
    showNotes,
    title,
    titleError: attempted && emptyTitle,
    travelerId,
    travelers,
    tripName: trip?.name,
  };
}
