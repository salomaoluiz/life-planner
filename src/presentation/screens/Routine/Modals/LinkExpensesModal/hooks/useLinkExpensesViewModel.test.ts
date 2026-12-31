import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { RoutineExpenseCandidate } from "@domain/entities/routine/RoutineExpenseEntities";
import { useMutation, useQuery } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { useRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";

import { routineFixture, taskFixture } from "../../../mocks/fixtures";
import useLinkExpensesViewModel from "./useLinkExpensesViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    getRoutineExpenseCandidatesUseCase: {
      execute: jest.fn(),
      uniqueName: "candidates",
    },
    linkRoutineExpensesUseCase: { execute: jest.fn(), uniqueName: "link" },
  },
}));

const mutate = jest.fn();

function candidate(
  groupId: string,
  overrides: Partial<RoutineExpenseCandidate> = {},
): RoutineExpenseCandidate {
  return {
    currency: "BRL",
    date: "2026-12-22",
    description: `Row ${groupId}`,
    groupId,
    groupType: "SINGLE",
    kind: "EXPENSE",
    projected: false,
    value: 1000,
    ...overrides,
  };
}

const firstPage = {
  categories: {},
  items: [candidate("g-2"), candidate("g-3")],
  nextCursor: "2026-12-20|g-3",
  suggestions: [candidate("g-1"), candidate("g-2")],
};

function setup(
  options: {
    link?: Record<string, unknown>;
    page?: Record<string, unknown> | undefined;
    status?: string;
  } = {},
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({ routineId: "r-1" });
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: {
      archivedTasks: [],
      item: routineFixture({ name: "Pet care" }),
      tasks: [taskFixture({ id: "t-1", name: "Bath" })],
    },
  } as never);
  jest.mocked(useQuery).mockReturnValue({
    data: "page" in options ? options.page : firstPage,
    error: null,
    isFetching: false,
    status: options.status ?? "success",
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...options.link,
  } as never);

  return renderHook(() => ({
    flash: useRoutineFlash(),
    vm: useLinkExpensesViewModel(),
  }));
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
});

afterEach(() => jest.useRealTimers());

it("SHOULD title the dialog with the routine, say whose expenses it lists AND keep the suggestions out of the list", () => {
  const { result } = setup();

  expect(result.current.vm.title).toBe(
    'routines.linkExpenses.titleNamed {"routine":"Pet care"}',
  );
  expect(result.current.vm.sheetTitle).toBe("routines.linkExpenses.title");
  expect(result.current.vm.subtitle).toBe(
    'routines.linkExpenses.subtitleFamily {"days":90}',
  );
  expect(result.current.vm.suggestions.map((row) => row.groupId)).toEqual([
    "g-1",
    "g-2",
  ]);
  expect(result.current.vm.items.map((row) => row.groupId)).toEqual(["g-3"]);
});

it("SHOULD read the first page with the last 90 days AND the search", () => {
  setup();

  expect(jest.mocked(useQuery).mock.calls[0][0].cacheKey).toEqual([
    "routines",
    "expense-candidates",
    "r-1",
    "",
    expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  ]);
});

it("SHOULD toggle a pick, total it AND label the confirm with the count", () => {
  const { result } = setup();

  act(() => result.current.vm.onToggle("SINGLE:g-1"));
  act(() => result.current.vm.onToggle("SINGLE:g-3"));

  expect(result.current.vm.selectedCount).toBe(2);
  expect(result.current.vm.total).toBe("R$20.00");
  expect(result.current.vm.confirmLabel).toBe(
    'routines.linkExpenses.confirm_other {"count":2}',
  );
  expect(result.current.vm.countText).toBe(
    'routines.linkExpenses.selectedCount_other {"count":2}',
  );

  act(() => result.current.vm.onToggle("SINGLE:g-1"));

  expect(result.current.vm.selectedCount).toBe(1);
  expect(result.current.vm.items[0].selected).toBe(true);
});

it("SHOULD write nothing WHEN nothing is picked AND send the groups WHEN confirmed, without a task for Routine only", () => {
  const { result } = setup();

  act(() => result.current.vm.onSubmit());
  expect(mutate).not.toHaveBeenCalled();

  act(() => result.current.vm.onToggle("SINGLE:g-1"));
  act(() => result.current.vm.onSubmit());

  expect(mutate).toHaveBeenCalledWith({
    items: [{ groupId: "g-1", groupType: "SINGLE" }],
  });
});

