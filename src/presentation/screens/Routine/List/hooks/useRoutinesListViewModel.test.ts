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
    getRoutineUseCase: { execute: jest.fn(), uniqueName: "get-one" },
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

it("SHOULD reactivate through the use case mutation AND ask before a delete, with the marks of the routine", async () => {
  jest
    .mocked(useCases.getRoutineUseCase.execute)
    .mockResolvedValue({ markCount: 12 } as never);
  const { result } = setup();

  result.current.onReactivate("r-p");
  expect(mutate).toHaveBeenCalledWith("r-p");

  await act(async () => result.current.onDeletePress("r-p"));
  expect(useCases.getRoutineUseCase.execute).toHaveBeenCalledWith("r-p");
  expect(result.current.deleting).toMatchObject({
    marks: 12,
    routine: { id: "r-p" },
  });

  act(() => result.current.onDeleteConfirm());
  expect(mutate).toHaveBeenCalledWith("r-p");

  act(() => result.current.onDeleteCancel());
  expect(result.current.deleting).toBeUndefined();
});

it("SHOULD show an error AND not ask WHEN the marks cannot be read", async () => {
  jest
    .mocked(useCases.getRoutineUseCase.execute)
    .mockRejectedValue(new RoutineRefused("ROUTINE_NAME_TAKEN"));
  const { result } = setup();

  await act(async () => result.current.onDeletePress("r-p"));

  expect(result.current.deleting).toBeUndefined();
  expect(result.current.actionError).toBe("routines.errors.ROUTINE_NAME_TAKEN");
});

it("SHOULD show the message of a refused reactivation", () => {
  const { result } = setup(page(), {
    error: new RoutineRefused("ROUTINE_NAME_TAKEN"),
  });

  expect(result.current.actionError).toBe("routines.errors.ROUTINE_NAME_TAKEN");
});

it("SHOULD run the list queries AND the mutations through their use cases", async () => {
  const execute = jest.mocked(useCases.getRoutinesUseCase.execute);

  const { result } = setup();

  act(() => result.current.onFilterChange("f-1"));
  const queries = jest.mocked(useQuery).mock.calls.map(([options]) => options);

  await queries[0].fetch();
  await queries[queries.length - 1].fetch();
  expect(execute).toHaveBeenCalledWith({ archived: false });
  expect(execute).toHaveBeenCalledWith({ archived: false, ownerId: "f-1" });

  const mutations = jest
    .mocked(useMutation)
    .mock.calls.map(([options]) => options);

  await mutations[0].fetch("r-1");
  await mutations[1].fetch("r-1");
  expect(useCases.reactivateRoutineUseCase.execute).toHaveBeenCalledWith("r-1");
  expect(useCases.deleteRoutineUseCase.execute).toHaveBeenCalledWith("r-1");
});

it("SHOULD NOT refetch the stale data WHEN the screen is not focused", () => {
  jest.mocked(useIsFocused).mockReturnValue(false);
  setup();

  expect(refetchStaleFetcherData).not.toHaveBeenCalled();
});

it("SHOULD clear the delete confirmation WHEN an action succeeds", async () => {
  jest
    .mocked(useCases.getRoutineUseCase.execute)
    .mockResolvedValue({ markCount: 3 } as never);
  const { rerender, result } = setup();

  await act(async () => result.current.onDeletePress("r-p"));
  expect(result.current.deleting?.routine.id).toBe("r-p");

  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: true,
    mutate,
    status: "success",
  } as never);
  rerender({});

  expect(result.current.deleting).toBeUndefined();
  expect(result.current.isMutating).toBe(true);
});

it("SHOULD do nothing WHEN confirming a delete nobody asked for OR loading without a cursor", async () => {
  const execute = jest.mocked(useCases.getRoutinesUseCase.execute);
  const { result } = setup();

  act(() => result.current.onDeleteConfirm());
  await act(async () => result.current.onLoadMore());
  await act(async () => result.current.onDeletePress("missing"));

  expect(mutate).not.toHaveBeenCalled();
  expect(execute).not.toHaveBeenCalled();
  expect(result.current.deleting).toBeUndefined();
});

it("SHOULD keep paging from the last loaded page AND ignore a second load while loading", async () => {
  const execute = jest.mocked(useCases.getRoutinesUseCase.execute);
  const releases: ((value: unknown) => void)[] = [];

  execute.mockReturnValueOnce(
    new Promise((resolve) => {
      releases.push(resolve);
    }) as never,
  );
  const { result } = setup(page([personal], "c1"));
  let first: Promise<void> = Promise.resolve();

  act(() => {
    first = result.current.onLoadMore();
  });
  await act(async () => result.current.onLoadMore());
  expect(execute).toHaveBeenCalledTimes(1);
  expect(result.current.isLoadingMore).toBe(true);

  await act(async () => {
    releases[0](page([routineFixture({ id: "r-3" })], "c2"));
    await first;
  });
  execute.mockResolvedValueOnce(
    page([routineFixture({ id: "r-4" })], null) as never,
  );
  await act(async () => result.current.onLoadMore());

  expect(execute).toHaveBeenLastCalledWith({
    archived: false,
    cursor: "c2",
    ownerId: undefined,
  });
  expect(result.current.cards.map((card) => card.id)).toEqual([
    "r-p",
    "r-3",
    "r-4",
  ]);
});

it("SHOULD count the routines of a family owner AND show no personal chip without a personal owner", () => {
  const { result } = setup(page(), {}, [
    ownersFixture[1],
    { archived: true, id: "f-2", name: "Old", type: "FAMILY" as never },
    { archived: false, id: "f-0", name: "Alpha", type: "FAMILY" as never },
  ]);

  expect(result.current.chips.map((chip) => chip.id)).toEqual([
    "all",
    "f-0",
    "f-1",
    "f-2",
  ]);
});
