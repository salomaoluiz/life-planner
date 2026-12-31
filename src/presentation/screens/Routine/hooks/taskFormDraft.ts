// Spec 185 decision 2: "Manage rooms" opens the Rooms modal over the task form. When the web router remounts the form,
// it keeps what the user typed here (in memory only, same shape as `routineFlash`) and restores it once on return.
// The values are the form's own field values; this store only holds them.
export interface TaskFormDraft {
  routineId: string;
  // The task being edited, null on create.
  taskId: null | string;
  values: Record<string, unknown>;
}

let current: null | TaskFormDraft = null;

export function clearTaskFormDraft(): void {
  current = null;
}

export function setTaskFormDraft(draft: TaskFormDraft): void {
  current = draft;
}

// Reads the draft of this form once: it is dropped on the read, and a draft of another form is ignored (and dropped).
export function takeTaskFormDraft(match: {
  routineId: string;
  taskId: null | string;
}): null | TaskFormDraft {
  const draft = current;

  current = null;

  return draft !== null &&
    draft.routineId === match.routineId &&
    draft.taskId === match.taskId
    ? draft
    : null;
}
