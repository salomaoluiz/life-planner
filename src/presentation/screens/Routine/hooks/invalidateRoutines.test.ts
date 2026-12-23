import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateRoutines from "./invalidateRoutines";

jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn().mockResolvedValue(undefined),
}));

it("SHOULD invalidate everything under the routines root", async () => {
  await invalidateRoutines();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines"]);
});
