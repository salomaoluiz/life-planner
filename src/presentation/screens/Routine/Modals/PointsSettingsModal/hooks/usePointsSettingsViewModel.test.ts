import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useMutation } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";
import { pointsFixture } from "@screens/Routine/Points/mocks/points.fixtures";

import usePointsSettingsViewModel from "./usePointsSettingsViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/invalidateRoutines");
jest.mock("@screens/Routine/hooks/useRoutinePoints");
jest.mock("@application/useCases", () => ({
  useCases: {
    setRoutinePointsEnabledUseCase: { execute: jest.fn(), uniqueName: "set" },
  },
}));

const mutate = jest.fn();

function setup(options: { overview?: unknown; status?: string } = {}) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ familyId: "family-1" });
  jest.mocked(useOwners).mockReturnValue({
    data: [
      {
        archived: false,
        id: "family-1",
        name: "Silva",
        type: OwnerType.FAMILY,
      },
    ],
  } as never);
  jest.mocked(useRoutinePoints).mockReturnValue({
    data: "overview" in options ? options.overview : pointsFixture(),
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: options.status ?? "idle",
  } as never);

  return renderHook(() => usePointsSettingsViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD show the family switch with its state AND the date it was turned on", () => {
  const { result } = setup();

  expect(result.current.enabled).toBe(true);
  expect(result.current.familyId).toBe("family-1");
  expect(result.current.label).toContain('"family":"Silva"');
  expect(result.current.status).toContain("routines.points.settings.on");
  expect(result.current.status).toContain("01 dec");
});

it("SHOULD say it is off WHEN points are off", () => {
  const { result } = setup({
    overview: pointsFixture({ enabled: false, enabledAt: undefined }),
  });

  expect(result.current.enabled).toBe(false);
  expect(result.current.status).toBe("routines.points.settings.off");
});

it("SHOULD write the switch AND refresh every routine read WHEN it succeeds", async () => {
  const { result } = setup();

  act(() => result.current.onToggle(false));
  const { fetch } = jest
    .mocked(useMutation)
    .mock.calls.at(-1)?.[0] as unknown as {
    fetch: (value: boolean) => Promise<void>;
  };

  await fetch(false);

  expect(mutate).toHaveBeenCalledWith(false);
  expect(useCases.setRoutinePointsEnabledUseCase.execute).toHaveBeenCalledWith({
    enabled: false,
    familyId: "family-1",
  });

  setup({ status: "success" });

  expect(invalidateRoutines).toHaveBeenCalled();
});
