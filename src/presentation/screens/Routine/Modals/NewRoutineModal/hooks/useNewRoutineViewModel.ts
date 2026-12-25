import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { useKitTheme } from "@components/utils/useKitTheme";
import { ROUTINE_DESCRIPTION_MAX } from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import { appearanceFields } from "@presentation/constants/routineAppearance";
import useOwners from "@presentation/hooks/useOwners";
import { useLocaleTag, useTranslation } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { activeOwners } from "@screens/Financial/models/ownerOptions";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";
import useRoutineTemplate from "@screens/Routine/hooks/useRoutineTemplate";
import useRoutineTemplates from "@screens/Routine/hooks/useRoutineTemplates";
import {
  formFromFrequencyTime,
  TaskFormState,
} from "@screens/Routine/Modals/TaskFormModal/models/taskFormMapping";
import { localToday } from "@screens/Routine/models/dates";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";
import { templateTaskLines } from "@screens/Routine/models/templateLines";
import {
  canCreate,
  missingRooms,
  nameKey,
  reviewErrors,
  reviewPayload,
  ReviewTask,
  reviewTasks,
  tickedCount,
} from "@screens/Routine/models/templateReview";
import { templateTint } from "@screens/Routine/models/templateTints";

import {
  buildChoose,
  NEW_MINE,
  NewGroupKey,
  presetSource,
  ReviewSource,
  templateSource,
} from "../models/NewRoutineUIModel";

export type NewRoutineVM = ReturnType<typeof useNewRoutineViewModel>;

export default useNewRoutineViewModel;

const WEIGHT_KEYS = ["1", "2", "3", "4", "5"] as const;

