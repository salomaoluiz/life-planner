import { useIsFocused } from "@react-navigation/native";
import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { useUser } from "@application/providers/user";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { refetchStaleFetcherData } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useRoutineBalance from "@screens/Routine/hooks/useRoutineBalance";

import { balanceFixture, ME } from "../mocks/balance.fixtures";
import useApplySuggestion from "./useApplySuggestion";
import useBalanceUiState from "./useBalanceUiState";
import useBalanceViewModel from "./useBalanceViewModel";

jest.mock("@application/providers/user");
jest.mock("@infrastructure/fetcher", () => ({
  refetchStaleFetcherData: jest.fn(),
}));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineBalance");
jest.mock("./useApplySuggestion");
jest.mock("./useBalanceUiState");
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useIsFocused: jest.fn(() => true),
}));
jest.mock("@screens/Routine/models/dates", () => ({
  ...jest.requireActual("@screens/Routine/models/dates"),
  localToday: () => "2026-12-23",
}));
jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

const setFamilyId = jest.fn();
const apply = jest.fn();
const refetch = jest.fn();

function owner(id: string, archived = false, type = OwnerType.FAMILY) {
  return { archived, id, name: id, type };
}

function setup(options: {
  anonymous?: boolean;
  balance?: ReturnType<typeof balanceFixture>;
  error?: unknown;
  fetching?: boolean;
  owners?: ReturnType<typeof owner>[] | undefined;
  remembered?: string;
}) {
  jest.mocked(useUser).mockReturnValue({
    data: options.anonymous ? undefined : { profile: { id: ME } },
  } as never);
  jest.mocked(useOwners).mockReturnValue({ data: options.owners } as never);
  jest.mocked(useBalanceUiState).mockReturnValue({
    familyId: options.remembered ?? "",
    setFamilyId,
  });
  jest.mocked(useApplySuggestion).mockReturnValue({
    apply,
    busy: false,
    dismissToast: jest.fn(),
    toast: null,
  });
  jest.mocked(useRoutineBalance).mockReturnValue({
    data: options.balance,
    error: options.error,
    isFetching: options.fetching ?? false,
    refetch,
  } as never);

  return renderHook(() => useBalanceViewModel());
}

const owners = [
  owner("user-personal", false, OwnerType.USER),
  owner("family-b"),
  owner("family-archived", true),
  owner("family-a"),
];

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the families with the archived one last AND default to the first non-archived", () => {
  const { result } = setup({ owners });

  expect(result.current.families.map((family) => family.id)).toEqual([
    "family-a",
    "family-b",
    "family-archived",
  ]);
  expect(result.current.familyId).toBe("family-a");
  expect(useRoutineBalance).toHaveBeenCalledWith("family-a", "2026-12-21");
});

it("SHOULD prefer the remembered family WHEN it still exists, else the default", () => {
  expect(
    setup({ owners, remembered: "family-b" }).result.current.familyId,
  ).toBe("family-b");
  expect(setup({ owners, remembered: "gone" }).result.current.familyId).toBe(
    "family-a",
  );
});

it("SHOULD NOT default to an archived family WHEN another exists, but use it when it is the only one", () => {
  expect(
    setup({ owners: [owner("family-archived", true), owner("family-z")] })
      .result.current.familyId,
  ).toBe("family-z");
  expect(
    setup({ owners: [owner("family-archived", true)] }).result.current.familyId,
  ).toBe("family-archived");
});

it("SHOULD remember a chosen family AND reset the chosen person", () => {
  const { result } = setup({ balance: balanceFixture(), owners });

  act(() => result.current.onSelectMember("user-pedro"));
  act(() => result.current.onSelectFamily("family-b"));

  expect(setFamilyId).toHaveBeenCalledWith("family-b");
  expect(result.current.memberId).toBe(ME);
});

it("SHOULD step the week, stop at the bounds AND go back to this week", () => {
  const { result } = setup({ owners });

  expect(result.current.isCurrentWeek).toBe(true);
  act(() => result.current.onNextWeek());
  expect(useRoutineBalance).toHaveBeenLastCalledWith("family-a", "2026-12-28");
  expect(result.current.isCurrentWeek).toBe(false);
  act(() => result.current.onCurrentWeek());
  expect(result.current.isCurrentWeek).toBe(true);

  for (let step = 0; step < 30; step += 1) {
    act(() => {
      if (result.current.canPrev) {
        result.current.onPrevWeek();
      }
    });
  }

  expect(result.current.canPrev).toBe(false);
  expect(result.current.canNext).toBe(true);
});

it("SHOULD show the viewer's tasks first AND the chosen person's after a tap, opening the sheet", () => {
  const { result } = setup({ balance: balanceFixture(), owners });

  expect(result.current.memberId).toBe(ME);
  act(() => result.current.onSelectMember("user-pedro"));
  expect(result.current.memberId).toBe("user-pedro");
  expect(result.current.sheetMemberId).toBe("user-pedro");
  act(() => result.current.onSheetClose());
  expect(result.current.sheetMemberId).toBeUndefined();
});

it("SHOULD be loading WHILE the owners load, error WITHOUT data AND retry", () => {
  expect(setup({ owners: undefined }).result.current.isLoading).toBe(true);

  const failed = setup({ error: new Error("x"), owners });

  expect(failed.result.current.isError).toBe(true);
  act(() => failed.result.current.retry());
  expect(refetch).toHaveBeenCalled();
});

it("SHOULD hand the apply AND the toast of the mutation through, AND open Routines from the empty state", () => {
  const { result } = setup({ balance: balanceFixture(), owners });

  result.current.apply({} as never);
  result.current.onEmptyLink();

  expect(apply).toHaveBeenCalled();
  expect(router.push).toHaveBeenCalledWith("/routines");
});

it("SHOULD work WITHOUT a signed-in profile AND WITHOUT any family", () => {
  const { result } = setup({ anonymous: true, owners: [] });

  expect(result.current.familyId).toBeUndefined();
  expect(result.current.families).toEqual([]);
  expect(useBalanceUiState).toHaveBeenCalledWith("");
});

it("SHOULD fall back to the first person WHEN the viewer is not in the list", () => {
  const balance = balanceFixture();
  const { result } = setup({
    anonymous: true,
    balance: { ...balance, members: balance.members.slice(1) },
    owners,
  });

  expect(result.current.memberId).toBe(balance.members[1].userId);
});

it("SHOULD keep the content WHEN a refetch fails, AND load only while there is no data", () => {
  const kept = setup({
    balance: balanceFixture(),
    error: new Error("x"),
    fetching: true,
    owners,
  });

  expect(kept.result.current.isError).toBe(false);
  expect(kept.result.current.isLoading).toBe(false);
  expect(setup({ fetching: true, owners }).result.current.isLoading).toBe(true);
});

it("SHOULD NOT refetch stale data WHILE the screen is not focused", () => {
  jest.mocked(useIsFocused).mockReturnValueOnce(false);
  setup({ owners });

  expect(refetchStaleFetcherData).not.toHaveBeenCalled();
});
