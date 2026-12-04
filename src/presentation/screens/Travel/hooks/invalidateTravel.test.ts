import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateTravel from "./invalidateTravel";

jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn().mockResolvedValue(undefined),
}));

it("SHOULD invalidate everything under the travel root", async () => {
  await invalidateTravel();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["travel"]);
});
