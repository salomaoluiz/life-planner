import { useIsFocused } from "@react-navigation/native";
import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import {
  refetchStaleFetcherData,
  useMutation,
  useQuery,
} from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";
import useMembersByUser from "@screens/Routine/hooks/useMembersByUser";

import { ownersFixture, routineFixture } from "../../mocks/fixtures";
import useRoutinesListViewModel from "./useRoutinesListViewModel";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@application/providers/user");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useMembersByUser");
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useIsFocused: jest.fn(() => true),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteRoutineUseCase: { execute: jest.fn(), uniqueName: "delete" },
    getRoutinesUseCase: { execute: jest.fn(), uniqueName: "get" },
    reactivateRoutineUseCase: { execute: jest.fn(), uniqueName: "reactivate" },
  },
}));

const personal = routineFixture({
  id: "r-p",
  owner: { id: "u-1", name: "", type: "USER" as never },
});
const family = routineFixture({ id: "r-f" });
const counts = { active: 2, archived: 1 };
const refetch = jest.fn();
const mutate = jest.fn();

function page(items = [personal, family], nextCursor: null | string = null) {
  return { counts, items, nextCursor };
}

function setup(
  data: unknown = page(),
  mutation: Record<string, unknown> = {},
  owners = ownersFixture,
) {
  jest.mocked(useOwners).mockReturnValue({ data: owners } as never);
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: "u-1" } } } as never);
  jest.mocked(useMembersByUser).mockReturnValue(new Map());
  jest
    .mocked(useQuery)
    .mockReturnValue({ data, isFetching: false, refetch } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useRoutinesListViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useIsFocused).mockReturnValue(true);
});

it("SHOULD read the active routines of every owner first AND build the cards", () => {
  const { result } = setup();

  expect(jest.mocked(useQuery).mock.calls[0][0].cacheKey).toEqual([
    "routines",
    "list",
    "ALL",
    "false",
  ]);
  expect(result.current.cards.map((card) => card.id)).toEqual(["r-p", "r-f"]);
  expect(result.current.archivedCount).toBe(1);
  expect(refetchStaleFetcherData).toHaveBeenCalledWith([["routines"]]);
});

it("SHOULD offer the chips with their counts WHEN the user reads more than one owner", () => {
  const { result } = setup();

  expect(result.current.showChips).toBe(true);
  expect(result.current.chips.map((chip) => chip.label)).toEqual([
    'routines.list.chipAll {"count":2}',
    'routines.list.chipPersonal {"count":1}',
    'routines.list.chipOwner {"count":1,"name":"Family One"}',
  ]);
  expect(result.current.cards[0].showOwner).toBe(true);
});

it("SHOULD hide the chips WITH a single owner", () => {
  const { result } = setup(page(), {}, [ownersFixture[0]]);

  expect(result.current.showChips).toBe(false);
  expect(result.current.chips).toEqual([]);
});

it("SHOULD read the owner OR the archived list under its own key WHEN a filter is chosen", () => {
  const { result } = setup();

  act(() => result.current.onFilterChange("f-1"));
  const calls = jest.mocked(useQuery).mock.calls;

  expect(
    calls.some(
      ([options]) =>
        options.enabled === true &&
        options.cacheKey.join("/") === "routines/list/f-1/false",
    ),
  ).toBe(true);

  act(() => result.current.onArchivedToggle());
  expect(result.current.archived).toBe(true);
});

it("SHOULD page with the cursor AND append the next page", async () => {
  jest
    .mocked(useCases.getRoutinesUseCase.execute)
    .mockResolvedValue(page([routineFixture({ id: "r-3" })], null));
  const { result } = setup(page([personal], "c1"));

  expect(result.current.canLoadMore).toBe(true);

  await act(async () => result.current.onLoadMore());

  expect(useCases.getRoutinesUseCase.execute).toHaveBeenCalledWith({
    archived: false,
    cursor: "c1",
    ownerId: undefined,
  });
  expect(result.current.cards.map((card) => card.id)).toEqual(["r-p", "r-3"]);
  expect(result.current.canLoadMore).toBe(false);
});

it("SHOULD say the list is empty AND loading AND failed", () => {
  expect(setup(page([])).result.current.isEmpty).toBe(true);
  expect(setup(undefined, {}).result.current.isLoading).toBe(false);

  jest.mocked(useQuery).mockReturnValue({
    data: undefined,
    error: new Error("x"),
    isFetching: false,
    refetch,
  } as never);
  const { result } = renderHook(() => useRoutinesListViewModel());

  expect(result.current.errorKey).toBe("routines.list.error");
});

it("SHOULD navigate to the detail AND open the form modal", () => {
  const { result } = setup();

  result.current.onCardPress("r-p");
  result.current.onNewPress();

  expect(router.push).toHaveBeenCalledWith("/routines/detail/r-p");
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "routines_routine_form",
  );
});

it("SHOULD reactivate through the use case mutation AND ask before a delete", () => {
  const { result } = setup();

  result.current.onReactivate("r-p");
  expect(mutate).toHaveBeenCalledWith("r-p");

  act(() => result.current.onDeletePress("r-p"));
  expect(result.current.deleting?.id).toBe("r-p");

  act(() => result.current.onDeleteConfirm());
  expect(mutate).toHaveBeenCalledWith("r-p");

  act(() => result.current.onDeleteCancel());
  expect(result.current.deleting).toBeUndefined();
});

it("SHOULD show the message of a refused reactivation", () => {
  const { result } = setup(page(), {
    error: new RoutineRefused("ROUTINE_NAME_TAKEN"),
  });

  expect(result.current.actionError).toBe("routines.errors.ROUTINE_NAME_TAKEN");
});
