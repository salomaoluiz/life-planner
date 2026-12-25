import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateRoutines from "./invalidateRoutines";

jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn().mockResolvedValue(undefined),
}));

beforeEach(() => jest.clearAllMocks());

it("SHOULD invalidate everything under the routines root AND the rooms and maintenance root (spec 185)", async () => {
  await invalidateRoutines();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines"]);
  expect(invalidateFetcherData).toHaveBeenCalledWith(["routineRooms"]);
  expect(invalidateFetcherData).toHaveBeenCalledTimes(2);
});
