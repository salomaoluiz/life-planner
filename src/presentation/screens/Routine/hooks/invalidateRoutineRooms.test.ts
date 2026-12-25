import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateRoutineRooms from "./invalidateRoutineRooms";

jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn().mockResolvedValue(undefined),
}));

it("SHOULD invalidate the rooms root (rooms and maintenance) AND the routines root (day, week, overdue, home, detail)", async () => {
  await invalidateRoutineRooms();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["routineRooms"]);
  expect(invalidateFetcherData).toHaveBeenCalledWith(["routines"]);
});
