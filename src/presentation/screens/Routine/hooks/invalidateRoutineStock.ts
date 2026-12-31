import { routineKeys } from "@application/queryKeys/routineKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// Spec 186 FR 17: a stock write (a movement, an item edit or delete, a purchase close) moves the state of the links shown
// on the routine screens ("Low stock", "Out of stock", the times left): the reads that carry stock links are refetched.
async function invalidateRoutineStock() {
  await Promise.all([
    invalidateFetcherData(routineKeys.days()),
    invalidateFetcherData(routineKeys.weeks()),
    invalidateFetcherData(routineKeys.overdues()),
    invalidateFetcherData(routineKeys.homes()),
  ]);
}

export default invalidateRoutineStock;
