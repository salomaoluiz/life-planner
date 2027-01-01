import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { pointsFixture } from "@screens/Routine/Points/mocks/points.fixtures";

import useRewardFormViewModel from "./useRewardFormViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutinePoints");
jest.mock("@application/useCases", () => ({
  useCases: {
    archiveRewardUseCase: { execute: jest.fn(), uniqueName: "archive" },
    createRoutineRewardUseCase: { execute: jest.fn(), uniqueName: "create" },
    updateRoutineRewardUseCase: { execute: jest.fn(), uniqueName: "update" },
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
  options: { id?: string; mutations?: Record<string, unknown>[] } = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    familyId: "family-1",
    ...(options.id ? { id: options.id } : {}),
  });
  jest
    .mocked(useRoutinePoints)
    .mockReturnValue({ data: pointsFixture() } as never);
  const base = { error: null, isFetching: false, mutate, status: "idle" };

  jest.mocked(useMutation).mockImplementation(((call: {
    cacheKey: string[];
  }) => ({
    ...base,
    ...(options.mutations?.find((item) => item.key === call.cacheKey[0]) ?? {}),
  })) as never);

  return renderHook(() => useRewardFormViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD NOT write an invalid reward AND show the field errors after the first try", () => {
  const { result } = setup();

  expect(result.current.nameError).toBeUndefined();

  act(() => result.current.onSubmit());

  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.nameError).toBe("routines.points.validation.name");
  expect(result.current.pointsError).toBe("routines.points.validation.points");
});

it("SHOULD create the reward with the trimmed name, the digits AND no empty description", async () => {
  const { result } = setup();

  act(() => result.current.onNameChange("  Movie "));
  act(() => result.current.onPointsChange("3a0"));
  act(() => result.current.onSubmit());

  expect(result.current.values.points).toBe("30");
  expect(mutate).toHaveBeenCalledTimes(1);

  await fetchOf("create");
  expect(useCases.createRoutineRewardUseCase.execute).toHaveBeenCalledWith({
    description: undefined,
    familyId: "family-1",
    name: "Movie",
    points: 30,
  });
});

it("SHOULD fill the form of an edit once AND send the changes with the id", async () => {
  const { result } = setup({ id: "rew-1" });

  expect(result.current.editing).toBe(true);
  expect(result.current.values).toEqual({
    description: "",
    name: "Pick the movie",
    points: "30",
  });
  expect(result.current.canArchive).toBe(true);

  act(() => result.current.onPointsChange("45"));
  act(() => result.current.onSubmit());
  await fetchOf("update");

  expect(useCases.updateRoutineRewardUseCase.execute).toHaveBeenCalledWith({
    description: null,
    id: "rew-1",
    name: "Pick the movie",
    points: 45,
  });
});

it("SHOULD archive the reward", async () => {
  const { result } = setup({ id: "rew-1" });

  act(() => result.current.onArchive());
  await fetchOf("archive");

  expect(useCases.archiveRewardUseCase.execute).toHaveBeenCalledWith("rew-1");
});

it("SHOULD show REWARD_NAME_TAKEN under the name AND close WHEN saved", () => {
  const { result } = setup({
    mutations: [
      { error: new RoutineRefused("REWARD_NAME_TAKEN"), key: "create" },
    ],
  });

  expect(result.current.nameError).toBe("routines.errors.REWARD_NAME_TAKEN");
  expect(result.current.formError).toBeUndefined();

  setup({ mutations: [{ key: "create", status: "success" }] });

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD show the estimate of the typed value AND the scale by weight", () => {
  const { result } = setup();

  expect(result.current.estimate).toBeUndefined();

  act(() => result.current.onPointsChange("80"));

  expect(result.current.estimate).toContain('"count":4');
  expect(result.current.scale.map((row) => row.weight)).toEqual([
    "1",
    "2",
    "3",
    "4",
    "5",
  ]);
});
