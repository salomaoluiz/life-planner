// Spec 173: every routine query key lives here, under one root, so a routine or task write invalidates exactly the
// screens it moves.
type Key = string[];

const ROOT = "routines";

export const routineKeys = {
  all: (): Key => [ROOT],
  detail: (id: string): Key => [ROOT, "detail", id],
  list: (ownerId: string, archived: boolean): Key => [
    ROOT,
    "list",
    ownerId,
    String(archived),
  ],
};
