import { useState } from "react";

import { RoutineDayPeriod } from "@domain/entities/routine/RoutineEntities";
import { FrequencyChoice } from "@screens/Routine/components/FrequencyKindButtons";

import {
  defaultTaskForm,
  EveryUnit,
  formatTimeInput,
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

  function patch(values: Partial<TaskFormState>) {
    setState((current) => ({ ...current, ...values }));
  }

  return {
    errors: taskFormErrors(state),
    isValid: isTaskFormValid(state),
    load: (values: TaskFormState) => setState(values),
    onAssigneesChange: (assigneeIds: string[]) => patch({ assigneeIds }),
    onEndChange: (endDate: string) => patch({ endDate }),
    onEveryIntervalChange: (everyInterval: number) => patch({ everyInterval }),
    onEveryUnitChange: (everyUnit: EveryUnit) => patch({ everyUnit }),
    onFrequencyChange: (frequency: FrequencyChoice) => patch({ frequency }),
    onNameChange: (name: string) => patch({ name }),
    onNotesChange: (notes: string) => patch({ notes }),
    onPeriodChange: (period: RoutineDayPeriod) => patch({ period }),
    onStartChange: (startDate: string) => patch({ startDate }),
    onTimeChoiceChange: (timeChoice: TimeChoice) => patch({ timeChoice }),
    onTimesChange: (times: number) => patch({ times }),
    onTimeTextChange: (text: string) =>
      patch({ timeText: formatTimeInput(text) }),
    onWeekdaysChange: (weekdays: number[]) => patch({ weekdays }),
    onWeeksChange: (weeks: number) => patch({ weeks }),
    setTriedSave,
    state,
    triedSave,
  };
}

export default useForm;
