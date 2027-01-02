import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { useMutation } from "@infrastructure/fetcher";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { pointsFixture } from "@screens/Routine/Points/mocks/points.fixtures";

import useGoalViewModel from "./useGoalViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutinePoints");
jest.mock("@application/useCases", () => ({
  useCases: {
    clearRoutinePointsGoalUseCase: { execute: jest.fn(), uniqueName: "clear" },
    setRoutinePointsGoalUseCase: { execute: jest.fn(), uniqueName: "set" },
  },
}));

const mutate = jest.fn();

async function fetchOf(key: string) {
  const call = jest
    .mocked(useMutation)
    .mock.calls.findLast(
      (item) =>
        (item[0] as unknown as { cacheKey: string[] }).cacheKey[0] === key,
    );

  await (call?.[0] as unknown as { fetch: () => Promise<void> }).fetch();
}

function setup(
  options: { goal?: boolean; mutations?: Record<string, unknown>[] } = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ familyId: "family-1" });
  jest.mocked(useRoutinePoints).mockReturnValue({
    data: pointsFixture(options.goal === false ? { goal: undefined } : {}),
  } as never);
  const base = { error: null, isFetching: false, mutate, status: "idle" };

  jest.mocked(useMutation).mockImplementation(((call: {
    cacheKey: string[];
  }) => ({
    ...base,
    ...(options.mutations?.find((item) => item.key === call.cacheKey[0]) ?? {}),
  })) as never);

  return renderHook(() => useGoalViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD fill the current goal AND list the last months", () => {
  const { result } = setup();

  expect(result.current.values).toEqual({
    points: "1500",
    reward: "Dinner out",
  });
  expect(result.current.months).toHaveLength(1);
  expect(result.current.canRemove).toBe(true);
});

it("SHOULD offer no removal WHEN there is no goal", () => {
  const { result } = setup({ goal: false });

  expect(result.current.canRemove).toBe(false);
  expect(result.current.values).toEqual({ points: "", reward: "" });
});

it("SHOULD NOT save an invalid goal AND show the field errors", () => {
  const { result } = setup({ goal: false });

  act(() => result.current.onSubmit());

  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.pointsError).toBe(
    "routines.points.validation.goalPoints",
  );
  expect(result.current.rewardError).toBe(
    "routines.points.validation.goalReward",
  );
});

it("SHOULD save the goal with the trimmed reward", async () => {
  const { result } = setup({ goal: false });

  act(() => result.current.onPointsChange("2,000"));
  act(() => result.current.onRewardChange("  Trip  "));
  act(() => result.current.onSubmit());
  await fetchOf("set");

  expect(mutate).toHaveBeenCalledTimes(1);
  expect(useCases.setRoutinePointsGoalUseCase.execute).toHaveBeenCalledWith({
    familyId: "family-1",
    points: 2000,
    reward: "Trip",
  });
});

it("SHOULD remove the goal AND close WHEN it was removed", async () => {
  const { result } = setup();

  act(() => result.current.onRemove());
  await fetchOf("clear");

  expect(useCases.clearRoutinePointsGoalUseCase.execute).toHaveBeenCalledWith(
    "family-1",
  );

  setup({ mutations: [{ key: "clear", status: "success" }] });

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});
