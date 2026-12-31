import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { useUser } from "@application/providers/user";
import { RoutineRoom } from "@domain/entities/routine/RoutineRoomEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { roomFields } from "@presentation/constants/roomAppearance";
import useOwners from "@presentation/hooks/useOwners";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import useRoomMutations from "@screens/Routine/hooks/useRoomMutations";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";

import {
  defaultRoomForm,
  fromRoom,
  isRoomLimitReached,
  isRoomNameValid,
  moveRoomId,
  RoomFormState,
} from "../models/roomForm";

export type RoomsVM = ReturnType<typeof useRoomsViewModel>;

export default useRoomsViewModel;

// The stored rooms by position, or in the order the user just chose (rooms that came since keep the end).
function orderedRooms(stored: RoutineRoom[], order: null | string[]) {
  const sorted = [...stored].sort((a, b) => a.position - b.position);

  if (order === null) {
    return sorted;
  }

  const byId = new Map(sorted.map((room) => [room.id, room]));
  const chosen = order.flatMap((id) => byId.get(id) ?? []);
  const rest = sorted.filter((room) => !order.includes(room.id));

  return [...chosen, ...rest];
}

// Spec 185 FR 1-4: the rooms of one owner (a person or a family): list, reorder, create, edit and delete. The modal takes the
// `ownerId` (and `ownerType`) it opens for; with more than one writable owner a chip row switches owner.
function useRoomsViewModel() {
  const params = useLocalSearchParams<{
    ownerId?: string;
    ownerType?: string;
  }>();
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const { closeModal } = useModalNavigation();
  const userId = useUser().data?.profile.id ?? "";
  const owners = useOwners().data ?? [];
  const writable = activeOwners(owners);
  const [chosenOwnerId, setChosenOwnerId] = useState<string>();
  const ownerId = chosenOwnerId ?? params.ownerId ?? userId;
  const owner = owners.find((item) => item.id === ownerId);
  const ownerType =
    owner?.type ??
    (params.ownerType === OwnerType.FAMILY ? OwnerType.FAMILY : OwnerType.USER);
  const rooms = useRoutineRooms({
    ownerId: ownerId === "" ? undefined : ownerId,
    ownerType,
  });
  const mutations = useRoomMutations();
  const [form, setForm] = useState<RoomFormState>(defaultRoomForm);
  const [editingId, setEditingId] = useState<null | string>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<null | string>(null);
  const [triedSave, setTriedSave] = useState(false);
  const [error, setError] = useState<unknown>();
  // The order the user just chose, until the refetch brings the stored one.
  const [order, setOrder] = useState<null | string[]>(null);

  const stored = rooms.data?.items ?? [];
  const items = orderedRooms(stored, order);
  const readOnly = rooms.data?.readOnly ?? false;
  const code = error ? routineErrorCode(error) : undefined;
  const limitReached =
    editingId === null && isRoomLimitReached(stored.length)
      ? true
      : code === "ROOM_LIMIT";
  const nameTaken = code === "ROOM_NAME_TAKEN";
  const nameInvalid = triedSave && !isRoomNameValid(form.name);
  const formError: TranslationKeys | undefined =
    error && !nameTaken && code !== "ROOM_LIMIT"
      ? routineErrorKey(error)
      : undefined;
  const deleting = items.find((room) => room.id === deletingId);

  function nameFieldError(): string | undefined {
    if (nameTaken) {
      return t("routines.errors.ROOM_NAME_TAKEN");
    }

    return nameInvalid ? t("routines.rooms.nameHint") : undefined;
  }

  async function attempt(action: () => Promise<unknown>): Promise<boolean> {
    try {
      await action();
      setError(undefined);

      return true;
    } catch (caught) {
      setError(caught);

      return false;
    }
  }

  function resetForm() {
    setForm(defaultRoomForm());
    setEditingId(null);
    setTriedSave(false);
    setError(undefined);
  }

  function patchForm(values: Partial<RoomFormState>) {
    setError(undefined);
    setForm((current) => ({ ...current, ...values }));
  }

  async function applyOrder(ids: string[]) {
    setOrder(ids);
    await attempt(async () =>
      mutations.reorder({
        ids,
        locale: getLocale().languageTag,
        ownerId,
        ownerType,
      }),
    );
    setOrder(null);
  }

  async function onSubmit() {
    setTriedSave(true);

    if (!isRoomNameValid(form.name) || limitReached || readOnly) {
      return;
    }

    const values = {
      ...roomFields(form.swatch, form.icon),
      name: form.name.trim(),
    };
    const saved = await attempt(async () =>
      editingId
        ? mutations.update(editingId, values)
        : mutations.create({
            ...values,
            locale: getLocale().languageTag,
            ownerId,
            ownerType,
          }),
    );

    if (saved) {
      resetForm();
      setFormOpen(false);
    }
  }

  return {
    busy: mutations.busy,
    deleting: deleting
      ? {
          body:
            deleting.taskCount === 0
              ? t("routines.rooms.deleteConfirmNone")
              : t(
                  pluralKey(
                    "routines.rooms.deleteConfirmBody",
                    deleting.taskCount,
                  ),
                  { count: deleting.taskCount },
                ),
          id: deleting.id,
          title: t("routines.rooms.deleteConfirm", { name: deleting.name }),
        }
      : null,
    editingId,
    form,
    formError,
    formOpen,
    isLoading: rooms.isFetching && !rooms.data,
    isLoadingFailed: !!rooms.error && !rooms.data,
    limitReached,
    nameError: nameFieldError(),
    onClose: closeModal,
    onColorChange: (swatch: string) => patchForm({ swatch }),
    onDeleteCancel: () => setDeletingId(null),
    onDeleteConfirm: async () => {
      if (deletingId === null) {
        return;
      }

      const removed = await attempt(async () => mutations.remove(deletingId));

      if (removed) {
        if (editingId === deletingId) {
          resetForm();
          setFormOpen(false);
        }
        setDeletingId(null);
      }
    },
    onDeleteRequest: (id: string) => {
      setError(undefined);
      setDeletingId(id);
    },
    onEdit: (id: string) => {
      const room = items.find((item) => item.id === id);

      if (room) {
        setError(undefined);
        setTriedSave(false);
        setForm(fromRoom(room));
        setEditingId(id);
        setFormOpen(true);
      }
    },
    onFormClose: () => {
      resetForm();
      setFormOpen(false);
    },
    onIconChange: (icon: string) => patchForm({ icon }),
    onMove: async (id: string, by: -1 | 1) =>
      applyOrder(
        moveRoomId(
          items.map((room) => room.id),
          id,
          by,
        ),
      ),
    onNameChange: (name: string) => patchForm({ name }),
    onNew: () => {
      resetForm();
      setFormOpen(true);
    },
    onOwnerChange: (id: string) => {
      setChosenOwnerId(id);
      setOrder(null);
      setDeletingId(null);
      resetForm();
    },
    onReorder: async (next: RoutineRoom[]) =>
      applyOrder(next.map((room) => room.id)),
    onSubmit,
    ownerId,
    ownerName:
      owner?.type === OwnerType.FAMILY
        ? owner.name
        : t("routines.form.personal"),
    ownerOptions: writable.map((item) => ({
      id: item.id,
      label:
        item.type === OwnerType.FAMILY
          ? item.name
          : t("routines.form.personal"),
    })),
    readOnly,
    rooms: items.map((room) => ({
      ...room,
      countText:
        room.taskCount === 0
          ? t("routines.rooms.countNone")
          : t(pluralKey("routines.rooms.count", room.taskCount), {
              count: room.taskCount,
            }),
    })),
    showOwnerPicker: writable.length > 1,
    triedSave,
  };
}