// Spec 184 FR 10-14: "New routine" starts from scratch or from a template (choose step), then the review (untick tasks,
// name, owner, color, icon, description, each task's frequency and time) and one request creates the routine and its tasks.
function useNewRoutineViewModel() {
  const params = useLocalSearchParams<{
    ownerId?: string;
    presetKey?: string;
    templateId?: string;
  }>();
  const { t } = useTranslation();
  const languageTag = useLocaleTag();
  const { closeModal, openModal } = useModalNavigation();
  const { colors } = useKitTheme();
  const meId = useUser().data?.profile?.id ?? "";
  const allOwners = useOwners().data;
  const writable = activeOwners(allOwners ?? []);
  const templates = useRoutineTemplates();
  const data = templates.data;
  const today = localToday();
  const ctx = useMemo(() => ({ languageTag, t }), [languageTag, t]);
  const [step, setStep] = useState<"choose" | "review">(
    params.presetKey || params.templateId ? "review" : "choose",
  );
  const [picked, setPicked] = useState({
    presetKey: params.presetKey,
    templateId: params.templateId,
  });
  const [group, setGroup] = useState<NewGroupKey>("HOME");
  const detail = useRoutineTemplate(picked.templateId);
  const [initKey, setInitKey] = useState<string>();
  const [name, setName] = useState("");
  const [ownerId, setOwnerId] = useState("");
  const [routineColor, setColor] = useState("");
  const [icon, setIcon] = useState("");
  const [description, setDescription] = useState("");
  const [rows, setRows] = useState<ReviewTask[]>([]);
  const [openRow, setOpenRow] = useState<null | number>(null);
  const [iconOpen, setIconOpen] = useState(false);

  const source: ReviewSource | undefined = useMemo(() => {
    if (picked.presetKey) {
      const preset = data?.presets.find(
        (item) => item.key === picked.presetKey,
      );

      return preset ? presetSource(preset) : undefined;
    }

    return detail.data ? templateSource(detail.data.template) : undefined;
  }, [data, detail.data, picked]);

  const create = useMutation({
    cacheKey: [useCases.createRoutineFromTemplateUseCase.uniqueName],
    fetch: async (payload: {
      appearance: { color?: string; icon?: string };
      description: null | string;
      name: string;
      ownerId: string;
      ownerType: OwnerType;
      tasks: ReturnType<typeof reviewPayload>;
      templateName: string;
    }) => {
      const { appearance, ...rest } = payload;

      return useCases.createRoutineFromTemplateUseCase.execute({
        ...rest,
        ...appearance,
      });
    },
  });

  // Decision 9: the owner of the list filter if it is writable, else the personal owner.
  function defaultOwner(): string {
    const requested = writable.find((owner) => owner.id === params.ownerId);
    const personal = writable.find((owner) => owner.type === OwnerType.USER);

    return requested?.id ?? personal?.id ?? meId;
  }

  // The review starts from the template, once per template picked.
  useEffect(() => {
    if (!source || initKey === source.key) {
      return;
    }

    setInitKey(source.key);
    setName(source.name);
    setColor(source.routineColor);
    setIcon(source.icon);
    setDescription(source.description);
    setRows(reviewTasks(source.tasks));
    setOpenRow(null);
    setIconOpen(false);
    setOwnerId((current) => current || defaultOwner());
  }, [source, initKey]);

  useEffect(() => {
    if (ownerId === "" && writable.length > 0) {
      setOwnerId(defaultOwner());
    }
  }, [ownerId, writable.length]);

  useEffect(() => {
    if (create.status === "success" && create.data) {
      const { item, roomsCreated, taskCount } = create.data;

      void invalidateRoutines();
      setRoutineFlash({
        count: taskCount,
        message: "routines.review.created",
        rooms: roomsCreated,
      });
      closeModal();

      // Navigating while `(modals)` is still focused renders "Unmatched Route": open the detail on the next tick.
      setTimeout(() => {
        router.push(`/routines/detail/${item.id}` as never);
      }, 0);
    }
  }, [create.status]);

  const owner = writable.find((item) => item.id === ownerId);
  const family = owner?.type === OwnerType.FAMILY;
  const ticked = tickedCount(rows);
  const errors = reviewErrors(rows);
  const errorCode = create.error ? routineErrorCode(create.error) : undefined;
  const nameTaken = errorCode === "ROUTINE_NAME_TAKEN";
  const choose = useMemo(
    () =>
      data
        ? buildChoose(
            data,
            group,
            ctx,
            today,
            t("routines.templates.yours"),
            colors.textSecondary,
          )
        : undefined,
    [data, group, ctx, today, colors.textSecondary, t],
  );

  function weightLabel(weight: number): string {
    return t(
      `routines.tasks.form.weight.${WEIGHT_KEYS[weight - 1] ?? "2"}` as TranslationKeys,
    );
  }

  const lines = source ? templateTaskLines(source.tasks, ctx, today) : [];
  // Spec 185 FR 25: the rooms of the chosen owner are read only when a task of the template has a room.
  const ownerRooms = useRoutineRooms({
    enabled: step === "review" && rows.some((row) => row.task.room !== null),
    ownerId: owner?.id,
    ownerType: owner?.type,
  }).data?.items;
  const toCreate = ownerRooms ? missingRooms(rows, ownerRooms) : [];
  const reviewRows = rows.map((row, index) => {
    const form: TaskFormState =
      row.adjusted ??
      formFromFrequencyTime(row.task.frequency, row.task.time, today);

    return {
      form,
      id: row.id,
      index,
      name: row.task.name,
      on: row.on,
      open: openRow === index,
      room: row.task.room
        ? {
            dot:
              ownerRooms?.find(
                (room) =>
                  nameKey(room.name) === nameKey(row.task.room?.name ?? ""),
              )?.color ?? null,
            name: row.task.room.name,
          }
        : undefined,
      summary: lines[index]?.summary ?? "",
      weightLabel: family ? weightLabel(row.task.weight) : undefined,
    };
  });

  function onUse(ref: { id: string; isPreset: boolean }) {
    setPicked(
      ref.isPreset
        ? { presetKey: ref.id, templateId: undefined }
        : { presetKey: undefined, templateId: ref.id },
    );
    setStep("review");
  }

  function onCreate() {
    if (!owner || !canCreate(rows, name)) {
      return;
    }

    create.mutate({
      appearance: appearanceFields(routineColor, icon),
      description: description.trim() === "" ? null : description.trim(),
      name: name.trim(),
      ownerId: owner.id,
      ownerType: owner.type,
      tasks: reviewPayload(rows, owner.type),
      templateName: source?.name ?? "",
    });
  }

  function onAdjustChange(index: number, patch: Partial<TaskFormState>) {
    setRows((current) =>
      current.map((row, at) =>
        at === index
          ? {
              ...row,
              adjusted: {
                ...(row.adjusted ??
                  formFromFrequencyTime(
                    row.task.frequency,
                    row.task.time,
                    today,
                  )),
                ...patch,
              },
            }
          : row,
      ),
    );
  }

  const personalLabel = t("routines.form.personal");

  return {
    canCreate: !!owner && canCreate(rows, name) && !create.isFetching,
    chooseCards: choose?.cards ?? [],
    chooseGroups: choose?.groups ?? [],
    colorExtra: source
      ? {
          label: t("routines.review.templateColor"),
          value: source.routineColor,
        }
      : undefined,
    createLabel:
      ticked === 0
        ? t("routines.review.tickOne")
        : t(pluralKey("routines.review.create", ticked), { count: ticked }),
    createsRooms:
      toCreate.length > 0
        ? t("routines.review.createsRooms", { names: toCreate.join(", ") })
        : null,
    description,
    descriptionMax: ROUTINE_DESCRIPTION_MAX,
    errorKey:
      create.error && !nameTaken ? routineErrorKey(create.error) : undefined,
    errorLoading: !!templates.error && !data,
    footer: t("routines.review.count", { on: ticked, total: rows.length }),
    icon,
    iconOpen,
    iconTint: templateTint(routineColor),
    isCreating: create.isFetching,
    isFamily: family,
    isLoading: step === "choose" ? !data : !source,
    mineKey: NEW_MINE,
    name,
    nameTaken,
    onAdjust: (index: number) =>
      setOpenRow((current) => (current === index ? null : index)),
    onAdjustChange,
    onBack: () => {
      setOpenRow(null);
      setStep("choose");
    },
    onClose: closeModal,
    onColorChange: setColor,
    onCreate,
    onDescriptionChange: setDescription,
    onGroup: setGroup,
    onIconChange: (value: string) => {
      setIcon(value);
      setIconOpen(false);
    },
    onIconToggle: () => setIconOpen((current) => !current),
    onNameChange: setName,
    onOwnerChange: setOwnerId,
    onRetry: async () => templates.refetch(),
    onScratch: () => {
      closeModal();
      // `closeModal()` followed by a push must push inside a timer (the modal stack is still settling).
      setTimeout(() => {
        openModal("routines_routine_form");
      }, 0);
    },
    onToggle: (index: number) =>
      setRows((current) =>
        current.map((row, at) =>
          at === index ? { ...row, on: !row.on } : row,
        ),
      ),
    onUse,
    ownerChips:
      writable.length > 1
        ? writable.map((item) => ({
            label: item.type === OwnerType.USER ? personalLabel : item.name,
            testID: `routines.review.owner.${item.id}`,
            value: item.id,
          }))
        : [],
    ownerId,
    routineColor,
    rowErrors: errors,
    rows: reviewRows,
    selectedGroup: group,
    sourceName: source?.name ?? "",
    step,
    tasksOf: t("routines.review.tasksOf", { on: ticked, total: rows.length }),
    weightHint: family
      ? t("routines.review.weightHint")
      : t("routines.review.personalNoWeight"),
  };
}
