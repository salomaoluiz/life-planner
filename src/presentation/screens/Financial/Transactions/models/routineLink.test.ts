import { routineLinkPath } from "./routineLink";

it("SHOULD open the Expenses tab of the routine on the month of the row", () => {
  expect(routineLinkPath("r-1", "2026-12-03T00:00:00.000Z")).toBe(
    "/routines/detail/r-1?tab=expenses&month=2026-12",
  );
  expect(routineLinkPath("r-1", "2026-01-31")).toBe(
    "/routines/detail/r-1?tab=expenses&month=2026-01",
  );
});
