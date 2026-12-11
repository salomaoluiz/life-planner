import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import { Trip } from "@domain/entities/travel/TripEntities";
import {
  PackingItem,
  PackingQuantityMode,
  TripPacking,
} from "@domain/entities/travel/TripPackingEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useCurrentUserId from "@screens/Stock/hooks/useCurrentUserId";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";
import { effectiveOf, packedByText } from "@screens/Travel/models/packingModel";
import { localToday } from "@screens/Travel/models/tripDates";

export type PackingItemVM = ReturnType<typeof usePackingItemViewModel>;

export default usePackingItemViewModel;

const MAX_NOTES = 200;
const MAX_FIXED = 999;
const MAX_PER_DAY = 20;
const GENERIC_FAILURE = "travel.packingForm.error" as const;
// The suggested categories, in display order (the same keys the server knows).
const PRESET_KEYS = [
  "CLOTHES",
  "SHOES",
  "TOILETRIES",
  "MEDICINES",
  "ELECTRONICS_DOCS",
  "ACCESSORIES",
  "BEACH",
  "COLD",
  "KIDS",
  "OTHER",
] as const;
const FAILURE_KEYS: Record<string, TranslationKeys> = {
  PACKING_TRAVELER_INVALID: GENERIC_FAILURE,
  TRIP_PACKING_LIMIT: "travel.packingForm.limit",
};

// FR 9: FIXED 1-999, PER_DAY 1-20 with an optional cap of 1-999, NONE without numbers.
function isQuantityValid(
  mode: PackingQuantityMode,
  quantity: number | undefined,
  max: number | undefined,
): boolean {
  if (mode === PackingQuantityMode.NONE) {
    return true;
  }

  const limit = mode === PackingQuantityMode.FIXED ? MAX_FIXED : MAX_PER_DAY;

  if (quantity === undefined || quantity < 1 || quantity > limit) {
    return false;
  }

  return (
    mode === PackingQuantityMode.FIXED ||
    max === undefined ||
    (max >= 1 && max <= MAX_FIXED)
  );
}

