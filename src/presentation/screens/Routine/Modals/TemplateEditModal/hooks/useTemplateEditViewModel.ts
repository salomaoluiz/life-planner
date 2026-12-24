import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";

import { useCases } from "@application/useCases";
import {
  ROUTINE_TEMPLATE_DESCRIPTION_MAX,
  ROUTINE_TEMPLATE_NAME_MAX,
} from "@domain/entities/routine/RoutineTemplateEntities";
import { useMutation } from "@infrastructure/fetcher";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutineTemplates from "@screens/Routine/hooks/invalidateRoutineTemplates";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";

export type TemplateEditVM = ReturnType<typeof useTemplateEditViewModel>;

export default useTemplateEditViewModel;

// Spec 184 FR 20: rename a template and change its description (a small modal, a bottom sheet on the phone). The values
// start from the cached templates list, once.
function useTemplateEditViewModel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { closeModal } = useModalNavigation();
  const existing = useRoutineTemplates().data?.items.find(
    (item) => item.id === id,
  );
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loaded, setLoaded] = useState(false);

  const save = useMutation({
    cacheKey: [useCases.updateRoutineTemplateUseCase.uniqueName],
    fetch: async (payload: { description: null | string; name: string }) =>
      useCases.updateRoutineTemplateUseCase.execute({ id, ...payload }),
  });

  useEffect(() => {
    if (existing && !loaded) {
      setLoaded(true);
      setName(existing.name);
      setDescription(existing.description ?? "");
    }
  }, [existing, loaded]);

  useEffect(() => {
    if (save.status === "success") {
      void invalidateRoutineTemplates();
      closeModal();
    }
  }, [save.status]);

  const nameTaken =
    !!save.error &&
    routineErrorCode(save.error) === "ROUTINE_TEMPLATE_NAME_TAKEN";
  const trimmed = name.trim();

  return {
    canSave: trimmed.length > 0 && !save.isFetching,
    description,
    descriptionMax: ROUTINE_TEMPLATE_DESCRIPTION_MAX,
    formError:
      save.error && !nameTaken ? routineErrorKey(save.error) : undefined,
    isSaving: save.isFetching,
    name,
    nameMax: ROUTINE_TEMPLATE_NAME_MAX,
    nameTaken,
    onClose: closeModal,
    onDescriptionChange: setDescription,
    onNameChange: setName,
    onSave: () => {
      if (trimmed.length === 0) {
        return;
      }

      save.mutate({
        description: description.trim() === "" ? null : description.trim(),
        name: trimmed,
      });
    },
  };
}
