import { act, renderHook } from "@testing-library/react-native";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { useRoutineFlash } from "@screens/Routine/hooks/routineFlash";

import {
  categoriesFixture,
  itemFixture,
  summaryFixture,
} from "../models/expenses.fixture";
import useExpensesViewModel, {
  ExpensesViewModelParams,
} from "./useExpensesViewModel";

jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@screens/Routine/models/dates", () => ({
  ...jest.requireActual("@screens/Routine/models/dates"),
  localToday: () => "2026-12-28",
}));
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    changeRoutineExpenseTaskUseCase: {
      execute: jest.fn(),
      uniqueName: "change",
    },
    getRoutineExpensesUseCase: { execute: jest.fn(), uniqueName: "expenses" },
    unlinkRoutineExpenseUseCase: { execute: jest.fn(), uniqueName: "unlink" },
  },
}));

const unlinkMutate = jest.fn();
const changeMutate = jest.fn();
const refetch = jest.fn();

const page = {
  categories: categoriesFixture,
  items: [
    itemFixture({ id: "row-1" }),
    itemFixture({
      groupType: "RECURRENCE",
      id: "row-2",
      occurrence: { number: 2 },
    }),
    itemFixture({ canOpen: false, canRemove: false, id: "row-3" }),
  ],
  nextCursor: "2026-12-30|row-3",
  summary: summaryFixture(),
  tasks: { "t-1": "Yearly vaccine" },
};

function row(
  result: { current: { vm: ReturnType<typeof useExpensesViewModel> } },
  id: string,
) {
  return result.current.vm.rows.find((item) => item.id === id) as never;
}

function setup(
  params: Partial<ExpensesViewModelParams> = {},
  options: {
    change?: Record<string, unknown>;
    data?: unknown;
    unlink?: Record<string, unknown>;
  } = {},
) {
  jest.mocked(useQuery).mockReturnValue({
    data: "data" in options ? options.data : page,
    error: null,
    isFetching: false,
    refetch,
    status: "data" in options && !options.data ? "pending" : "success",
  } as never);
  jest.mocked(useMutation).mockImplementation(((props: {
    cacheKey: string[];
  }) =>
    props.cacheKey[0] === "unlink"
      ? {
          error: null,
          isFetching: false,
          mutate: unlinkMutate,
          status: "idle",
          ...options.unlink,
        }
      : {
          error: null,
          isFetching: false,
          mutate: changeMutate,
          status: "idle",
          ...options.change,
        }) as never);

  return renderHook(() => ({
    flash: useRoutineFlash(),
    vm: useExpensesViewModel({
      active: true,
      routineId: "r-1",
      tasks: [{ archivedAt: null, id: "t-1", name: "Yearly vaccine" }],
      writable: true,
      ...params,
    }),
  }));
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});

afterEach(() => jest.useRealTimers());

it("SHOULD read the current month only while the tab is open", () => {
  setup({ active: false });

  expect(jest.mocked(useQuery).mock.calls[0][0]).toEqual(
    expect.objectContaining({
      cacheKey: ["routines", "expenses", "r-1", "2026-12"],
      enabled: false,
    }),
  );
});

it("SHOULD build the tiles, the rows AND the bars from the first page", () => {
  const { result } = setup();

  expect(result.current.vm.tiles.map((tile) => tile.id)).toEqual([
    "month",
    "planned",
    "last12",
    "stock",
  ]);
  expect(result.current.vm.rows).toHaveLength(3);
  expect(result.current.vm.monthBars).toHaveLength(2);
  expect(result.current.vm.taskBars).toHaveLength(3);
  expect(result.current.vm.hasMore).toBe(true);
  expect(result.current.vm.isEmpty).toBe(false);
  expect(result.current.vm.monthOptions).toHaveLength(25);
  expect(result.current.vm.monthOptions[0]).toEqual({
    label: "December 2026",
    value: "2026-12",
  });
});

it("SHOULD start at the month of the deep link once AND ignore a month that is not allowed", () => {
  expect(setup({ initialMonth: "2026-10" }).result.current.vm.month).toBe(
    "2026-10",
  );
  expect(setup({ initialMonth: "2027-02" }).result.current.vm.month).toBe(
    "2026-12",
  );
  expect(setup({ initialMonth: "2020-01" }).result.current.vm.month).toBe(
    "2026-12",
  );
});

