// Spec 185: the rooms and the maintenance list live under their own root, so a room write refetches both (and the day
// and detail reads through `invalidateRoutineRooms`) without touching the templates. A mark, task or owner-move write
// invalidates this root too (`invalidateRoutines`): the "last done", the open date and the task counts moved.
type Key = string[];

const ROOT = "routineRooms";

export const routineRoomKeys = {
  all: (): Key => [ROOT],
  // The maintenance list; `ownerId` undefined = every readable owner, `roomId` a room id or `NONE`.
  routineMaintenance: (ownerId?: string, roomId?: string): Key => [
    ROOT,
    "maintenance",
    ownerId ?? "all",
    roomId ?? "all",
  ],
  routineMaintenances: (): Key => [ROOT, "maintenance"],
  // The rooms of one owner (a user id for a personal owner, or a family id).
  routineRooms: (ownerId: string): Key => [ROOT, "list", ownerId],
};
