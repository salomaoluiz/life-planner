import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { RoutineSummary } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { appearanceFields } from "@presentation/constants/routineAppearance";
import useOwners from "@presentation/hooks/useOwners";
import { TranslationKeys } from "@presentation/i18n/types";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";

import useForm from "./useForm";

export type RoutineFormVM = ReturnType<typeof useRoutineFormViewModel>;

export default useRoutineFormViewModel;

// Spec 173 FR 26: create or edit a routine (two columns on web and tablet, one on the phone).
function useRoutineFormViewModel() {
  const params = useLocalSearchParams<{ id?: string }>();
  const { closeModal } = useModalNavigation();
  const editingId = params.id;
  const isEditing = !!editingId;
  const userId = useUser().data?.profile.id ?? "";
  const owners = useOwners().data;
  const writable = activeOwners(owners ?? []);
  const form = useForm();
  const existing = useRoutineQuery(editingId).data?.item;
  const [ownerId, setOwnerId] = useState<string>();
  const [loaded, setLoaded] = useState(false);
  const effectiveOwnerId = ownerId ?? existing?.owner.id ?? userId;
  const owner = (owners ?? []).find((item) => item.id === effectiveOwnerId);

  const save = useMutation({
    cacheKey: [
      isEditing
        ? useCases.updateRoutineUseCase.uniqueName
        : useCases.createRoutineUseCase.uniqueName,
    ],
    fetch: async (payload: {
      appearance: { color?: string; icon?: string };
      description: string;
      name: string;
      ownerId: string;
      ownerType: OwnerType;
    }): Promise<RoutineSummary> =>
      isEditing
        ? useCases.updateRoutineUseCase.execute({
            ...payload.appearance,
            description: payload.description,
            id: editingId,
            name: payload.name,
          })
        : useCases.createRoutineUseCase.execute({
            ...payload.appearance,
            description: payload.description,
            name: payload.name,
            ownerId: payload.ownerId,
            ownerType: payload.ownerType,
          }),
  });

  // Editing: the form starts from the stored routine, once.
  useEffect(() => {
    if (!existing || loaded) {
      return;
    }

    setLoaded(true);
    form.load({
      coverColor: existing.color,
      description: existing.description ?? "",
      icon: existing.icon,
      name: existing.name,
    });
  }, [existing, loaded]);

  useEffect(() => {
    if (save.status === "success" && save.data) {
      void invalidateRoutines({ finance: isEditing });
      closeModal();

      if (!isEditing) {
        const { id } = save.data;

        // Navigating while `(modals)` is still focused renders "Unmatched Route": open the detail on the next tick.
        setTimeout(() => {
          router.push(`/routines/detail/${id}` as never);
        }, 0);
      }
    }
  }, [save.status]);

  const errorCode = save.error ? routineErrorCode(save.error) : undefined;
  const nameTaken = errorCode === "ROUTINE_NAME_TAKEN";
  const formError: TranslationKeys | undefined =
    save.error && !nameTaken ? routineErrorKey(save.error) : undefined;

  function onSave() {
    form.setTriedSave(true);

    if (!form.isValid || !owner) {
      return;
    }

    save.mutate({
      appearance: appearanceFields(form.coverColor, form.icon),
      description: form.state.description,
      name: form.state.name,
      ownerId: owner.id,
      ownerType: owner.type,
    });
  }

  return {
    coverColor: form.state.coverColor,
    description: form.state.description,
    errors: form.errors,
    formError,
    icon: form.state.icon,
    isEditing,
    isSaving: save.isFetching,
    name: form.state.name,
    nameTaken,
    onClose: closeModal,
    onColorChange: form.onColorChange,
    onDescriptionChange: form.onDescriptionChange,
    onIconChange: form.onIconChange,
    onNameChange: form.onNameChange,
    onOwnerChange: setOwnerId,
    onSave,
    ownerId: effectiveOwnerId,
    ownerName: owner?.type === OwnerType.FAMILY ? owner.name : "",
    ownerOptions: writable.map((item) => ({
      id: item.id,
      isUser: item.type === OwnerType.USER,
      name: item.name,
    })),
    showOwnerPicker: !isEditing && writable.length > 1,
    triedSave: form.triedSave,
  };
}
