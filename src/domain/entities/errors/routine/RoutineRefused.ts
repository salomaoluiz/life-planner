import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 173 section 7: a routine or task rule answers 422 with a code (`ROUTINE_NAME_TAKEN`, `TASK_LIMIT`, ...).
class RoutineRefused extends BusinessError {
  readonly details: Record<string, number>;
  // Spec 187: the refused groups of `ROUTINE_LINK_NOT_ALLOWED`, `{ groupId, reason }` each.
  readonly items?: { groupId: string; reason: string }[];
  // Spec 177: `details.reason` of a swap refusal (`SWAP_NOT_ALLOWED`, `SWAP_COUNTERPART_INVALID`), a code never free text.
  readonly reason?: string;
  readonly routineCode: string;

  constructor(
    code: string,
    details: Record<string, number> = {},
    reason?: string,
    items?: { groupId: string; reason: string }[],
  ) {
    super();
    this.items = items;
    this.details = details;
    this.reason = reason;
    this.routineCode = code;
    this.name = "RoutineRefused";
  }
}

export default RoutineRefused;
