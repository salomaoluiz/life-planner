import { renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutineBalance from "./useRoutineBalance";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: { getRoutineBalanceUseCase: { execute: jest.fn() } },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useQuery).mockReturnValue({ data: undefined } as never);
});

it("SHOULD key the query by family AND week", () => {
  renderHook(() => useRoutineBalance("f-1", "2026-12-21"));

  expect(useQuery).toHaveBeenCalledWith(
    expect.objectContaining({
      cacheKey: ["routines", "balance", "f-1", "2026-12-21"],
      enabled: true,
    }),
  );
});

it("SHOULD be disabled without a family", () => {
  renderHook(() => useRoutineBalance(undefined, "2026-12-21"));

  expect(useQuery).toHaveBeenCalledWith(
    expect.objectContaining({ enabled: false }),
  );
});

it("SHOULD fetch through the use case with the family AND the week", async () => {
  renderHook(() => useRoutineBalance("f-1", "2026-12-21"));

  const { fetch } = jest.mocked(useQuery).mock.calls[0][0];

  await fetch();

  expect(useCases.getRoutineBalanceUseCase.execute).toHaveBeenCalledWith({
    familyId: "f-1",
    week: "2026-12-21",
  });
});
