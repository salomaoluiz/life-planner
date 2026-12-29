import {
  ROUTINE_DESCRIPTION_MAX,
  ROUTINE_NAME_MAX,
} from "@domain/entities/routine/RoutineEntities";

export interface RoutineFormErrors {
  description: boolean;
  name: boolean;
}

export interface RoutineFormState {
  coverColor: string;
  description: string;
  icon: string;
  name: string;
}

export function isRoutineFormValid(form: RoutineFormState): boolean {
  const errors = routineFormErrors(form);

  return !errors.name && !errors.description;
}

// Spec 173 FR 1: name 1-60 characters and description up to 500, both trimmed.
export function routineFormErrors(form: RoutineFormState): RoutineFormErrors {
  const name = form.name.trim();

  return {
    description: form.description.trim().length > ROUTINE_DESCRIPTION_MAX,
    name: name.length === 0 || name.length > ROUTINE_NAME_MAX,
  };
}
