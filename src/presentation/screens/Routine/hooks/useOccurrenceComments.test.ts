import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useOccurrenceComments from "./useOccurrenceComments";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getOccurrenceCommentsUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the query by task AND date, read fresh, through the use case", async () => {
  renderHook(() =>
    useOccurrenceComments({ dueDate: "2026-12-24", taskId: "t-1" }),
  );

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routines", "comments", "t-1", "2026-12-24"]);
  expect(call.staleTime).toBe(0);
  expect(call.enabled).toBe(true);

  await call.fetch();

  expect(useCases.getOccurrenceCommentsUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-12-24",
    taskId: "t-1",
  });
});

it("SHOULD stay off without a task", () => {
  renderHook(() => useOccurrenceComments({ dueDate: "", taskId: "" }));

  expect(jest.mocked(useQuery).mock.calls[0][0].enabled).toBe(false);
});
