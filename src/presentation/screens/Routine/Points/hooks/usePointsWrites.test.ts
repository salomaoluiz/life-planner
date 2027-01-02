import { act, renderHook } from "@testing-library/react-native";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";

import usePointsWrites from "./usePointsWrites";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@application/useCases", () => ({
  useCases: {
    cancelRedemptionUseCase: { execute: jest.fn(), uniqueName: "cancel" },
    confirmRedemptionUseCase: { execute: jest.fn(), uniqueName: "confirm" },
    refuseRedemptionUseCase: { execute: jest.fn(), uniqueName: "refuse" },
    setRoutinePointsEnabledUseCase: {
      execute: jest.fn(),
      uniqueName: "enable",
    },
  },
}));

const mutate = jest.fn();

async function fetchOf(key: string, value: string) {
  const call = jest
    .mocked(useMutation)
    .mock.calls.findLast(
      (item) =>
        (item[0] as unknown as { cacheKey: string[] }).cacheKey[0] === key,
    );

  await (
    call?.[0] as unknown as { fetch: (id: string) => Promise<void> }
  ).fetch(value);
}

function setup(overrides: Record<string, Record<string, unknown>> = {}) {
  jest.mocked(useMutation).mockImplementation(((call: {
    cacheKey: string[];
  }) => ({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...overrides[call.cacheKey[0]],
  })) as never);

  return renderHook(() => usePointsWrites());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD route each action to its use case with the id", async () => {
  const { result } = setup();

  act(() => {
    result.current.enable("f-1");
    result.current.confirm("q-1");
    result.current.refuse("q-2");
    result.current.cancel("q-3");
  });
  await fetchOf("enable", "f-1");
  await fetchOf("confirm", "q-1");
  await fetchOf("refuse", "q-2");
  await fetchOf("cancel", "q-3");

  expect(mutate.mock.calls.map((call) => call[0])).toEqual([
    "f-1",
    "q-1",
    "q-2",
    "q-3",
  ]);
  expect(useCases.setRoutinePointsEnabledUseCase.execute).toHaveBeenCalledWith({
    enabled: true,
    familyId: "f-1",
  });
  expect(useCases.confirmRedemptionUseCase.execute).toHaveBeenCalledWith("q-1");
  expect(useCases.refuseRedemptionUseCase.execute).toHaveBeenCalledWith({
    id: "q-2",
  });
  expect(useCases.cancelRedemptionUseCase.execute).toHaveBeenCalledWith("q-3");
});

it("SHOULD refresh every routine read WHEN a write succeeds", () => {
  setup({ confirm: { status: "success" } });

  expect(invalidateRoutines).toHaveBeenCalled();
});

it("SHOULD expose the text of a refusal AND the busy state", () => {
  const { result } = setup({
    refuse: {
      error: new RoutineRefused("REDEMPTION_NOT_OPEN"),
      isFetching: true,
    },
  });

  expect(result.current.errorKey).toBe("routines.errors.REDEMPTION_NOT_OPEN");
  expect(result.current.busy).toBe(true);
});
