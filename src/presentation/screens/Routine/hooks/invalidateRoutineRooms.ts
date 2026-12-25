import { routineKeys } from "@application/queryKeys/routineKeys";
import { routineRoomKeys } from "@application/queryKeys/routineRoomKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// A room write moves the rooms and the maintenance list, and the rooms that ride on the day, week, overdue, home and
// detail reads: everything under the rooms root and the routines root is refetched.
async function invalidateRoutineRooms() {
  await Promise.all([
    invalidateFetcherData(routineRoomKeys.all()),
    invalidateFetcherData(routineKeys.all()),
  ]);
}

export default invalidateRoutineRooms;
