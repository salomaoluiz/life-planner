import { useIsFocused } from "@react-navigation/native";
import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useRoutinePoints from "@screens/Routine/hooks/useRoutinePoints";

import { ME, pointsFixture } from "../mocks/points.fixtures";
import usePointsUiState from "./usePointsUiState";
import usePointsViewModel from "./usePointsViewModel";
import usePointsWrites from "./usePointsWrites";

jest.mock("@application/providers/user");
jest.mock("@infrastructure/fetcher", () => ({
  refetchStaleFetcherData: jest.fn(),
}));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutinePoints");
jest.mock("./usePointsUiState");
jest.mock("./usePointsWrites");
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useIsFocused: jest.fn(() => true),
}));
const setFamilyId = jest.fn();
const { openModal } = modalNavigation;
const enable = jest.fn();
const refetch = jest.fn();

function owner(id: string, archived = false, type = OwnerType.FAMILY) {
  return { archived, id, name: id, type };
}

function setup(
  options: {
    error?: unknown;
    fetching?: boolean;
    overview?: ReturnType<typeof pointsFixture>;
    owners?: ReturnType<typeof owner>[] | undefined;
    params?: Record<string, string>;
    remembered?: string;
  } = {},
) {
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: ME } } } as never);
  jest.mocked(useOwners).mockReturnValue({ data: options.owners } as never);
  jest.mocked(useLocalSearchParams).mockReturnValue(options.params ?? {});
  jest
    .mocked(usePointsUiState)
    .mockReturnValue({ familyId: options.remembered ?? "", setFamilyId });
  jest.mocked(usePointsWrites).mockReturnValue({
    busy: false,
    cancel: jest.fn(),
    confirm: jest.fn(),
    enable,
    errorKey: undefined,
    refuse: jest.fn(),
  });
  jest.mocked(useRoutinePoints).mockReturnValue({
    data: options.overview,
    error: options.error,
    isFetching: options.fetching ?? false,
    refetch,
  } as never);

  return renderHook(() => usePointsViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});

afterEach(() => jest.useRealTimers());

it("SHOULD choose the remembered family, then the first non-archived one, archived last", () => {
  const owners = [owner("f-old", true), owner("f-b"), owner("f-a")];

  expect(setup({ owners }).result.current.familyId).toBe("f-a");
  expect(setup({ owners, remembered: "f-b" }).result.current.familyId).toBe(
    "f-b",
  );
  expect(setup({ owners }).result.current.families.map((f) => f.id)).toEqual([
    "f-a",
    "f-b",
    "f-old",
  ]);
});

it("SHOULD let ?family= win over the remembered one AND keep the request to highlight", () => {
  const { result } = setup({
    owners: [owner("f-a"), owner("f-b")],
    params: { family: "f-b", request: "q-9" },
    remembered: "f-a",
  });

  expect(result.current.familyId).toBe("f-b");
  expect(result.current.highlightedRequestId).toBe("q-9");
});

it("SHOULD report no family, loading AND error states", () => {
  expect(
    setup({ owners: [owner("p", false, OwnerType.USER)] }).result.current
      .noFamily,
  ).toBe(true);
  expect(setup({ owners: undefined }).result.current.isLoading).toBe(true);
  expect(
    setup({ error: new Error("x"), owners: [owner("f-a")] }).result.current
      .isError,
  ).toBe(true);
});

it("SHOULD build the points UI WHEN the overview arrives", () => {
  const { result } = setup({
    overview: pointsFixture(),
    owners: [owner("family-1")],
  });

  expect(result.current.ui?.members).toHaveLength(2);
  expect(result.current.enabled).toBe(true);
});

it("SHOULD open each modal with the family AND the id, after one tick", () => {
  const { result } = setup({ owners: [owner("f-a")] });

  act(() => {
    result.current.onRedeem("w-1");
    result.current.onEditReward("w-2");
    result.current.onNewReward();
    result.current.onEditGoal();
    result.current.onSettings();
    jest.runAllTimers();
  });

  expect(openModal).toHaveBeenCalledWith("routines_redeem", {
    familyId: "f-a",
    rewardId: "w-1",
  });
  expect(openModal).toHaveBeenCalledWith("routines_reward_form", {
    familyId: "f-a",
    id: "w-2",
  });
  expect(openModal).toHaveBeenCalledWith("routines_reward_form", {
    familyId: "f-a",
  });
  expect(openModal).toHaveBeenCalledWith("routines_points_goal", {
    familyId: "f-a",
  });
  expect(openModal).toHaveBeenCalledWith("routines_points_settings", {
    familyId: "f-a",
  });
});

it("SHOULD turn points on for the family, open the ledger AND remember a chosen family", () => {
  const { result } = setup({ owners: [owner("f-a")] });

  act(() => {
    result.current.onEnable();
    result.current.onOpenLedger();
    result.current.onSelectFamily("f-a");
  });

  expect(enable).toHaveBeenCalledWith("f-a");
  expect(router.push).toHaveBeenCalledWith(
    "/routines/points/ledger?family=f-a",
  );
  expect(setFamilyId).toHaveBeenCalledWith("f-a");
});

it("SHOULD refetch what went stale WHEN the screen is focused", () => {
  jest.mocked(useIsFocused).mockReturnValue(true);
  setup({ owners: [owner("f-a")] });

  expect(refetchStaleFetcherData).toHaveBeenCalledWith([["routines"]]);
});
