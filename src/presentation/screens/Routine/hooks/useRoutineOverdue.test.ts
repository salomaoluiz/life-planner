import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineOverdue from "./useRoutineOverdue";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineOverdueUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({} as never);
});

it("SHOULD key the query by owner AND read through the use case", async () => {
  renderHook(() => useRoutineOverdue({ ownerId: "o-1" }));

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routines", "overdue", "o-1"]);

  await call.fetch();

  expect(useCases.getRoutineOverdueUseCase.execute).toHaveBeenCalledWith({
    ownerId: "o-1",
  });
});

it("SHOULD default to every owner AND pass the enabled flag", () => {
  renderHook(() => useRoutineOverdue({ enabled: false }));

  const call = jest.mocked(useQuery).mock.calls[0][0];

  expect(call.cacheKey).toEqual(["routines", "overdue", "all"]);
  expect(call.enabled).toBe(false);
});
