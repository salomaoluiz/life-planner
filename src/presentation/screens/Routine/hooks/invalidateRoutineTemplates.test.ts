import { invalidateFetcherData } from "@infrastructure/fetcher";

import invalidateRoutineTemplates from "./invalidateRoutineTemplates";

jest.mock("@infrastructure/fetcher", () => ({
  invalidateFetcherData: jest.fn().mockResolvedValue(undefined),
}));

it("SHOULD invalidate everything under the templates root", async () => {
  await invalidateRoutineTemplates();

  expect(invalidateFetcherData).toHaveBeenCalledWith(["routineTemplates"]);
});
