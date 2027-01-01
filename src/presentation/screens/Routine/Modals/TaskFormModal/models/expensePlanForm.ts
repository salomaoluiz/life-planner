import {
  RoutineTask,
  TaskFrequency,
} from "@domain/entities/routine/RoutineEntities";
import {
  ExpensePlanInput,
  RoutineExpensePlan,
} from "@domain/entities/routine/RoutineExpensePlanEntities";

// Spec 188 FR 1 (artboards "Web · Tarefa: despesa recorrente", "Mobile · Tarefa: despesa recorrente"): the "Recurring expense"
// card of the task form. The value is in minor units; the source is an account or a card (exactly one).
export interface ExpensePlanForm {
  categoryId: string;
  // "" = the description follows the task name.
  description: string;
  // The ENDED plan of the task (read only history): shown with its reason and "Set a new plan".
  ended: null | RoutineExpensePlan;
  // The stored plan is active: switching it off sends `null`.
  hadActive: boolean;
  notes: null | string;
  on: boolean;
  sourceId: string;
  sourceKind: "ACCOUNT" | "CARD";
  tagIds: string[];
  // The card changed in this form; an untouched one sends nothing, so the plan stays as it is.
  touched: boolean;
  valueCents: number;
}

export function defaultExpensePlanForm(): ExpensePlanForm {
  return {
    categoryId: "",
    description: "",
    ended: null,
    hadActive: false,
    notes: null,
    on: false,
    sourceId: "",
    sourceKind: "ACCOUNT",
    tagIds: [],
    touched: false,
    valueCents: 0,
  };
}

// The frequencies that can carry a plan (FR 1): every N days, months or years, and a weekly repeat with at most one weekday
// (a weekly repeat that counts from the last time done has none). A one-time task and a weekly goal cannot.
export function expensePlanEligible(frequency: TaskFrequency): boolean {
  if (frequency.kind !== "INTERVAL") {
    return false;
  }

  return frequency.unit !== "WEEK" || frequency.weekdays.length <= 1;
}

// Whether the form asks for something the API refuses to store: a switched on plan without a value, a category or a source.
export function expensePlanInvalid(form: ExpensePlanForm): boolean {
  return (
    form.on &&
    (form.valueCents <= 0 || form.categoryId === "" || form.sourceId === "")
  );
}

// An edit reads the stored plan back: an ACTIVE one switches the card on, an ENDED one is history with "Set a new plan".
export function initialExpensePlanForm(task: RoutineTask): ExpensePlanForm {
  const plan = task.expensePlan ?? null;

  if (plan === null) {
    return defaultExpensePlanForm();
  }

  const active = plan.status === "ACTIVE";

  return {
    categoryId: plan.categoryId,
    description: plan.description === task.name ? "" : plan.description,
    ended: active ? null : plan,
    hadActive: active,
    notes: plan.notes,
    on: active,
    sourceId: plan.creditCardId ?? plan.accountId ?? "",
    sourceKind: plan.creditCardId ? "CARD" : "ACCOUNT",
    tagIds: plan.tagIds,
    touched: false,
    valueCents: plan.value,
  };
}

// What the body of the task write carries: the plan, `null` (a plan that was active and is now off) or nothing (`undefined`: the
// plan stays as it is).
export function toExpensePlanInput(
  form: ExpensePlanForm,
  taskName: string,
): ExpensePlanInput | null | undefined {
  if (!form.touched) {
    return undefined;
  }

  if (!form.on) {
    return form.hadActive ? null : undefined;
  }

  const description = form.description.trim();

  return {
    ...(form.sourceKind === "CARD"
      ? { creditCardId: form.sourceId }
      : { accountId: form.sourceId }),
    categoryId: form.categoryId,
    description: description === "" ? taskName.trim() : description,
    notes: form.notes,
    tagIds: form.tagIds,
    value: form.valueCents,
  };
}
