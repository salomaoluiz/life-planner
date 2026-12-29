// Spec 173: every routine query key lives here, under one root, so a routine or task write invalidates exactly the
// screens it moves.
type Key = string[];

const ROOT = "routines";

export const routineKeys = {
  all: (): Key => [ROOT],
  // Spec 176: the weekly split of a family (`week` is a Monday).
  balance: (familyId: string, week: string): Key => [
    ROOT,
    "balance",
    familyId,
    week,
  ],
  balances: (): Key => [ROOT, "balance"],
  // Spec 174: the day read; `date` is undefined for "today" (the API default), `ownerId` for every owner.
  day: (date?: string, ownerId?: string): Key => [
    ROOT,
    "day",
    date ?? "today",
    ownerId ?? "all",
  ],
  days: (): Key => [ROOT, "day"],
  detail: (id: string): Key => [ROOT, "detail", id],
  list: (ownerId: string, archived: boolean): Key => [
    ROOT,
    "list",
    ownerId,
    String(archived),
  ],
};
