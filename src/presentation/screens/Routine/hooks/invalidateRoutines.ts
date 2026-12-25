import { routineKeys } from "@application/queryKeys/routineKeys";
import { routineRoomKeys } from "@application/queryKeys/routineRoomKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// A routine or task write moves the list, the counts and the detail: everything under the routines root is refetched.
// Spec 185: a mark, a task write and the owner move also move the maintenance list and the room counts.
async function invalidateRoutines() {
  await Promise.all([
    invalidateFetcherData(routineKeys.all()),
    invalidateFetcherData(routineRoomKeys.all()),
  ]);
}

export default invalidateRoutines;
