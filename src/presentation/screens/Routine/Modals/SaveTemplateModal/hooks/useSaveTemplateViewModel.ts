import { useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useCases } from "@application/useCases";
import { ROUTINE_DESCRIPTION_MAX } from "@domain/entities/routine/RoutineEntities";
import { ROUTINE_TEMPLATE_NAME_MAX } from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutineTemplates from "@screens/Routine/hooks/invalidateRoutineTemplates";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";
import { routineSummaryLine } from "@screens/Routine/models/routineSummary";
import { nameKey } from "@screens/Routine/models/templateReview";

export type SaveTemplateVM = ReturnType<typeof useSaveTemplateViewModel>;

export default useSaveTemplateViewModel;

type Mode = "NEW" | "REPLACE";

const WEIGHT_KEYS = ["1", "2", "3", "4", "5"] as const;
// A personal routine stores the default weight 2 (spec 184 FR 18).
const PERSONAL_WEIGHT = 2;

// Spec 184 FR 17-18: "Save as template": a new template (name, owner, description) or the replacement of one of the user's
// writable templates. The right column lists what goes in: the active tasks in the 173 order.
function useSaveTemplateViewModel() {
  const { routineId } = useLocalSearchParams<{ routineId: string }>();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal } = useModalNavigation();
  const routine = useRoutineQuery(routineId).data;
  const owners = activeOwners(useOwners().data ?? []);
  const templates = useRoutineTemplates().data;
  const writableTemplates = (templates?.items ?? []).filter(
    (item) => item.canWrite,
  );
  const [mode, setMode] = useState<Mode>("NEW");
  const [name, setName] = useState<string>();
  const [ownerId, setOwnerId] = useState<string>();
  const [description, setDescription] = useState<string>();
  const [targetId, setTargetId] = useState<string>();
  const ctx = useMemo(() => ({ languageTag, t }), [languageTag, t]);

  const item = routine?.item;
  const effectiveName = name ?? item?.name ?? "";
  const effectiveDescription = description ?? item?.description ?? "";
  const routineOwner = owners.find((owner) => owner.id === item?.owner.id);
  const effectiveOwner =
    owners.find((owner) => owner.id === ownerId) ??
    routineOwner ??
    owners.find((owner) => owner.type === OwnerType.USER);
  const effectiveTarget = targetId ?? writableTemplates[0]?.id ?? "";

  const save = useMutation({
    cacheKey: [useCases.saveRoutineAsTemplateUseCase.uniqueName],
    fetch: async (
      payload: Parameters<
        typeof useCases.saveRoutineAsTemplateUseCase.execute
      >[0],
    ) => useCases.saveRoutineAsTemplateUseCase.execute(payload),
  });

  useEffect(() => {
    if (save.status === "success") {
      void invalidateRoutineTemplates();
      setRoutineFlash({
        message:
          mode === "NEW"
            ? "routines.saveTemplate.done"
            : "routines.saveTemplate.replaced",
      });
      closeModal();
    }
  }, [save.status]);

  const family = item?.owner.type === OwnerType.FAMILY;
  const rows = [...(routine?.tasks ?? [])]
    .sort((a, b) =>
      nameKey(a.name) === nameKey(b.name)
        ? a.id.localeCompare(b.id)
        : nameKey(a.name).localeCompare(nameKey(b.name)),
    )
    .map((task) => ({
      id: task.id,
      name: task.name,
      summary: routineSummaryLine(task, ctx),
      weightLabel: t(
        `routines.tasks.form.weight.${WEIGHT_KEYS[(family ? task.weight : PERSONAL_WEIGHT) - 1] ?? "2"}` as TranslationKeys,
      ),
    }));
  const nameTaken =
    !!save.error &&
    routineErrorCode(save.error) === "ROUTINE_TEMPLATE_NAME_TAKEN";
  const canSave =
    !save.isFetching &&
    !!item &&
    (mode === "NEW"
      ? effectiveName.trim().length > 0 && !!effectiveOwner
      : effectiveTarget !== "");

  function onSave() {
    if (!canSave || !item) {
      return;
    }

    if (mode === "REPLACE") {
      save.mutate({
        input: { mode: "REPLACE", templateId: effectiveTarget },
        routineId: item.id,
      });

      return;
    }

    if (!effectiveOwner) {
      return;
    }

    const trimmed = effectiveDescription.trim();

    save.mutate({
      input: {
        mode: "NEW",
        name: effectiveName.trim(),
        ownerId: effectiveOwner.id,
        ownerType: effectiveOwner.type,
        ...(trimmed === "" ? {} : { description: trimmed }),
      },
      routineId: item.id,
    });
  }

  return {
    canSave,
    description: effectiveDescription,
    descriptionMax: ROUTINE_DESCRIPTION_MAX,
    errorKey:
      save.error && !nameTaken ? routineErrorKey(save.error) : undefined,
    footer: t(pluralKey("routines.saveTemplate.footer", rows.length), {
      count: rows.length,
    }),
    isLoading: !item,
    isSaving: save.isFetching,
    mode,
    name: effectiveName,
    nameMax: ROUTINE_TEMPLATE_NAME_MAX,
    nameTaken,
    onCancel: closeModal,
    onDescriptionChange: setDescription,
    onMode: (next: Mode) => setMode(next),
    onNameChange: setName,
    onOwnerChange: setOwnerId,
    onSave,
    onTargetChange: setTargetId,
    ownerChips:
      owners.length > 1
        ? owners.map((owner) => ({
            label:
              owner.type === OwnerType.USER
                ? t("routines.form.personal")
                : owner.name,
            testID: `routines.saveTemplate.owner.${owner.id}`,
            value: owner.id,
          }))
        : [],
    ownerFamily: effectiveOwner?.type === OwnerType.FAMILY,
    ownerId: effectiveOwner?.id ?? "",
    replaceAvailable: writableTemplates.length > 0,
    rows,
    subtitle: item
      ? t(pluralKey("routines.saveTemplate.subtitle", rows.length), {
          count: rows.length,
          name: item.name,
        })
      : "",
    targetId: effectiveTarget,
    targetOptions: writableTemplates.map((template) => ({
      label: t("routines.saveTemplate.targetMeta", {
        count: template.taskCount,
        name: template.name,
        owner:
          template.owner.type === OwnerType.USER || !template.owner.name
            ? t("routines.form.personal")
            : template.owner.name,
      }),
      value: template.id,
    })),
  };
}
