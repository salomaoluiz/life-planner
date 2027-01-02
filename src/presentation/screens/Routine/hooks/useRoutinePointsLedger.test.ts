import { act, renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { useQuery } from "@infrastructure/fetcher";

import useRoutinePointsLedger from "./useRoutinePointsLedger";

jest.mock("@infrastructure/fetcher");
jest.mock("@application/useCases", () => ({
  useCases: {
    getRoutinePointsLedgerUseCase: { execute: jest.fn() },
  },
}));

function item(id: string) {
  return {
    date: "2026-12-24",
    kind: "EARNED",
    points: 5,
    routineName: "R",
    taskId: id,
    taskName: "T",
  } as never;
}

function setup(data: unknown, error?: unknown) {
  jest
    .mocked(useQuery)
    .mockReturnValue({ data, error, refetch: jest.fn() } as never);

  return renderHook(() => useRoutinePointsLedger("f-1", "2026-12"));
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD read the first page with the summary AND say whether there is more", () => {
  const { result } = setup({
    items: [item("a")],
    nextCursor: "c-2",
    summary: { earned: 5, reserved: 0, spent: 0 },
  });

  expect(result.current.items).toHaveLength(1);
  expect(result.current.hasMore).toBe(true);
  expect(result.current.summary?.earned).toBe(5);
  expect(result.current.isLoading).toBe(false);
});

it("SHOULD append the next page with its cursor", async () => {
  jest
    .mocked(useCases.getRoutinePointsLedgerUseCase.execute)
    .mockResolvedValue({
      items: [item("b")],
    } as never);
  const { result } = setup({ items: [item("a")], nextCursor: "c-2" });

  await act(async () => result.current.loadMore());

  expect(useCases.getRoutinePointsLedgerUseCase.execute).toHaveBeenCalledWith({
    cursor: "c-2",
    familyId: "f-1",
    month: "2026-12",
  });
  expect(result.current.items).toHaveLength(2);
  expect(result.current.hasMore).toBe(false);
});

it("SHOULD report loading AND error", () => {
  expect(setup(undefined).result.current.isLoading).toBe(true);
  expect(setup(undefined, new Error("x")).result.current.isError).toBe(true);
});
