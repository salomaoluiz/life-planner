import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";

import AccountDTO from "@application/dto/financial/AccountDTO";
import CategoryDTO from "@application/dto/financial/CategoryDTO";
import CreditCardDTO from "@application/dto/financial/CreditCardDTO";
import StockDTO from "@application/dto/stock/StockDTO";
import { financeKeys } from "@application/queryKeys/financeKeys";
import { useCases } from "@application/useCases";
import { formatAmount } from "@components/AmountText/formatAmount";
import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import {
  RoutineAssignmentMode,
  RoutineRotationUnit,
  RoutineTask,
  RoutineTurnRow,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";
import { ExpensePlanEndedReason } from "@domain/entities/routine/RoutineExpensePlanEntities";
import { RoutineStockUnit } from "@domain/entities/routine/RoutineStockEntities";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { openDateFrom } from "@domain/services/routine/routineFloatingSchedule";
import {
  routineRotationAnchor,
  routineRotationNextTurns,
} from "@domain/services/routine/routineRotation";
import {
  mondayOf,
  nextDueDates,
  ScheduledTask,
} from "@domain/services/routine/routineSchedule";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import pluralKey from "@presentation/i18n/pluralKey";
import { TranslationKeys } from "@presentation/i18n/types";
import { toTreeNodes } from "@presentation/utils/categoryTreeNodes";
import NewTransactionUIModel from "@screens/Financial/Transactions/modals/NewTransactionModal/models/NewTransactionUIModel";
import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import {
  clearTaskFormDraft,
  setTaskFormDraft,
  takeTaskFormDraft,
} from "@screens/Routine/hooks/taskFormDraft";
import useRoutineBalance from "@screens/Routine/hooks/useRoutineBalance";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";
import useRoutineRooms from "@screens/Routine/hooks/useRoutineRooms";
import useTaskTurns from "@screens/Routine/hooks/useTaskTurns";
import { localToday, toPickerDate } from "@screens/Routine/models/dates";
import { formatFullDay } from "@screens/Routine/models/fullDay";
import {
  routineErrorCode,
  routineErrorKey,
} from "@screens/Routine/models/routineErrors";
import {
  formatWeekdayDay,
  routineDetailLine,
  routineSummaryLine,
  SummaryContext,
  Translate,
} from "@screens/Routine/models/routineSummary";

import { defaultExpensePlanForm } from "../models/expensePlanForm";
import {
  canAddLink,
  daysUntil,
  earliestForecast,
  linkError,
  linkHint,
  resolveLink,
  StockPickItem,
} from "../models/stockTaskForm";
import {
  canCountFromLastDone,
  effectiveMaintenance,
  fromTask,
  goalAmountError,
  isFromLastDone,
  planShown,
  TaskFormInput,
  TaskFormState,
  toRotationUnit,
  toTaskFrequency,
  toTaskInput,
  toTaskTime,
} from "../models/taskFormMapping";
import { effectiveRoomId, roomChoices } from "../models/taskFormRoomModel";
import { toTaskLoad } from "../models/taskLoad";
import useForm from "./useForm";

export type TaskFormVM = ReturnType<typeof useTaskFormViewModel>;

export default useTaskFormViewModel;

interface RotationViewInput {
  anchorDate: string;
  context: SummaryContext;
  members: ReturnType<typeof useRoutineMembers>["members"];
  scheduled: ScheduledTask;
  state: TaskFormState;
  t: Translate;
  today: string;
}

// Spec 175 FR 16: what the rotation block shows. The ordered members, the people that can still be added, the
// "Starts with" options and the next 6 turns, recomputed on every change by the mirror of the API rule.
function rotationView(input: RotationViewInput) {
  const { anchorDate, context, members, scheduled, state, t, today } = input;
  const byId = new Map(members.map((member) => [member.userId, member]));

  function nameOf(id: string) {
    const member = byId.get(id);

    return member?.isSelf ? t("routines.task.you") : (member?.name ?? "");
  }
  const listed = state.rotationMemberIds.filter((id) => byId.has(id));
  const startIndex = state.rotationMemberIds.indexOf(state.rotationStartId);
  const unit: RoutineRotationUnit = toRotationUnit(state);
  const turns =
    startIndex >= 0 && state.rotationMemberIds.length > 0
      ? routineRotationNextTurns(
          scheduled,
          {
            anchorDate,
            anchorPosition: startIndex,
            memberIds: state.rotationMemberIds,
            unit,
          },
          today,
          ROTATION_NEXT_COUNT,
        )
      : [];

  return {
    rotationAnchorDate: anchorDate,
    rotationCandidates: members
      .filter((member) => !state.rotationMemberIds.includes(member.userId))
      .map((member) => ({
        name: nameOf(member.userId),
        userId: member.userId,
      })),
    rotationMembers: listed.map((id) => ({
      isStart: id === state.rotationStartId,
      name: nameOf(id),
      photoUrl: byId.get(id)?.photoUrl,
      userId: id,
    })),
    rotationNext: turns.map((turn) => ({
      date: turn.date,
      dateLabel: formatWeekdayDay(turn.date, context),
      isToday: turn.date === today,
      name: nameOf(turn.userId),
      photoUrl: byId.get(turn.userId)?.photoUrl,
      userId: turn.userId,
    })),
    rotationStartOptions: listed.map((id) => ({
      label: t("routines.tasks.form.rotation.startsWithValue", {
        date: formatWeekdayDay(anchorDate, context),
        name: nameOf(id),
      }),
      value: id,
    })),
    unitOptions: (scheduled.frequency.kind === "TIMES_PER_WEEK"
      ? ["WEEK"]
      : ["OCCURRENCE", "WEEK", "MONTH"]) as RoutineRotationUnit[],
  };
}

// Spec 173 FR 27: create or edit a task (two columns on web and tablet, one on the phone). The edit adds Archive task
// and Delete task.
function useTaskFormViewModel() {
  const params = useLocalSearchParams<{
    id?: string;
    maintenance?: string;
    routineId?: string;
  }>();
  const { closeModal, openModal } = useModalNavigation();
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const languageTag = getLocale().languageTag;
  const today = localToday();
  const editingId = params.id;
  const isEditing = !!editingId;
  const detail = useRoutineQuery(params.routineId).data;
  const routine = detail?.item;
  const isFamily = routine?.owner.type === OwnerType.FAMILY;
  const { members } = useRoutineMembers(routine?.owner.type, routine?.owner.id);
  const form = useForm(today);
  // Spec 185 decision 2: what the user typed before opening the Rooms modal, restored once when the form is mounted again.
  const restored = useRef(false);
  const rooms = useRoutineRooms({
    ownerId: routine?.owner.id,
    ownerType: routine?.owner.type,
  });
  // Spec 176 plan decision 10: the cached split of the current week (the same key as the Split screen).
  const balance = useRoutineBalance(
    isFamily ? routine?.owner.id : undefined,
    mondayOf(today),
  ).data;
  // Spec 186 decision 12: the owner's lean stock list feeds the picker and the unit of a paused link (one more read).
  const stockList = useQuery<StockDTO[]>({
    cacheKey: [
      useCases.getStockItemsUseCase.uniqueName,
      "routine-links",
      routine?.owner.id ?? "none",
    ],
    enabled: !!routine,
    fetch: async () =>
      useCases.getStockItemsUseCase.execute({
        ownerIds: [routine?.owner.id as string],
      }),
  });
  // Spec 188: the owner's accounts, cards and categories feed the "Recurring expense" card (read only while it is switched on).
  const planOwnerId = routine?.owner.id;
  const planEnabled = !!planOwnerId && form.state.plan.on;
  const planAccounts = useQuery<AccountDTO[]>({
    cacheKey: financeKeys.accounts.raw("routine-plan", planOwnerId ?? "none"),
    enabled: planEnabled,
    fetch: async () =>
      useCases.getFinancialAccountsUseCase.execute([planOwnerId as string]),
  });
  const planCards = useQuery<CreditCardDTO[]>({
    cacheKey: financeKeys.creditCards.raw(
      "routine-plan",
      planOwnerId ?? "none",
    ),
    enabled: planEnabled,
    fetch: async () =>
      useCases.getFinancialCreditCardsUseCase.execute([planOwnerId as string]),
  });
  const planCategories = useQuery<CategoryDTO[]>({
    cacheKey: financeKeys.categories.raw("routine-plan", planOwnerId ?? "none"),
    enabled: planEnabled,
    fetch: async () =>
      useCases.getFinancialCategoriesUseCase.execute([planOwnerId as string]),
  });
  const [loaded, setLoaded] = useState(false);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const existing: RoutineTask | undefined = detail?.tasks.find(
    (task) => task.id === editingId,
  );

  const save = useMutation({
    cacheKey: [
      isEditing
        ? useCases.updateRoutineTaskUseCase.uniqueName
        : useCases.createRoutineTaskUseCase.uniqueName,
    ],
    fetch: async (input: TaskFormInput) =>
      isEditing
        ? useCases.updateRoutineTaskUseCase.execute({
            ...input,
            id: editingId,
          })
        : useCases.createRoutineTaskUseCase.execute({
            ...input,
            rotation: input.rotation ?? undefined,
            routineId: params.routineId as string,
          }),
  });
  const archive = useMutation({
    cacheKey: [useCases.archiveRoutineTaskUseCase.uniqueName],
    fetch: async (taskId: string) =>
      useCases.archiveRoutineTaskUseCase.execute(taskId),
  });
  const remove = useMutation({
    cacheKey: [useCases.deleteRoutineTaskUseCase.uniqueName],
    fetch: async (taskId: string) =>
      useCases.deleteRoutineTaskUseCase.execute(taskId),
  });

  // Spec 185 decision 2: a draft left by "Manage rooms" wins over the stored task, once; "New maintenance" opens a create with
  // the maintenance choice stored as on.
  useEffect(() => {
    const draft = params.routineId
      ? takeTaskFormDraft({
          routineId: params.routineId,
          taskId: editingId ?? null,
        })
      : null;
    const values = draft ? restoreForm(draft.values) : null;

    if (values) {
      restored.current = true;
      setLoaded(true);
      form.load(values);
    } else if (params.maintenance === "ON" && !isEditing) {
      form.onMaintenanceChange(true);
    }
  }, []);

  // Editing: the form starts from the stored task, once.
  useEffect(() => {
    if (!existing || loaded || restored.current) {
      return;
    }

    setLoaded(true);
    form.load(fromTask(existing, today));
  }, [existing, loaded]);

  useEffect(() => {
    if (
      save.status === "success" ||
      archive.status === "success" ||
      remove.status === "success"
    ) {
      void invalidateRoutines({ finance: true, stock: true });
      clearTaskFormDraft();
      closeModal();
    }
  }, [save.status, archive.status, remove.status]);

  const error = save.error ?? archive.error ?? remove.error;
  const nameTaken =
    !!save.error && routineErrorCode(save.error) === "TASK_NAME_TAKEN";
  // Spec 186: the API refused a quantity: the text sits under the rows of the block, not at the bottom of the form.
  const stockServerError =
    !!save.error && routineErrorCode(save.error) === "STOCK_QUANTITY_INVALID";
  // Spec 188: a refused plan is said under the card and keeps the form.
  const planRefused = !!save.error && isExpenseError(save.error);
  const formError: TranslationKeys | undefined =
    error && !nameTaken && !stockServerError && !planRefused
      ? routineErrorKey(error)
      : undefined;
  const floating = isFromLastDone(form.state);
  const scheduled = {
    endDate:
      form.state.frequency === "once" || form.state.endDate === ""
        ? null
        : form.state.endDate,
    frequency: toTaskFrequency(form.state),
    startDate: form.state.startDate,
  };
  const roomId = effectiveRoomId(form.state.roomId, rooms.data?.items);
  const preview = nextDatesPreview({
    existingStart: existing?.startDate,
    languageTag,
    scheduled,
    state: form.state,
    t,
    today,
  });
  const context = { languageTag, t };
  const wasRotation = existing?.assignmentMode === "ROTATION";
  const rotation = rotationView({
    anchorDate: routineRotationAnchor(scheduled, today),
    context,
    members,
    scheduled,
    state: form.state,
    t,
    today,
  });
  // Spec 177 FR 23: a saved task marks the dates that were swapped or changed; the form state is never touched.
  const savedTurns = useTaskTurns(
    isEditing && wasRotation ? editingId : undefined,
  );
  const marks = new Map(
    (savedTurns.data?.items ?? []).map((item) => [
      item.dueDate,
      savedMark(item, t),
    ]),
  );
  rotation.rotationNext = rotation.rotationNext.map((turn) => ({
    ...turn,
    mark: marks.get(turn.date),
  }));
  const isRotation = isFamily && form.state.assignMode === "ROTATION";
  const taskLoad = toTaskLoad({
    assigneeIds: form.state.assigneeIds,
    assignMode: isRotation ? "ROTATION" : "ASSIGNEES",
    balance,
    endDate: scheduled.endDate,
    existingTaskId: editingId,
    frequency: scheduled.frequency,
    startDate: form.state.startDate,
    today,
    weight: form.state.weight,
  });
  const loadAssignee = members.find(
    (member) => member.userId === taskLoad.mine?.assigneeId,
  );
  const loadOwnerNames = form.state.assigneeIds.map(
    (id) =>
      members.find((member) => member.userId === id)?.name ??
      t("routines.balance.member"),
  );
  const onceDisabled = form.state.frequency === "once";
  const stock = stockView({
    items: pickItems(stockList.data),
    languageTag,
    loaded: stockList.data !== undefined,
    refused: stockServerError,
    showErrors: form.triedSave,
    state: form.state,
    t,
    today,
  });

  const expensePlan = expensePlanView({
    accounts: planAccounts.data,
    cards: planCards.data,
    categories: planCategories.data,
    first: preview.first,
    floating,
    frequency: scheduled.frequency,
    languageTag,
    localeTag: languageTag,
    ownerId: planOwnerId ?? "",
    refusal: planRefused ? routineErrorKey(save.error) : undefined,
    shown: !!routine && planShown(form.state),
    state: form.state,
    t,
    triedSave: form.triedSave,
  });

  function onAssignModeChange(mode: RoutineAssignmentMode) {
    form.onAssignModeChange(mode, prefillRotation());
  }

  // FR 16: the current assignees (or everyone when none) in name order.
  function prefillRotation(): string[] {
    const known = new Set(members.map((member) => member.userId));
    const assigned = form.state.assigneeIds.filter((id) => known.has(id));
    const ids = assigned.length > 0 ? assigned : [...known];

    function nameOf(id: string) {
      return members.find((member) => member.userId === id)?.name ?? "";
    }

    return ids.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  }

  function onSave() {
    form.setTriedSave(true);

    if (!form.isValid || stock.invalid) {
      return;
    }

    save.mutate(
      toTaskInput(
        { ...form.state, roomId, stockItems: stock.links },
        isFamily,
        wasRotation,
        {
          editing: isEditing,
          wasFloating: existing?.scheduleMode === "FROM_LAST_DONE",
        },
      ),
    );
  }

  // Spec 185 decision 2: the Rooms modal opens over the form; what was typed waits in memory in case the router remounts it.
  function onManageRooms() {
    if (!routine) {
      return;
    }

    setTaskFormDraft({
      routineId: params.routineId ?? routine.id,
      taskId: editingId ?? null,
      values: { ...form.state },
    });
    openModal("routines_rooms", {
      ownerId: routine.owner.id,
      ownerType: routine.owner.type,
    });
  }

  return {
    ...form,
    canCountFromLastDone:
      canCountFromLastDone(form.state) && !form.state.goalOn,
    // Spec 190 FR 23: the comments of the task, for the delete confirmation.
    commentCount: existing?.commentCount ?? 0,
    confirmDelete,
    detailLine: floating
      ? preview.hint
      : routineDetailLine(scheduled, today, context),
    expensePlan,
    floating,
    formError,
    // Spec 191: the quantity goal block. A family routine has the switch off; an edit says the change applies from today and
    // that past days keep the old unit when the unit changed.
    goal: {
      amountError: goalAmountError(form.state, "goalAmount"),
      changeHint: isEditing && form.state.goalHad,
      frequencyHint: form.state.goalOn,
      labelError:
        form.triedSave &&
        form.state.goalOn &&
        form.state.goalUnit === "CUSTOM" &&
        form.state.goalUnitLabel.trim() === "",
      personalOnly: isFamily,
      stepError: goalAmountError(form.state, "goalStep"),
      unitChanged:
        isEditing &&
        existing?.goal !== undefined &&
        existing.goal.unit !== form.state.goalUnit,
    },
    isEditing,
    isFamily,
    isLoading: isEditing && !existing && !loaded,
    isRotation,
    isSaving: save.isFetching,
    lastDoneError: form.errors.lastDone && form.triedSave,
    linkedExpenseCount: existing?.linkedExpenseCount ?? 0,
    maintenanceChosen: form.state.maintenance !== null,
    maintenanceValue: effectiveMaintenance(form.state),
    markCount: existing?.markCount ?? 0,
    members,
    nameTaken,
    nextDates: preview,
    onArchive: () => {
      if (editingId) {
        archive.mutate(editingId);
      }
    },
    onAssignModeChange,
    onClose: () => {
      clearTaskFormDraft();
      closeModal();
    },
    onDeleteCancel: () => setConfirmDelete(false),
    onDeleteConfirm: () => {
      if (editingId) {
        remove.mutate(editingId);
      }
    },
    onDeleteRequest: () => setConfirmDelete(true),
    onManageRooms,
    onRangeToggle: () => setRangeOpen((value) => !value),
    onSave,
    rangeOpen,
    roomChoices: roomChoices(
      rooms.data?.items ?? [],
      t("routines.task.room.none"),
    ),
    roomId,
    ...rotation,
    rotationDisabledReason: onceDisabled ? ("ONCE" as const) : null,
    rotationError:
      isRotation &&
      form.errors.rotation &&
      (form.triedSave || form.rotationRemoved),
    routine,
    showWeight: isFamily,
    stock,
    summaryLine: routineSummaryLine(
      {
        frequency: summaryFrequency(scheduled.frequency, form.state),
        startDate: form.state.startDate,
        time: toTaskTime(form.state),
      },
      context,
    ),
    taskLoad: {
      ...taskLoad,
      mineIsSelf: loadAssignee?.isSelf ?? false,
      mineName: loadAssignee?.name ?? "",
      ownerNames: loadOwnerNames,
    },
    today,
    weight: form.state.weight,
  };
}

const ROTATION_NEXT_COUNT = 6;
const DAYS_PER_WEEK = 7;

// Spec 185 FR 15: "NEXT DATES". A calendar task shows its next three due dates; one that counts from the last time done
// shows its open date ("Overdue since ..." when it is behind) and what happens after it is done, always computed here.
function nextDatesPreview(input: {
  existingStart?: string;
  languageTag: string;
  scheduled: ScheduledTask;
  state: TaskFormState;
  t: Translate;
  today: string;
}): { first: null | string; hint: string; value: string } {
  const { languageTag, scheduled, state, t, today } = input;

  if (!isFromLastDone(state)) {
    const dates = nextDueDates(scheduled, today, NEXT_DATES_COUNT);

    return {
      first: dates[0] ?? null,
      hint: t("routines.task.preview.fixedHint"),
      value:
        dates.length > 0
          ? dates.map((day) => formatFullDay(day, languageTag)).join(" · ")
          : t("routines.task.nextNone"),
    };
  }

  const anchor = state.lastDoneBefore === "" ? null : state.lastDoneBefore;
  const open = openDateFrom({
    anchor,
    endDate: scheduled.endDate,
    frequency: scheduled.frequency,
    startDate: anchor ?? input.existingStart ?? today,
  });
  const { frequency } = scheduled;
  const unit =
    frequency.kind === "INTERVAL"
      ? t(pluralKey(UNIT_KEYS[frequency.unit], frequency.interval))
      : "";
  const hint = t("routines.task.preview.afterDone", {
    count: frequency.kind === "INTERVAL" ? frequency.interval : 0,
    unit,
  });

  if (open === null) {
    return { first: null, hint, value: t("routines.task.nextNone") };
  }

  return {
    first: open,
    hint,
    value:
      open < today
        ? t("routines.task.preview.overdueSince", {
            date: formatFullDay(open, languageTag),
          })
        : formatFullDay(open, languageTag),
  };
}

// Spec 185 FR 15: a task from the saved draft: only a value that has the shape of the form is accepted.
function restoreForm(values: Record<string, unknown>): null | TaskFormState {
  return typeof values.name === "string" &&
    Array.isArray(values.weekdays) &&
    typeof values.scheduleMode === "string"
    ? ({
        ...(values as unknown as TaskFormState),
        // Spec 188: a draft saved before the card existed has no plan.
        plan:
          (values.plan as TaskFormState["plan"] | undefined) ??
          defaultExpensePlanForm(),
      } as TaskFormState)
    : null;
}

// A task that counts from the last time done has no fixed weekdays: "every 2 weeks" reads as "every 14 days".
function summaryFrequency(
  frequency: TaskFrequency,
  state: TaskFormState,
): TaskFrequency {
  return isFromLastDone(state) && state.frequency === "weekdays"
    ? { interval: state.weeks * DAYS_PER_WEEK, kind: "INTERVAL", unit: "DAY" }
    : frequency;
}

const ENDED_KEYS: Record<ExpensePlanEndedReason, TranslationKeys> = {
  OWNER_MOVED: "routines.expensePlan.ended.OWNER_MOVED",
  PLAN_REMOVED: "routines.expensePlan.ended.PLAN_REMOVED",
  ROUTINE_ARCHIVED: "routines.expensePlan.ended.ROUTINE_ARCHIVED",
  SOURCE_ARCHIVED: "routines.expensePlan.ended.SOURCE_ARCHIVED",
  TASK_ARCHIVED: "routines.expensePlan.ended.TASK_ARCHIVED",
};

interface ExpensePlanViewInput {
  accounts?: AccountDTO[];
  cards?: CreditCardDTO[];
  categories?: CategoryDTO[];
  first: null | string;
  floating: boolean;
  frequency: TaskFrequency;
  languageTag: string;
  localeTag: string;
  ownerId: string;
  refusal?: TranslationKeys;
  shown: boolean;
  state: TaskFormState;
  t: Translate;
  triedSave: boolean;
}

// Spec 188 FR 1: what the "Recurring expense" card shows: the options of the owner's accounts and cards, the expense categories,
// the currency of the chosen source and the preview line "Next: Sep 12 . R$ 350,00 . then every 6 months".
function expensePlanView(input: ExpensePlanViewInput) {
  const { state, t } = input;
  const form = state.plan;
  const model =
    form.on && input.accounts && input.categories
      ? new NewTransactionUIModel({
          accounts: input.accounts,
          cards: input.cards ?? [],
          categories: input.categories,
          owners: [],
        })
      : undefined;
  const sourceOptions = model
    ? [
        ...model
          .accountOptions(
            input.ownerId,
            form.sourceKind === "ACCOUNT" ? form.sourceId : undefined,
          )
          .map((option) => ({
            description: option.descriptionKey
              ? t(option.descriptionKey)
              : undefined,
            label: option.label,
            value: `ACCOUNT:${option.value}`,
          })),
        ...model
          .cardOptions(
            input.ownerId,
            form.sourceKind === "CARD" ? form.sourceId : undefined,
          )
          .map((option) => ({
            description: option.descriptionKey
              ? t(option.descriptionKey)
              : undefined,
            label: option.label,
            value: `CARD:${option.value}`,
          })),
      ]
    : [];
  const source =
    form.sourceKind === "CARD"
      ? input.cards?.find((card) => card.id === form.sourceId)
      : input.accounts?.find((account) => account.id === form.sourceId);
  const currency: CurrencyCode = source?.currency ?? DEFAULT_CURRENCY;
  const { frequency } = input;
  const rhythm =
    frequency.kind === "INTERVAL"
      ? rhythmText(frequency.interval, UNIT_KEYS[frequency.unit], t)
      : "";
  const preview =
    form.on && form.valueCents > 0 && input.first && rhythm
      ? [
          t("routines.expensePlan.preview", {
            date: formatFullDay(input.first, input.languageTag),
            rhythm,
            value: formatAmount(form.valueCents, input.localeTag, currency),
          }),
          ...(input.floating ? [t("routines.expensePlan.fromLastDone")] : []),
        ].join(" · ")
      : "";
  const ended = form.ended;

  return {
    categoryNodes: model
      ? toTreeNodes(
          model.categoriesFor(input.ownerId, "EXPENSE", form.categoryId),
        )
      : [],
    currency,
    endedLastValue: ended
      ? `${t("routines.expensePlan.value")}: ${formatAmount(
          ended.value,
          input.localeTag,
          source?.currency ?? DEFAULT_CURRENCY,
        )}`
      : undefined,
    endedReasonKey: ended?.endedReason
      ? ENDED_KEYS[ended.endedReason]
      : undefined,
    errorKey: input.refusal,
    form,
    invalid: input.triedSave && form.on,
    preview,
    shown: input.shown,
    sourceOptions,
  };
}

// Spec 188: the refusals of the plan (`EXPENSE_*`) belong to the card, not to the bottom of the form.
function isExpenseError(error: unknown): boolean {
  return (routineErrorCode(error) ?? "").startsWith("EXPENSE_");
}

// "6 months", "1 month".
function rhythmText(
  interval: number,
  unitKey: (typeof UNIT_KEYS)[keyof typeof UNIT_KEYS],
  t: Translate,
) {
  const unit = t(pluralKey(unitKey, interval));

  return interval === 1 ? unit : `${interval} ${unit}`;
}

const NEXT_DATES_COUNT = 3;
const UNIT_KEYS = {
  DAY: "routines.task.preview.unit.day",
  MONTH: "routines.task.preview.unit.month",
  WEEK: "routines.task.preview.unit.week",
  YEAR: "routines.task.preview.unit.year",
} as const;

interface StockViewInput {
  items: StockPickItem[];
  languageTag: string;
  loaded: boolean;
  refused: boolean;
  showErrors: boolean;
  state: TaskFormState;
  t: Translate;
  today: string;
}

// Spec 186 decision 13: the lean list as the picker needs it (the stock unit enum as the routine unit names).
function pickItems(list: StockDTO[] | undefined): StockPickItem[] {
  return (list ?? []).map((item) => ({
    description: item.description,
    id: item.id,
    quantity: item.quantity,
    unit: routineUnit(item.unit),
  }));
}

function routineUnit(unit: StockUnits): RoutineStockUnit {
  if (unit === StockUnits.KILOGRAM) {
    return "kilogram";
  }

  return unit === StockUnits.LITER ? "liter" : "unit";
}

// Spec 177 FR 23: "swapped", "changed" or "Request sent" on a date of a saved task.
function savedMark(
  item: RoutineTurnRow,
  t: (key: TranslationKeys) => string,
): string | undefined {
  if (item.override) {
    return t(
      item.override.source === "DIRECT"
        ? "routines.swap.mark.changed"
        : "routines.swap.mark.swapped",
    );
  }

  return item.request?.status === "OPEN"
    ? t("routines.swap.row.sent")
    : undefined;
}

// Spec 186 FR 3-6, 22: the rows of the "Consumes from stock" block, the picker list, the forecast line and whether a typed
// quantity is wrong. The links are resolved against the lean list first (a paused link takes the unit the item has now).
function stockView(input: StockViewInput) {
  const { items, languageTag, loaded, refused, showErrors, state, t, today } =
    input;
  const byId = new Map(items.map((item) => [item.id, item]));
  const links = state.stockItems.map((link) =>
    resolveLink(link, byId.get(link.itemId)),
  );
  const invalid = links.some((link) => linkError(link) !== undefined);
  const first = earliestForecast(links);

  return {
    canAdd: loaded && canAddLink(links) && items.length > links.length,
    errorText:
      (showErrors && invalid) || refused
        ? t("routines.errors.STOCK_QUANTITY_INVALID")
        : undefined,
    forecastLine: first
      ? t("routines.stock.forecast.runsOut", {
          date: new Intl.DateTimeFormat(languageTag, {
            day: "numeric",
            month: "short",
          }).format(toPickerDate(first.date)),
          days: Math.max(daysUntil(first.date, today), 0),
          item: first.description,
        })
      : "",
    invalid,
    isEmpty: loaded && items.length === 0 && links.length === 0,
    links,
    mode: state.stockMode,
    pickable: items.filter(
      (item) => !links.some((link) => link.itemId === item.id),
    ),
    rows: links.map((link) => ({
      description: link.description,
      hint: linkHint(link, languageTag),
      itemId: link.itemId,
      quantityText: link.quantityText,
      unitLabel: link.displayUnit,
    })),
  };
}