it("SHOULD send the chosen task", () => {
  const { result } = setup();

  expect(result.current.vm.taskOptions.map((option) => option.value)).toEqual([
    "none",
    "t-1",
  ]);

  act(() => result.current.vm.onToggle("SINGLE:g-1"));
  act(() => result.current.vm.onTaskChange("t-1"));
  act(() => result.current.vm.onSubmit());

  expect(mutate).toHaveBeenCalledWith({
    items: [{ groupId: "g-1", groupType: "SINGLE" }],
    taskId: "t-1",
  });
});

it("SHOULD hand the count and the moved groups to the screen below, refresh the finance lists AND close", () => {
  const { result } = setup({
    link: { data: { linked: 3, moved: 1 }, status: "success" },
  });

  expect(invalidateRoutines).toHaveBeenCalledWith({ finance: true });
  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(result.current.flash.flash).toEqual({
    count: 3,
    message: "routines.expenses.flash.linked",
    moved: 1,
  });
});

it("SHOULD list the refused groups with their reasons", () => {
  const { result } = setup({
    link: {
      error: new RoutineRefused("ROUTINE_LINK_NOT_ALLOWED", {}, undefined, [
        { groupId: "g-1", reason: "TRANSFER" },
      ]),
    },
  });

  act(() => result.current.vm.onToggle("SINGLE:g-1"));

  expect(result.current.vm.errorKey).toBe(
    "routines.errors.ROUTINE_LINK_NOT_ALLOWED",
  );
  expect(result.current.vm.refused).toEqual([
    {
      description: "Row g-1",
      key: "g-1",
      reason: "TRANSFER",
      reasonKey: "routines.linkExpenses.refusal.TRANSFER",
    },
  ]);
});

it("SHOULD show the message of another refusal AND no refused lines", () => {
  const { result } = setup({
    link: { error: new RoutineRefused("ROUTINE_ARCHIVED") },
  });

  expect(result.current.vm.errorKey).toBe("routines.errors.ROUTINE_ARCHIVED");
  expect(result.current.vm.refused).toEqual([]);
});

it("SHOULD append the next page on Load more AND stop when the cursor ends", async () => {
  const { result } = setup();

  jest
    .mocked(useCases.getRoutineExpenseCandidatesUseCase.execute)
    .mockResolvedValue({
      categories: {},
      items: [candidate("g-4")],
      nextCursor: null,
      suggestions: [],
    });

  expect(result.current.vm.hasMore).toBe(true);

  await act(async () => result.current.vm.onLoadMore());

  expect(
    jest.mocked(useCases.getRoutineExpenseCandidatesUseCase.execute),
  ).toHaveBeenCalledWith(
    expect.objectContaining({ cursor: "2026-12-20|g-3", routineId: "r-1" }),
  );
  expect(result.current.vm.items.map((row) => row.groupId)).toEqual([
    "g-3",
    "g-4",
  ]);
  expect(result.current.vm.hasMore).toBe(false);
});

it("SHOULD report a failed Load more AND keep the rows", async () => {
  const { result } = setup();

  jest
    .mocked(useCases.getRoutineExpenseCandidatesUseCase.execute)
    .mockRejectedValue(new Error("down"));

  await act(async () => result.current.vm.onLoadMore());

  expect(result.current.vm.loadError).toBe(true);
  expect(result.current.vm.items).toHaveLength(1);
});

it("SHOULD keep the picks across a new search AND drop the extra pages", async () => {
  const { result } = setup();

  act(() => result.current.vm.onToggle("SINGLE:g-1"));
  act(() => result.current.vm.onQueryChange("vet"));
  act(() => {
    jest.advanceTimersByTime(400);
  });

  expect(result.current.vm.selectedCount).toBe(1);
  expect(jest.mocked(useQuery).mock.calls.at(-1)?.[0].cacheKey[3]).toBe("vet");
});

it("SHOULD go back 90 days at a time up to the 2 year limit", () => {
  const { result } = setup();

  expect(result.current.vm.days).toBe(90);

  for (let step = 0; step < 8; step += 1) {
    act(() => result.current.vm.onExtend());
  }

  expect(result.current.vm.days).toBe(730);
  expect(result.current.vm.canExtend).toBe(false);
});

it("SHOULD show the load error WHEN the first page fails AND wait while it loads", () => {
  expect(
    setup({ page: undefined, status: "error" }).result.current.vm.loadError,
  ).toBe(true);
  expect(
    setup({ page: undefined, status: "pending" }).result.current.vm.isLoading,
  ).toBe(true);
});

