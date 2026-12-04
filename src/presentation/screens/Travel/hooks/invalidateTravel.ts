import { travelKeys } from "@application/queryKeys/travelKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// A trip write moves the list, the counts and the detail: everything under the travel root is refetched.
async function invalidateTravel() {
  await invalidateFetcherData(travelKeys.all());
}

export default invalidateTravel;
