import { routineKeys } from "@application/queryKeys/routineKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// A routine or task write moves the list, the counts and the detail: everything under the routines root is refetched.
async function invalidateRoutines() {
  await invalidateFetcherData(routineKeys.all());
}

export default invalidateRoutines;