it("SHOULD cancel without writing", () => {
  const { result } = setup();

  act(() => result.current.vm.onCancel());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD label a payer, an installment plan AND a group linked to another routine", () => {
  const { result } = setup({
    page: {
      ...firstPage,
      items: [
        candidate("g-5", {
          currentRoutine: { id: "r-9", name: "Garden" },
          groupType: "INSTALLMENT_PLAN",
          installmentCount: 3,
          payer: { id: "u-2", name: "Ana" },
        }),
      ],
      suggestions: [],
    },
  });
  const [row] = result.current.vm.items;

  expect(row.meta).toContain(
    'routines.linkExpenses.candidate.personal {"payer":"Ana"}',
  );
  expect(row.meta).toContain(
    'routines.linkExpenses.candidate.installments {"count":3}',
  );
  expect(row.linkedLabel).toBe(
    'routines.linkExpenses.candidate.linkedTo {"routine":"Garden"}',
  );
});

it("SHOULD not load more WHEN there is no next page OR a load is running", async () => {
  const execute = jest.mocked(
    useCases.getRoutineExpenseCandidatesUseCase.execute,
  );
  const last = setup({ page: { ...firstPage, nextCursor: null } });

  await act(async () => last.result.current.vm.onLoadMore());

  expect(execute).not.toHaveBeenCalled();

  const busy = setup();
  let release: (value: unknown) => void = noop;

  execute.mockReturnValue(
    new Promise((resolve) => (release = resolve)) as never,
  );
  act(() => {
    void busy.result.current.vm.onLoadMore();
  });
  await act(async () => busy.result.current.vm.onLoadMore());

  expect(execute).toHaveBeenCalledTimes(1);
  await act(async () =>
    release({ categories: {}, items: [], nextCursor: null, suggestions: [] }),
  );
});

it("SHOULD drop a page that arrives after the search changed", async () => {
  const { result } = setup();
  let release: (value: unknown) => void = noop;

  jest
    .mocked(useCases.getRoutineExpenseCandidatesUseCase.execute)
    .mockReturnValue(new Promise((resolve) => (release = resolve)) as never);
  act(() => {
    void result.current.vm.onLoadMore();
  });
  act(() => result.current.vm.onQueryChange("vet"));
  act(() => {
    jest.advanceTimersByTime(400);
  });
  await act(async () =>
    release({
      categories: {},
      items: [candidate("g-late")],
      nextCursor: null,
      suggestions: [],
    }),
  );

  expect(result.current.vm.items.map((row) => row.groupId)).not.toContain(
    "g-late",
  );
});

it("SHOULD join a second extra page to the first one AND ignore a toggle of an unknown row", async () => {
  const { result } = setup();
  const execute = jest.mocked(
    useCases.getRoutineExpenseCandidatesUseCase.execute,
  );

  execute.mockResolvedValueOnce({
    categories: {},
    items: [candidate("g-4")],
    nextCursor: "next",
    suggestions: [],
  });
  execute.mockResolvedValueOnce({
    categories: {},
    items: [candidate("g-5")],
    nextCursor: null,
    suggestions: [],
  });

  await act(async () => result.current.vm.onLoadMore());
  await act(async () => result.current.vm.onLoadMore());
  act(() => result.current.vm.onToggle("SINGLE:unknown"));

  expect(result.current.vm.items.map((row) => row.groupId)).toEqual([
    "g-3",
    "g-4",
    "g-5",
  ]);
  expect(result.current.vm.selectedCount).toBe(0);
});

it("SHOULD hand the candidates use case to the query AND the link use case to the mutation", async () => {
  setup();
  const query = jest.mocked(useQuery).mock.calls[0][0];
  const mutation = jest.mocked(useMutation).mock.calls[0][0];

  jest
    .mocked(useCases.getRoutineExpenseCandidatesUseCase.execute)
    .mockResolvedValue(firstPage);
  await query.fetch();
  await mutation.fetch({ items: [{ groupId: "g-1", groupType: "SINGLE" }] });

  expect(
    jest.mocked(useCases.getRoutineExpenseCandidatesUseCase.execute),
  ).toHaveBeenCalledWith(
    expect.objectContaining({ q: undefined, routineId: "r-1" }),
  );
  expect(
    jest.mocked(useCases.linkRoutineExpensesUseCase.execute),
  ).toHaveBeenCalledWith({
    items: [{ groupId: "g-1", groupType: "SINGLE" }],
    routineId: "r-1",
  });
});

function noop(): void {
  return undefined;
}
