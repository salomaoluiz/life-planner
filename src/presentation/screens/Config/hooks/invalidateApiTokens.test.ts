import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateApiTokens from "./invalidateApiTokens";

jest.mock("@infrastructure/fetcher");

it("SHOULD invalidate the API token queries", async () => {
  await invalidateApiTokens();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["apiToken"]);
});
