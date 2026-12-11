import { useEffect, useState } from "react";

import { travelKeys } from "@application/queryKeys/travelKeys";
import { useCases } from "@application/useCases";
import { TripRefused } from "@domain/entities/errors";
import {
  ChecklistGroup,
  ChecklistTemplateRead,
  ChecklistTemplatesResult,
} from "@domain/entities/travel/TripChecklistEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslationLocale } from "@presentation/i18n";
import { TranslationKeys } from "@presentation/i18n/types";
import invalidateTravel from "@screens/Travel/hooks/invalidateTravel";

export type ChecklistTemplatesVM = ReturnType<
  typeof useChecklistTemplatesViewModel
>;

export interface DraftItem {
  days: string;
  group: ChecklistGroup;
  key: string;
  perTraveler: boolean;
  title: string;
}

export default useChecklistTemplatesViewModel;

const MAX_ITEMS = 100;
const NEW = "new";
const GENERIC_FAILURE = "travel.checklistTemplate.error" as const;
const FAILURE_KEYS: Record<string, TranslationKeys> = {
  CHECKLIST_TEMPLATE_EMPTY: "travel.checklistTemplate.emptyItems",
  CHECKLIST_TEMPLATE_NAME_IN_USE: "travel.checklistTemplate.nameInUse",
  CHECKLIST_TEMPLATE_TOO_LARGE: "travel.checklistTemplate.tooLarge",
};

function newItem(): DraftItem {
  return {
    days: "",
    group: ChecklistGroup.OTHER,
    key: `${Date.now()}-${Math.random()}`,
    perTraveler: false,
    title: "",
  };
}

// Spec 155 FR 12, 14, 20: the templates of every owner the user reads, the app presets as a read-only line and the
// editor: name, owner (new only) and the items (title, group, deadline, per traveler).
function useChecklistTemplatesViewModel() {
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

  const query = useQuery<ChecklistTemplatesResult>({
    cacheKey: travelKeys.checklistTemplates(locale),
    fetch: async () => useCases.getChecklistTemplatesUseCase.execute(locale),
  });
  const create = useMutation({
    cacheKey: [useCases.createChecklistTemplateUseCase.uniqueName],
    fetch: useCases.createChecklistTemplateUseCase.execute,
  });
  const update = useMutation({
    cacheKey: [useCases.updateChecklistTemplateUseCase.uniqueName],
    fetch: useCases.updateChecklistTemplateUseCase.execute,
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteChecklistTemplateUseCase.uniqueName],
    fetch: useCases.deleteChecklistTemplateUseCase.execute,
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

  function load(read: ChecklistTemplateRead) {
    setName(read.template.name);
    setCanWrite(read.canWrite);
    setItems(
      read.template.items.map((item) => ({
        days: item.daysBefore === undefined ? "" : String(item.daysBefore),
        group: item.group,
        key: `${Math.random()}`,
        perTraveler: item.perTraveler,
        title: item.title,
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
    void useCases.getChecklistTemplateUseCase.execute(id).then(load);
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

  const filled = items.filter((item) => item.title.trim() !== "");

  function body() {
    return {
      items: filled.map((item) => ({
        daysBefore: item.days === "" ? undefined : Number(item.days),
        group: item.group,
        perTraveler: item.perTraveler,
        title: item.title.trim(),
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