it("SHOULD change the month inside the allowed list only", () => {
  const { result } = setup();

  act(() => result.current.vm.onMonthChange("2027-01"));
  expect(result.current.vm.month).toBe("2026-12");

  act(() => result.current.vm.onMonthChange("2026-11"));
  expect(result.current.vm.month).toBe("2026-11");
  expect(jest.mocked(useQuery).mock.calls.at(-1)?.[0].cacheKey).toEqual([
    "routines",
    "expenses",
    "r-1",
    "2026-11",
  ]);
});

it("SHOULD show an empty first page AND the load state", () => {
  expect(
    setup({}, { data: { ...page, items: [], nextCursor: null } }).result.current
      .vm.isEmpty,
  ).toBe(true);
  expect(setup({}, { data: undefined }).result.current.vm.isLoading).toBe(true);
});

it("SHOULD append the next page AND keep the summary of the first one", async () => {
  const { result } = setup();

  jest.mocked(useCases.getRoutineExpensesUseCase.execute).mockResolvedValue({
    categories: {},
    items: [itemFixture({ id: "row-4" })],
    nextCursor: null,
    tasks: {},
  });

  await act(async () => result.current.vm.onLoadMore());

  expect(
    jest.mocked(useCases.getRoutineExpensesUseCase.execute),
  ).toHaveBeenCalledWith({
    cursor: "2026-12-30|row-3",
    month: "2026-12",
    routineId: "r-1",
  });
  expect(result.current.vm.rows.map((item) => item.id)).toEqual([
    "row-1",
    "row-2",
    "row-3",
    "row-4",
  ]);
  expect(result.current.vm.hasMore).toBe(false);
  expect(result.current.vm.tiles).toHaveLength(4);
});

it("SHOULD report a failed Load more AND keep the rows", async () => {
  const { result } = setup();

  jest
    .mocked(useCases.getRoutineExpensesUseCase.execute)
    .mockRejectedValue(new Error("down"));

  await act(async () => result.current.vm.onLoadMore());

  expect(result.current.vm.loadError).toBe(true);
  expect(result.current.vm.rows).toHaveLength(3);
});

it("SHOULD unlink a plain row at once AND ask the scope for a series row", () => {
  const { result } = setup();

  act(() => result.current.vm.onUnlink(row(result, "row-1")));

  expect(unlinkMutate).toHaveBeenCalledWith({ row: row(result, "row-1") });
  expect(result.current.vm.dialog).toBeUndefined();

  act(() => result.current.vm.onUnlink(row(result, "row-2")));

  expect(result.current.vm.dialog).toBe("scope");
  expect(result.current.vm.pending?.kind).toBe("unlink");

  act(() => result.current.vm.onScopeConfirm("THIS_AND_NEXT"));

  expect(unlinkMutate).toHaveBeenLastCalledWith({
    row: row(result, "row-2"),
    scope: "THIS_AND_NEXT",
  });
});

it("SHOULD ask the scope before the task for a series row AND the task only for a plain one", () => {
  const { result } = setup();

  act(() => result.current.vm.onChangeTask(row(result, "row-1")));
  expect(result.current.vm.dialog).toBe("task");

  act(() => result.current.vm.onTaskConfirm("t-2"));
  expect(changeMutate).toHaveBeenCalledWith({
    row: row(result, "row-1"),
    scope: undefined,
    taskId: "t-2",
  });

  act(() => result.current.vm.onChangeTask(row(result, "row-2")));
  expect(result.current.vm.dialog).toBe("scope");

  act(() => result.current.vm.onScopeConfirm("ALL"));
  expect(result.current.vm.dialog).toBe("task");

  act(() => result.current.vm.onTaskConfirm(null));
  expect(changeMutate).toHaveBeenLastCalledWith({
    row: row(result, "row-2"),
    scope: "ALL",
    taskId: null,
  });
});

