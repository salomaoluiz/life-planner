import { apiTokenKeys } from "@application/queryKeys/apiTokenKeys";
import { invalidateFetcherData } from "@infrastructure/fetcher";

// Spec 165: creating or revoking a token moves the Integrations list and the Config count chip.
async function invalidateApiTokens() {
  await invalidateFetcherData(apiTokenKeys.all());
}

export default invalidateApiTokens;