// Spec 156 FR 1 to 11, 24: name, category (with suggestions), note, quantity (none, fixed or per day), whose, "one for
// each traveler" (create only) and "to buy".
function usePackingItemViewModel() {
  const { itemId, tripId } = useLocalSearchParams<{
    itemId?: string;
    tripId: string;
  }>();
  const { closeModal } = useModalNavigation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const userId = useCurrentUserId();
  const today = localToday();
  const isEditing = !!itemId;
  const [ready, setReady] = useState(!itemId);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [notes, setNotes] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [mode, setMode] = useState<PackingQuantityMode>(
    PackingQuantityMode.NONE,
  );
  const [quantity, setQuantity] = useState("");
  const [quantityMax, setQuantityMax] = useState("");
  const [travelerId, setTravelerId] = useState<string>();
  const [perTraveler, setPerTraveler] = useState(false);
  const [toBuy, setToBuy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const tripQuery = useQuery<Trip>({
    cacheKey: travelKeys.trip(tripId),
    fetch: async () => useCases.getTripUseCase.execute({ id: tripId, today }),
  });
  const query = useQuery<TripPacking>({
    cacheKey: travelKeys.packing(tripId),
    fetch: async () => useCases.getTripPackingUseCase.execute({ tripId }),
  });
  const create = useMutation({
    cacheKey: [useCases.createPackingItemsUseCase.uniqueName],
    fetch: useCases.createPackingItemsUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updatePackingItemUseCase.uniqueName],
    fetch: useCases.updatePackingItemUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deletePackingItemUseCase.uniqueName],
    fetch: useCases.deletePackingItemUseCase.execute,
  });
  const packing = query.data;
  const trip = tripQuery.data;
  const editing: PackingItem | undefined = packing?.items?.find(
    (item) => item.id === itemId,
  );
  const travelers = packing?.lookups?.travelers ?? [];
  const tripDays = packing?.tripDays ?? 1;

  useEffect(() => {
    if (!ready && editing) {
      setName(editing.name);
      setCategory(editing.category);
      setNotes(editing.notes ?? "");
      setShowNotes(!!editing.notes);
      setMode(editing.quantityMode);
      setQuantity(
        editing.quantity === undefined ? "" : String(editing.quantity),
      );
      setQuantityMax(
        editing.quantityMax === undefined ? "" : String(editing.quantityMax),
      );
      setTravelerId(editing.travelerId);
      setToBuy(editing.toBuy);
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

  const emptyName = !name.trim();
  const emptyCategory = !category.trim();
  const quantityNumber = whole(quantity);
  const maxNumber = whole(quantityMax);
  const quantityValid = isQuantityValid(mode, quantityNumber, maxNumber);
  const effective =
    mode === PackingQuantityMode.NONE || !quantityValid
      ? undefined
      : effectiveOf(
          {
            quantity: quantityNumber,
            quantityMax: maxNumber,
            quantityMode: mode,
          },
          tripDays,
        );
  const usedPresets = new Set(
    (packing?.categories ?? []).flatMap((item) =>
      item.preset ? [item.preset] : [],
    ),
  );
  const ownNames = (packing?.categories ?? []).map((item) => item.name);

  function onSave() {
    setAttempted(true);

    if (emptyName || emptyCategory || !quantityValid) {
      return;
    }

    const body = {
      category: category.trim(),
      name: name.trim(),
      notes: notes.trim() === "" ? null : notes.trim(),
      quantity:
        mode === PackingQuantityMode.NONE ? null : (quantityNumber ?? null),
      quantityMax:
        mode === PackingQuantityMode.PER_DAY ? (maxNumber ?? null) : null,
      quantityMode: mode,
      toBuy,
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
    category,
    categoryError: attempted && emptyCategory,
    categoryHint: !!category.trim() && !ownNames.includes(category.trim()),
    confirmDelete,
    editing,
    effective,
    failureKey,
    inList: ownNames,
    isDeleting: remove.status === "pending",
    isEditing,
    isLoading: !ready || !trip || !packing,
    isNotFound: isEditing && !!packing && !editing,
    isSaving: create.status === "pending" || update.status === "pending",
    maxNotes: MAX_NOTES,
    mode,
    name,
    nameError: attempted && emptyName,
    notes,
    onCategoryChange: setCategory,
    onClose: closeModal,
    onDeleteCancel: () => setConfirmDelete(false),
    onDeleteConfirm: () => {
      if (itemId) {
        remove.mutate(itemId);
      }
    },
    onDeleteRequest: () => setConfirmDelete(true),
    onModeChange: (value: string) => setMode(value as PackingQuantityMode),
    onNameChange: setName,
    onNotesChange: setNotes,
    onPerTravelerChange: () => {
      setPerTraveler((value) => !value);
      setTravelerId(undefined);
    },
    onQuantityChange: (value: string) =>
      setQuantity(value.replace(/[^0-9]/g, "")),
    onQuantityMaxChange: (value: string) =>
      setQuantityMax(value.replace(/[^0-9]/g, "")),
    onSave,
    onShowNotes: () => setShowNotes(true),
    onToBuyChange: () => setToBuy((value) => !value),
    onTravelerChange: (value: string) =>
      setTravelerId(value === "shared" ? undefined : value),
    packedLine:
      editing?.packedAt && packing
        ? packedByText(editing, packing.lookups, userId, today, languageTag)
        : undefined,
    perTraveler,
    quantity,
    quantityError: attempted && !quantityValid,
    quantityMax,
    showNotes,
    suggested: PRESET_KEYS.filter((key) => !usedPresets.has(key)),
    toBuy,
    travelerId,
    travelers,
    tripDays,
    tripName: trip?.name,
  };
}

function whole(value: string): number | undefined {
  return value === "" ? undefined : Number(value);
}