it("SHOULD write nothing WHEN read only OR the row cannot be removed", () => {
  const readOnly = setup({ writable: false });

  act(() => readOnly.result.current.vm.onUnlink(row(readOnly.result, "row-1")));
  act(() =>
    readOnly.result.current.vm.onChangeTask(row(readOnly.result, "row-1")),
  );

  expect(readOnly.result.current.vm.canLink).toBe(false);

  const writable = setup();

  act(() => writable.result.current.vm.onUnlink(row(writable.result, "row-3")));
  act(() =>
    writable.result.current.vm.onChangeTask(row(writable.result, "row-3")),
  );

  expect(unlinkMutate).not.toHaveBeenCalled();
  expect(writable.result.current.vm.dialog).toBeUndefined();
});

it("SHOULD cancel a dialog without writing", () => {
  const { result } = setup();

  act(() => result.current.vm.onUnlink(row(result, "row-2")));
  act(() => result.current.vm.onDialogCancel());

  expect(result.current.vm.dialog).toBeUndefined();
  expect(result.current.vm.pending).toBeUndefined();
  expect(unlinkMutate).not.toHaveBeenCalled();
});

it("SHOULD refresh, flash AND reset the pages after a write", () => {
  const { result } = setup({}, { unlink: { status: "success" } });

  expect(invalidateRoutines).toHaveBeenCalledWith({ finance: true });
  expect(result.current.flash.flash).toEqual({
    message: "routines.expenses.flash.unlinked",
  });
  expect(result.current.vm.dialog).toBeUndefined();
});

it("SHOULD flash the task change AND show the refusal of the API", () => {
  const changed = setup({}, { change: { status: "success" } });

  expect(changed.result.current.flash.flash).toEqual({
    message: "routines.expenses.flash.taskChanged",
  });

  const refused = setup(
    {},
    { unlink: { error: new RoutineRefused("ROUTINE_ARCHIVED") } },
  );

  expect(refused.result.current.vm.errorKey).toBe(
    "routines.errors.ROUTINE_ARCHIVED",
  );
});

it("SHOULD close the menu first AND open the finance form inside a timeout", () => {
  const { result } = setup();

  act(() => result.current.vm.onMenuOpen(row(result, "row-1")));
  expect(result.current.vm.menuRowId).toBe("row-1");

  act(() => result.current.vm.onOpen(row(result, "row-1")));

  expect(result.current.vm.menuRowId).toBeUndefined();
  expect(modalNavigation.openModal).not.toHaveBeenCalled();

  act(() => {
    jest.runAllTimers();
  });

  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "add_new_transaction",
    {
      id: "row-1",
    },
  );
});

it("SHOULD open a split by its id AND not open a row the viewer cannot open", () => {
  const split = setup(
    {},
    {
      data: {
        ...page,
        items: [
          itemFixture({ groupId: "split-1", groupType: "SPLIT", id: "part-1" }),
          itemFixture({ canOpen: false, id: "row-9" }),
        ],
      },
    },
  );

  act(() => split.result.current.vm.onOpen(row(split.result, "part-1")));
  act(() => split.result.current.vm.onOpen(row(split.result, "row-9")));
  act(() => {
    jest.runAllTimers();
  });

  expect(modalNavigation.openModal).toHaveBeenCalledTimes(1);
  expect(modalNavigation.openModal).toHaveBeenCalledWith(
    "add_new_transaction",
    {
      splitId: "split-1",
    },
  );
});

it("SHOULD open the month menu AND close it when a month is picked", () => {
  const { result } = setup();

  act(() => result.current.vm.onMonthMenuOpen());
  expect(result.current.vm.monthMenuOpen).toBe(true);

  act(() => result.current.vm.onMonthChange("2026-11"));
  expect(result.current.vm.monthMenuOpen).toBe(false);

  act(() => result.current.vm.onMonthMenuOpen());
  act(() => result.current.vm.onMonthMenuClose());
  expect(result.current.vm.monthMenuOpen).toBe(false);
});

