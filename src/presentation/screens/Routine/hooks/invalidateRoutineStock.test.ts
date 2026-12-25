import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateRoutineStock from "./invalidateRoutineStock";

jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn().mockResolvedValue(undefined),
}));

it("SHOULD refetch the reads that carry stock links (day, week, overdue, Home)", async () => {
  await invalidateRoutineStock();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines", "day"]);
  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines", "week"]);
  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines", "overdue"]);
  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines", "home"]);
  expect(invalidateFetcherData).toHaveBeenCalledTimes(4);
});
