import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  PackingQuantityMode,
  PackingTemplateRead,
  PackingTemplatesResult,
} from "@domain/entities/travel/TripPackingEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

export interface DraftItem {
  category: string;
  key: string;
  max: string;
  mode: PackingQuantityMode;
  name: string;
  perTraveler: boolean;
  quantity: string;
}

export type PackingTemplatesVM = ReturnType<
  typeof usePackingTemplatesViewModel
>;

export default usePackingTemplatesViewModel;

const MAX_ITEMS = 200;
const NEW = "new";
const GENERIC_FAILURE = "travel.packingTemplate.error" as const;
const FAILURE_KEYS: Record<string, TranslationKeys> = {
  PACKING_TEMPLATE_EMPTY: "travel.packingTemplate.emptyItems",
  PACKING_TEMPLATE_NAME_IN_USE: "travel.packingTemplate.nameInUse",
  PACKING_TEMPLATE_QUANTITY: "travel.packingTemplate.quantityInvalid",
  PACKING_TEMPLATE_TOO_LARGE: "travel.packingTemplate.tooLarge",
  PACKING_TEMPLATES_LIMIT: "travel.packingTemplate.limit",
};

function newItem(): DraftItem {
  return {
    category: "",
    key: `${Date.now()}-${Math.random()}`,
    max: "",
    mode: PackingQuantityMode.NONE,
    name: "",
    perTraveler: false,
    quantity: "",
  };
}

function numberOf(value: string): number | undefined {
  return value === "" ? undefined : Number(value);
}

// Spec 156 FR 17, 19, 25: the templates of every owner the user reads, the app preset as a read-only line and the
// editor: name, owner (new only) and the items (name, category, quantity, per traveler).
function usePackingTemplatesViewModel() {
  const { getLocale } = useTranslationLocale();
  const locale = getLocale().languageTag.startsWith("pt") ? "pt-BR" : "en-US";
  const owners = useOwners();
  const [selected, setSelected] = useState<string>();
  const [name, setName] = useState("");
  const [ownerKey, setOwnerKey] = useState<string>();
  const [items, setItems] = useState<DraftItem[]>([]);
  const [attempted, setAttempted] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [canWrite, setCanWrite] = useState(true);

  const query = useQuery<PackingTemplatesResult>({
    cacheKey: travelKeys.packingTemplates(locale),
    fetch: async () => useCases.getPackingTemplatesUseCase.execute(locale),
  });
  const create = useMutation({
    cacheKey: [useCases.createPackingTemplateUseCase.uniqueName],
    fetch: useCases.createPackingTemplateUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updatePackingTemplateUseCase.uniqueName],
    fetch: useCases.updatePackingTemplateUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deletePackingTemplateUseCase.uniqueName],
    fetch: useCases.deletePackingTemplateUseCase.execute,
  });

  useEffect(() => {
    if (
      create.status === "success" ||
      update.status === "success" ||
      remove.status === "success"
    ) {
      void invalidateTravel();
      setConfirmDelete(false);
      if (create.status === "success" || remove.status === "success") {
        setSelected(undefined);
      }
    }
  }, [create.status, update.status, remove.status]);

  function load(read: PackingTemplateRead) {
    setName(read.template.name);
    setCanWrite(read.canWrite);
    setItems(
      read.template.items.map((item) => ({
        category: item.category,
        key: `${Math.random()}`,
        max: item.quantityMax === undefined ? "" : String(item.quantityMax),
        mode: item.quantityMode,
        name: item.name,
        perTraveler: item.perTraveler,
        quantity: item.quantity === undefined ? "" : String(item.quantity),
      })),
    );
  }

  function onSelect(id: string) {
    setAttempted(false);
    setSelected(id);
    if (id === NEW) {
      setName("");
      setItems([newItem()]);
      setCanWrite(true);

      return;
    }
    void useCases.getPackingTemplateUseCase.execute(id).then(load);
  }

  const options = (owners.data ?? []).map((owner) => ({
    label: owner.name,
    value: `${owner.type}:${owner.id}`,
  }));
  const owner = ownerKey ?? options[0]?.value;
  const failure = create.error ?? update.error ?? remove.error;
  let failureKey: TranslationKeys | undefined;

  if (failure instanceof TripRefused) {
    failureKey = FAILURE_KEYS[failure.tripCode] ?? GENERIC_FAILURE;
  } else if (failure) {
    failureKey = GENERIC_FAILURE;
  }

  const filled = items.filter(
    (item) => item.name.trim() !== "" && item.category.trim() !== "",
  );

  function body() {
    return {
      items: filled.map((item) => ({
        category: item.category.trim(),
        name: item.name.trim(),
        perTraveler: item.perTraveler,
        quantity:
          item.mode === PackingQuantityMode.NONE
            ? undefined
            : numberOf(item.quantity),
        quantityMax:
          item.mode === PackingQuantityMode.PER_DAY
            ? numberOf(item.max)
            : undefined,
        quantityMode: item.mode,
      })),
      name: name.trim(),
    };
  }

  function onSave() {
    setAttempted(true);

    if (!name.trim() || filled.length === 0) {
      return;
    }
    if (selected === NEW) {
      const [ownerType, ownerId] = (owner ?? "").split(":");

      create.mutate({ ...body(), ownerId, ownerType: ownerType as OwnerType });
    } else if (selected) {
      update.mutate({ ...body(), id: selected });
    }
  }

  return {
    attempted,
    canAddItem: items.length < MAX_ITEMS,
    canWrite,
    confirmDelete,
    failureKey,
    isDeleting: remove.status === "pending",
    isEditing: selected !== undefined && selected !== NEW,
    isLoading: query.isFetching && !query.data,
    isSaving: create.status === "pending" || update.status === "pending",
    items,
    itemsError: attempted && filled.length === 0,
    name,
    nameError: attempted && !name.trim(),
    onAddItem: () => setItems((current) => [...current, newItem()]),
    onDeleteCancel: () => setConfirmDelete(false),
    onDeleteConfirm: () => {
      if (selected && selected !== NEW) {
        remove.mutate(selected);
      }
    },
    onDeleteRequest: () => setConfirmDelete(true),
    onItemChange: (key: string, change: Partial<DraftItem>) =>
      setItems((current) =>
        current.map((item) =>
          item.key === key ? { ...item, ...change } : item,
        ),
      ),
    onItemRemove: (key: string) =>
      setItems((current) => current.filter((item) => item.key !== key)),
    onNameChange: setName,
    onNew: () => onSelect(NEW),
    onOwnerChange: setOwnerKey,
    onRetry: async () => query.refetch(),
    onSave,
    onSelect,
    options,
    owner,
    queryFailed: !!query.error && !query.data,
    result: query.data,
    selected,
    selectedIsNew: selected === NEW,
  };
}
