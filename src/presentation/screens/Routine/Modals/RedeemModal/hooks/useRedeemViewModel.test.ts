import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { pointsFixture } from "@screens/Routine/Points/mocks/points.fixtures";

import useRedeemViewModel from "./useRedeemViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutinePoints");
jest.mock("@application/useCases", () => ({
  useCases: {
    requestRedemptionUseCase: { execute: jest.fn(), uniqueName: "request" },
  },
}));

const mutate = jest.fn();

async function lastFetch() {
  const { fetch } = jest
    .mocked(useMutation)
    .mock.calls.at(-1)?.[0] as unknown as { fetch: () => Promise<void> };

  await fetch();
}

function setup(options: {
  mutation?: Record<string, unknown>;
  rewardId?: string;
}) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    familyId: "family-1",
    rewardId: options.rewardId ?? "rew-1",
  });
  jest
    .mocked(useRoutinePoints)
    .mockReturnValue({ data: pointsFixture() } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...options.mutation,
  } as never);

  return renderHook(() => useRedeemViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the reward with the balance math AND allow asking WHEN the available amount covers it", () => {
  const { result } = setup({});

  expect(result.current.rewardName).toBe("Pick the movie");
  expect(result.current.lines).toHaveLength(3);
  expect(result.current.canSubmit).toBe(true);
  expect(result.current.explain).toContain("routines.points.redeem.explain");
  expect(result.current.explain).toContain("Ana");
});

it("SHOULD block the ask AND say how many are available WHEN the reward costs more", () => {
  const { result } = setup({ rewardId: "rew-2" });

  expect(result.current.canSubmit).toBe(false);
  expect(result.current.shortText).toContain(
    "routines.points.redeem.notEnough",
  );
  expect(result.current.shortText).toContain("220");
});

it("SHOULD send the reward AND the trimmed note, then refresh AND close on success", async () => {
  const { result } = setup({});

  act(() => result.current.onNoteChange("  Friday  "));
  act(() => result.current.onSubmit());
  await lastFetch();

  expect(mutate).toHaveBeenCalledTimes(1);
  expect(useCases.requestRedemptionUseCase.execute).toHaveBeenCalledWith({
    note: "Friday",
    rewardId: "rew-1",
  });

  setup({ mutation: { status: "success" } });

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD cut the note at 200 characters", () => {
  const { result } = setup({});

  act(() => result.current.onNoteChange("a".repeat(300)));

  expect(result.current.note).toHaveLength(200);
  expect(result.current.counter).toBe("200/200");
});

it("SHOULD say the available amount of a NOT_ENOUGH_POINTS refusal", () => {
  const { result } = setup({
    mutation: {
      error: new RoutineRefused("NOT_ENOUGH_POINTS", { available: 90 }),
    },
  });

  expect(result.current.errorText).toContain('"count":"90"');
});

it("SHOULD show the generic text of another refusal", () => {
  const { result } = setup({
    mutation: { error: new RoutineRefused("REWARD_ARCHIVED") },
  });

  expect(result.current.errorText).toBe("routines.errors.REWARD_ARCHIVED");
});
