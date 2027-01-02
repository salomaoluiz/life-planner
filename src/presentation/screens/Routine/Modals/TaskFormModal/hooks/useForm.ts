import { useState } from "react";

import {
  RoutineAssignmentMode,
  RoutineDayPeriod,
  RoutineRotationUnit,
} from "@domain/entities/routine/RoutineEntities";
import { RoutineGoalUnit } from "@domain/entities/routine/RoutineGoalEntities";
import { RoutineStockMode } from "@domain/entities/routine/RoutineStockEntities";
import { FrequencyChoice } from "@screens/Routine/components/FrequencyKindButtons";

import { ExpensePlanForm } from "../models/expensePlanForm";
import {
  canAddLink,
  linkFromItem,
  StockPickItem,
} from "../models/stockTaskForm";
import {
  canCountFromLastDone,
  defaultTaskForm,
  EveryUnit,
  formatTimeInput,
  goalAllowsFrequency,
  isTaskFormValid,
  taskFormErrors,
  TaskFormState,
  TimeChoice,
} from "../models/taskFormMapping";

// Spec 173 FR 27: the fields of the task form, with the limits of the API as the validation.
function useForm(today: string) {
  const [state, setState] = useState<TaskFormState>(() =>
    defaultTaskForm(today),
  );
  const [triedSave, setTriedSave] = useState(false);
  // Spec 175 FR 16: the "needs 2 people" message shows at once after the user removed someone.
  const [rotationRemoved, setRotationRemoved] = useState(false);

  function patch(values: Partial<TaskFormState>) {
    setState((current) => ({ ...current, ...values }));
  }

  // The frequency rules of the rotation (FR 2-3): a one-time task has none, a weekly goal rotates each week.
  function onFrequencyChange(frequency: FrequencyChoice) {
    setState((current) => ({
      ...current,
      assignMode: frequency === "once" ? "ASSIGNEES" : current.assignMode,
      frequency,
      rotationUnit:
        frequency === "timesPerWeek" ? "WEEK" : current.rotationUnit,
      // Spec 185 FR 10: a one-time task and a weekly goal cannot count from the last time done.
      scheduleMode: canCountFromLastDone({ ...current, frequency })
        ? current.scheduleMode
        : "CALENDAR",
    }));
  }

  // Spec 191 FR 1: turning the goal on moves a task that cannot carry it to "Every day" on the calendar (the kinds are off).
  function onGoalToggle(goalOn: boolean) {
    setState((current) =>
      goalOn
        ? {
            ...current,
            assignMode: "ASSIGNEES",
            frequency: goalAllowsFrequency(current.frequency)
              ? current.frequency
              : "daily",
            goalOn,
            scheduleMode: "CALENDAR",
          }
        : { ...current, goalOn },
    );
  }

  // A new unit can refuse the typed decimals: the fields keep the text and say so inline.
  function onGoalUnitChange(goalUnit: RoutineGoalUnit) {
    patch({ goalUnit });
  }

  function onRotationAdd(userId: string) {
    setState((current) =>
      current.rotationMemberIds.includes(userId)
        ? current
        : {
            ...current,
            rotationMemberIds: [...current.rotationMemberIds, userId],
            rotationStartId: current.rotationStartId || userId,
          },
    );
  }

  function onRotationRemove(userId: string) {
    setRotationRemoved(true);
    setState((current) => {
      const rotationMemberIds = current.rotationMemberIds.filter(
        (id) => id !== userId,
      );

      return {
        ...current,
        rotationMemberIds,
        rotationStartId: rotationMemberIds.includes(current.rotationStartId)
          ? current.rotationStartId
          : (rotationMemberIds[0] ?? ""),
      };
    });
  }

  return {
    errors: taskFormErrors(state, today),
    isValid: isTaskFormValid(state, today),
    load: (values: TaskFormState) => setState(values),
    // Spec 175 FR 16: People -> Rotation takes the order the caller prepared (the assignees, else everyone, by name);
    // Rotation -> People keeps the assignees as they were.
    onAssigneesChange: (assigneeIds: string[]) => patch({ assigneeIds }),
    onAssignModeChange: (
      assignMode: RoutineAssignmentMode,
      rotationMemberIds: string[],
    ) => {
      setRotationRemoved(false);
      patch(
        assignMode === "ROTATION" && state.assignMode !== "ROTATION"
          ? {
              assignMode,
              rotationMemberIds,
              rotationStartId: rotationMemberIds[0] ?? "",
            }
          : { assignMode },
      );
    },
    onEndChange: (endDate: string) => patch({ endDate }),
    onEveryIntervalChange: (everyInterval: number) => patch({ everyInterval }),
    onEveryUnitChange: (everyUnit: EveryUnit) => patch({ everyUnit }),
    onFrequencyChange,
    onGoalAmountChange: (goalAmount: string) => patch({ goalAmount }),
    onGoalStepChange: (goalStep: string) => patch({ goalStep }),
    onGoalToggle,
    onGoalUnitChange,
    onGoalUnitLabelChange: (goalUnitLabel: string) => patch({ goalUnitLabel }),
    onLastDoneChange: (lastDoneBefore: string) => patch({ lastDoneBefore }),
    // Spec 185 FR 18: touching the switch stores the choice; "Back to automatic" stores `null`.
    onMaintenanceAutomatic: () =>
      patch({ maintenance: null, maintenanceTouched: true }),
    onMaintenanceChange: (maintenance: boolean) =>
      patch({ maintenance, maintenanceTouched: true }),
    onNameChange: (name: string) => patch({ name }),
    onNotesChange: (notes: string) => patch({ notes }),
    onPeriodChange: (period: RoutineDayPeriod) => patch({ period }),
    // Spec 188: touching the card (switch, value, category, source, description) marks it as changed, so an edit sends the plan.
    onPlanChange: (values: Partial<ExpensePlanForm>) =>
      setState((current) => ({
        ...current,
        plan: { ...current.plan, ...values, touched: true },
      })),
    // Spec 188: "Set a new plan" of an ended plan starts a card with the stored values and the switch on.
    onPlanNew: () =>
      setState((current) => ({
        ...current,
        plan: { ...current.plan, ended: null, on: true, touched: true },
      })),
    onRoomChange: (roomId: null | string) => patch({ roomId }),
    onRotationAdd,
    onRotationOrderChange: (rotationMemberIds: string[]) =>
      patch({ rotationMemberIds }),
    onRotationRemove,
    onRotationStartChange: (rotationStartId: string) =>
      patch({ rotationStartId }),
    onRotationUnitChange: (rotationUnit: RoutineRotationUnit) =>
      patch({ rotationUnit }),
    onScheduleModeChange: (on: boolean) =>
      patch({ scheduleMode: on ? "FROM_LAST_DONE" : "CALENDAR" }),
    onStartChange: (startDate: string) => patch({ startDate }),
    // Spec 186 FR 3-6: add (up to 5, never twice), remove and retype a link; the mode.
    onStockAdd: (item: StockPickItem) =>
      setState((current) =>
        canAddLink(current.stockItems) &&
        !current.stockItems.some((link) => link.itemId === item.id)
          ? {
              ...current,
              stockItems: [...current.stockItems, linkFromItem(item)],
              stockTouched: true,
            }
          : current,
      ),
    onStockModeChange: (stockMode: RoutineStockMode) => patch({ stockMode }),
    onStockQuantityChange: (itemId: string, quantityText: string) =>
      setState((current) => ({
        ...current,
        stockItems: current.stockItems.map((link) =>
          link.itemId === itemId ? { ...link, quantityText } : link,
        ),
        stockTouched: true,
      })),
    onStockRemove: (itemId: string) =>
      setState((current) => ({
        ...current,
        stockItems: current.stockItems.filter((link) => link.itemId !== itemId),
        stockTouched: true,
      })),
    onTimeChoiceChange: (timeChoice: TimeChoice) => patch({ timeChoice }),
    onTimesChange: (times: number) => patch({ times }),
    onTimeTextChange: (text: string) =>
      patch({ timeText: formatTimeInput(text) }),
    onWeekdaysChange: (weekdays: number[]) => patch({ weekdays }),
    onWeeksChange: (weeks: number) => patch({ weeks }),
    onWeightChange: (weight: number) => patch({ weight }),
    rotationRemoved,
    setTriedSave,
    state,
    triedSave,
  };
}

export default useForm;