it("SHOULD hand the three use cases to the query AND the mutations", async () => {
  setup();
  const query = jest.mocked(useQuery).mock.calls[0][0];
  const mutations = jest.mocked(useMutation).mock.calls.map(([props]) => props);
  const unlinkProps = mutations.find(
    (props) => props.cacheKey[0] === "unlink",
  ) as never as { fetch: (input: unknown) => Promise<unknown> };
  const changeProps = mutations.find(
    (props) => props.cacheKey[0] === "change",
  ) as never as { fetch: (input: unknown) => Promise<unknown> };
  const plain = { id: "row-1" };

  jest
    .mocked(useCases.getRoutineExpensesUseCase.execute)
    .mockResolvedValue(page);

  await query.fetch();
  await unlinkProps.fetch({ row: plain, scope: "ALL" });
  await changeProps.fetch({ row: plain, scope: "ONLY_THIS", taskId: "t-2" });

  expect(
    jest.mocked(useCases.getRoutineExpensesUseCase.execute),
  ).toHaveBeenCalledWith({ month: "2026-12", routineId: "r-1" });
  expect(
    jest.mocked(useCases.unlinkRoutineExpenseUseCase.execute),
  ).toHaveBeenCalledWith({ routineId: "r-1", rowId: "row-1", scope: "ALL" });
  expect(
    jest.mocked(useCases.changeRoutineExpenseTaskUseCase.execute),
  ).toHaveBeenCalledWith({
    routineId: "r-1",
    rowId: "row-1",
    scope: "ONLY_THIS",
    taskId: "t-2",
  });
});

it("SHOULD refetch on retry AND close the row menu", async () => {
  const { result } = setup();

  await act(async () => result.current.vm.onRetry());
  act(() => result.current.vm.onMenuOpen(row(result, "row-1")));
  act(() => result.current.vm.onMenuClose());

  expect(refetch).toHaveBeenCalledTimes(1);
  expect(result.current.vm.menuRowId).toBeUndefined();
});

it("SHOULD do nothing WHEN a dialog answer arrives with no write pending", () => {
  const { result } = setup();

  act(() => result.current.vm.onScopeConfirm("ALL"));
  act(() => result.current.vm.onTaskConfirm("t-2"));

  expect(unlinkMutate).not.toHaveBeenCalled();
  expect(changeMutate).not.toHaveBeenCalled();
});

it("SHOULD not load more WHEN there is no next page OR a load is running", async () => {
  const last = setup({}, { data: { ...page, nextCursor: null } });

  await act(async () => last.result.current.vm.onLoadMore());

  expect(
    jest.mocked(useCases.getRoutineExpensesUseCase.execute),
  ).not.toHaveBeenCalled();

  const busy = setup();
  let release: (value: unknown) => void = noop;

  jest
    .mocked(useCases.getRoutineExpensesUseCase.execute)
    .mockReturnValue(new Promise((resolve) => (release = resolve)) as never);
  act(() => {
    void busy.result.current.vm.onLoadMore();
  });
  await act(async () => busy.result.current.vm.onLoadMore());

  expect(
    jest.mocked(useCases.getRoutineExpensesUseCase.execute),
  ).toHaveBeenCalledTimes(1);
  await act(async () =>
    release({ categories: {}, items: [], nextCursor: null, tasks: {} }),
  );
});

it("SHOULD drop a page that arrives after the month changed", async () => {
  const { result } = setup();
  let release: (value: unknown) => void = noop;

  jest
    .mocked(useCases.getRoutineExpensesUseCase.execute)
    .mockReturnValue(new Promise((resolve) => (release = resolve)) as never);
  act(() => {
    void result.current.vm.onLoadMore();
  });
  act(() => result.current.vm.onMonthChange("2026-11"));
  await act(async () =>
    release({
      categories: {},
      items: [itemFixture({ id: "row-late" })],
      nextCursor: null,
      tasks: {},
    }),
  );

  expect(result.current.vm.rows.map((item) => item.id)).not.toContain(
    "row-late",
  );
});

it("SHOULD join the second extra page to the first one", async () => {
  const { result } = setup();
  const execute = jest.mocked(useCases.getRoutineExpensesUseCase.execute);

  execute.mockResolvedValueOnce({
    categories: {},
    items: [itemFixture({ id: "row-4" })],
    nextCursor: "next",
    tasks: {},
  });
  execute.mockResolvedValueOnce({
    categories: {},
    items: [itemFixture({ id: "row-5" })],
    nextCursor: null,
    tasks: {},
  });

  await act(async () => result.current.vm.onLoadMore());
  await act(async () => result.current.vm.onLoadMore());

  expect(result.current.vm.rows.map((item) => item.id)).toEqual([
    "row-1",
    "row-2",
    "row-3",
    "row-4",
    "row-5",
  ]);
});

function noop(): void {
  return undefined;
}
