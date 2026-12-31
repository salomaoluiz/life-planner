import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { routineKeys } from "@application/queryKeys/routineKeys";
import { useCases } from "@application/useCases";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  buildWeek,
  weekItem,
} from "@domain/services/routine/routineWeekFixtures";
import useOwners from "@presentation/hooks/useOwners";
import usePrefetchAdjacentMonths from "@screens/Financial/Transactions/hooks/usePrefetchAdjacentMonths";
import useRoutineWeek from "@screens/Routine/hooks/useRoutineWeek";

import { sampleWeek, VIEWER } from "../mocks/week.mocks";
import useRoutineWeekViewModel from "./useRoutineWeekViewModel";

const mockMutations = {
  dismissToast: jest.fn(),
  markDone: jest.fn(),
  notify: jest.fn(),
  toast: null,
  undo: jest.fn(),
};
const mockRequests = { cancel: jest.fn() };
let mockFocused = true;

jest.mock("@application/providers/user");
jest.mock("@infrastructure/fetcher", () => ({
  prefetchFetcherData: jest.fn(),
  refetchStaleFetcherData: jest.fn(),
}));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineWeek");
jest.mock("@screens/Routine/hooks/useOccurrenceMutations", () => ({
  __esModule: true,
  default: () => mockMutations,
}));
jest.mock("@screens/Routine/hooks/useRequestMutations", () => ({
  __esModule: true,
  default: () => mockRequests,
}));
jest.mock("@screens/Routine/hooks/useMinuteClock", () => ({
  __esModule: true,
  default: () => ({ minutes: 600, today: "2026-12-23" }),
}));
jest.mock(
  "@screens/Financial/Transactions/hooks/usePrefetchAdjacentMonths",
  () => ({ __esModule: true, default: jest.fn() }),
);
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@react-navigation/native", () => ({
  ...jest.requireActual("@react-navigation/native"),
  useIsFocused: () => mockFocused,
}));
jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

const refetch = jest.fn();

function owner(id: string, type = OwnerType.FAMILY, archived = false) {
  return { archived, id, name: id, type };
}

function setup(
  options: {
    owners?: ReturnType<typeof owner>[];
    week?: ReturnType<typeof sampleWeek> | undefined;
  } = {},
) {
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: VIEWER } } } as never);
  jest
    .mocked(useOwners)
    .mockReturnValue({ data: options.owners ?? [] } as never);
  jest.mocked(useRoutineWeek).mockReturnValue({
    data: "week" in options ? options.week : sampleWeek(),
    error: undefined,
    isFetching: false,
    refetch,
  } as never);

  return renderHook(() => useRoutineWeekViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  mockFocused = true;
});

afterEach(() => jest.useRealTimers());

describe("week navigation (FR 1)", () => {
  it("SHOULD open the current week AND label it this week", () => {
    const { result } = setup();

    expect(useRoutineWeek).toHaveBeenCalledWith({
      ownerId: undefined,
      week: undefined,
    });
    expect(result.current.week).toBe("2026-12-21");
    expect(result.current.isCurrent).toBe(true);
    expect(result.current.label).toContain("routines.week.thisWeek");
  });

  it("SHOULD move one week with the arrows AND come back with Today", () => {
    const { result } = setup();

    act(() => result.current.onPrev());
    expect(useRoutineWeek).toHaveBeenLastCalledWith({
      ownerId: undefined,
      week: "2026-12-14",
    });

    act(() => result.current.onNext());
    act(() => result.current.onNext());
    expect(useRoutineWeek).toHaveBeenLastCalledWith({
      ownerId: undefined,
      week: "2026-12-28",
    });

    act(() => result.current.onCurrent());
    expect(useRoutineWeek).toHaveBeenLastCalledWith({
      ownerId: undefined,
      week: undefined,
    });
  });

  it("SHOULD disable the arrows at 26 weeks either way", () => {
    const { result } = setup({
      week: sampleWeek({ week: "2027-06-21" }),
    });

    expect(result.current.canNext).toBe(false);
    expect(result.current.canPrev).toBe(true);
  });
});

describe("owner chips AND the routine filter (FR 2)", () => {
  it("SHOULD show no chips with one owner", () => {
    expect(
      setup({ owners: [owner("u", OwnerType.USER)] }).result.current.chips,
    ).toEqual([]);
  });

  it("SHOULD show All, the families, then Personal with more than one owner", () => {
    const { result } = setup({
      owners: [owner("u", OwnerType.USER), owner("f-b"), owner("f-a")],
    });

    expect(result.current.chips.map((chip) => chip.value)).toEqual([
      "ALL",
      "f-a",
      "f-b",
      "u",
    ]);
  });

  it("SHOULD read the week of the chosen owner", () => {
    const { result } = setup({
      owners: [owner("u", OwnerType.USER), owner("f-a")],
    });

    act(() => result.current.onOwnerChange("f-a"));

    expect(useRoutineWeek).toHaveBeenLastCalledWith({
      ownerId: "f-a",
      week: undefined,
    });
  });

  it("SHOULD filter the routines on the client AND reset when the screen loses focus", () => {
    const { rerender, result } = setup();

    expect(result.current.filter.options.map((option) => option.value)).toEqual(
      ["routine-f", "routine-g", "routine-p"],
    );
    expect(result.current.filter.label).toBe(
      "routines.week.filter.routinesAll",
    );

    act(() => result.current.filter.onChange(["routine-p"]));
    expect(result.current.filter.label).toContain("routinesSome");
    expect(result.current.grid?.rows[0].goals).toHaveLength(1);
    expect(result.current.grid?.days[2].total).toBe(0);

    mockFocused = false;
    rerender({});
    expect(result.current.filter.selected).toEqual([]);
  });

  it("SHOULD tell an empty week from a filter that hides everything", () => {
    const empty = setup({ week: buildWeek() });

    expect(empty.result.current.isEmpty).toBe(true);
    expect(empty.result.current.isFilteredEmpty).toBe(false);

    const filtered = setup();

    act(() => filtered.result.current.filter.onChange(["routine-g"]));
    expect(filtered.result.current.isEmpty).toBe(false);
    expect(filtered.result.current.isFilteredEmpty).toBe(true);
  });
});

describe("the detail AND the actions (FR 15-17)", () => {
  it("SHOULD select an item AND keep it when tapped again", () => {
    const { result } = setup();
    const chip = result.current.rows[0].cells["2026-12-23"][0];

    act(() => result.current.onSelectChip(chip));
    act(() => result.current.onSelectChip(chip));

    expect(result.current.selectedKey).toBe("dishes|2026-12-23");
    expect(result.current.detail?.name).toBe("Dishes");
  });

  it("SHOULD keep the selection across a refetch AND clear it when the item vanishes", () => {
    const first = sampleWeek();
    const { rerender, result } = setup({ week: first });
    const chip = result.current.rows[0].cells["2026-12-23"][0];

    act(() => result.current.onSelectChip(chip));
    jest.mocked(useRoutineWeek).mockReturnValue({
      data: { ...first },
      isFetching: false,
      refetch,
    } as never);
    rerender({});
    expect(result.current.detail?.name).toBe("Dishes");

    jest.mocked(useRoutineWeek).mockReturnValue({
      data: { ...first, items: first.items.slice(1) },
      isFetching: false,
      refetch,
    } as never);
    rerender({});
    expect(result.current.detail).toBeUndefined();
    expect(result.current.selectedKey).toBeUndefined();
  });

  it("SHOULD mark done and do it now through the shared mutation AND undo", () => {
    const { result } = setup();
    const item = sampleWeek().items[0];

    act(() => result.current.onAction("done", item));
    act(() => result.current.onAction("doNow", item));
    act(() => result.current.onAction("undo", item));

    expect(mockMutations.markDone).toHaveBeenCalledTimes(2);
    expect(mockMutations.undo).toHaveBeenCalledWith(item);
  });

  it("SHOULD push the modal routes inside a timeout", () => {
    const { result } = setup();
    const item = sampleWeek().items[0];

    act(() => result.current.onAction("skip", item));
    expect(modalNavigation.openModal).not.toHaveBeenCalled();

    act(() => {
      jest.runAllTimers();
    });
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_skip",
      expect.objectContaining({ dueDate: "2026-12-23", taskId: "dishes" }),
    );

    act(() => result.current.onAction("swap", item));
    act(() => result.current.onAction("pass", item));
    act(() => result.current.onAction("change", item));
    act(() => result.current.onAction("markBy", item));
    act(() => result.current.onAction("open", item));
    act(() => result.current.onAction("history", item));
    act(() => {
      jest.runAllTimers();
    });
    expect(router.push).toHaveBeenCalledWith("/routines/tasks/dishes/history");
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_swap_request",
      expect.objectContaining({ kind: "SWAP" }),
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_swap_request",
      expect.objectContaining({ kind: "PASS" }),
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_change_owner",
      expect.anything(),
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_mark_by",
      expect.anything(),
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_task_form",
      { id: "dishes", routineId: "routine-f" },
    );
  });

  it("SHOULD cancel the request of the item", () => {
    const { result } = setup();
    const item = weekItem("t", "2026-12-24", {
      request: {
        expiresAt: "2026-12-24T00:00:00Z",
        id: "req-1",
        kind: "PASS",
        nobodyLeft: false,
        refusedById: null,
        status: "OPEN",
        targetUserId: null,
      },
    });

    act(() => result.current.onAction("cancel", item));
    act(() => result.current.onAction("cancel", sampleWeek().items[0]));

    expect(mockRequests.cancel).toHaveBeenCalledTimes(1);
    expect(mockRequests.cancel).toHaveBeenCalledWith("req-1");
  });

  it("SHOULD expand a cell AND go to Routines from the empty state", () => {
    const { result } = setup();

    act(() => result.current.onToggleCell("user-a|2026-12-26"));
    expect(result.current.expanded).toEqual(["user-a|2026-12-26"]);
    act(() => result.current.onToggleCell("user-a|2026-12-26"));
    expect(result.current.expanded).toEqual([]);

    result.current.onEmptyLink();
    expect(router.push).toHaveBeenCalledWith("/routines");
  });
});

describe("the banner AND the phone (FR 16, 19)", () => {
  it("SHOULD explain the window for a week 3 weeks ago, not for this one", () => {
    expect(setup().result.current.banner).toBeUndefined();

    const old = setup({ week: sampleWeek({ week: "2026-11-30" }) });

    expect(old.result.current.banner).toContain(
      "routines.week.outOfWindow.week",
    );
  });

  it("SHOULD open the phone list at today AND at Monday in another week", () => {
    expect(setup().result.current.selectedDay).toBe("2026-12-23");
    expect(
      setup().result.current.pills.find((pill) => pill.selected)?.date,
    ).toBe("2026-12-23");

    const other = setup({
      week: sampleWeek({
        days: [
          "2026-12-28",
          "2026-12-29",
          "2026-12-30",
          "2026-12-31",
          "2027-01-01",
          "2027-01-02",
          "2027-01-03",
        ],
        week: "2026-12-28",
      }),
    });

    expect(other.result.current.selectedDay).toBe("2026-12-28");
  });

  it("SHOULD pick a day from a pill AND ask the view to scroll", () => {
    const { result } = setup();

    act(() => result.current.onSelectDay("2026-12-25"));

    expect(result.current.selectedDay).toBe("2026-12-25");
    expect(result.current.scrollNonce).toBe(1);
    expect(result.current.showScrollHint).toBe(true);
    expect(result.current.hintDays).toHaveLength(4);
  });

  it("SHOULD tone the pill dots from the day totals", () => {
    const { result } = setup();

    expect(result.current.pills.map((pill) => pill.dot)).toEqual([
      "none",
      "success",
      "neutral",
      "neutral",
      "none",
      "neutral",
      "none",
    ]);
  });

  it("SHOULD show the loading AND error states without data", () => {
    jest
      .mocked(useUser)
      .mockReturnValue({ data: { profile: { id: VIEWER } } } as never);
    jest.mocked(useOwners).mockReturnValue({ data: [] } as never);
    jest.mocked(useRoutineWeek).mockReturnValue({
      data: undefined,
      error: new Error("x"),
      isFetching: false,
      refetch,
    } as never);
    const failed = renderHook(() => useRoutineWeekViewModel());

    expect(failed.result.current.errorKey).toBe("routines.week.errorLoad");

    jest.mocked(useRoutineWeek).mockReturnValue({
      data: undefined,
      error: undefined,
      isFetching: true,
      refetch,
    } as never);
    const loading = renderHook(() => useRoutineWeekViewModel());

    expect(loading.result.current.isLoading).toBe(true);
    expect(loading.result.current.grid).toBeUndefined();
  });
});

describe("the filter, the detail AND the prefetch handlers", () => {
  it("SHOULD open, apply, close AND clear the routine filter", () => {
    const { result } = setup();

    act(() => result.current.filter.onOpen());
    expect(result.current.filter.open).toBe(true);
    act(() => result.current.filter.onChange(["routine-f"]));
    expect(result.current.filter.selected).toEqual(["routine-f"]);
    act(() => result.current.filter.onClear());
    expect(result.current.filter.selected).toEqual([]);
    act(() => result.current.filter.onApply());
    expect(result.current.filter.open).toBe(false);
    act(() => result.current.filter.onOpen());
    act(() => result.current.filter.onClose());
    expect(result.current.filter.open).toBe(false);
    act(() => result.current.filter.onChange(["routine-f"]));
    act(() => result.current.onClearFilter());
    expect(result.current.filter.selected).toEqual([]);
  });

  it("SHOULD close the detail AND retry the read", async () => {
    const { result } = setup();

    const chip = result.current.rows
      .flatMap((row) => Object.values(row.cells))
      .flat()[0];

    act(() => result.current.onSelectChip(chip));
    expect(result.current.selectedKey).toBe(chip.key);
    act(() => result.current.onCloseDetail());
    expect(result.current.selectedKey).toBeUndefined();

    await act(async () => result.current.onRetry());
    expect(refetch).toHaveBeenCalled();
  });

  it("SHOULD give the prefetch the week cache key AND read the week through the use case", async () => {
    const execute = jest
      .spyOn(useCases.getRoutineWeekUseCase, "execute")
      .mockResolvedValue(sampleWeek());

    setup();
    const args = jest.mocked(usePrefetchAdjacentMonths).mock.calls[0][0];

    expect(args.cacheKey("2026-12-21")).toEqual(
      routineKeys.week(undefined, undefined),
    );
    expect(args.cacheKey("2026-12-14")).toEqual(
      routineKeys.week("2026-12-14", undefined),
    );
    await args.fetch("2026-12-28");
    expect(execute).toHaveBeenCalledWith({
      ownerId: undefined,
      week: "2026-12-28",
    });
    execute.mockRestore();
  });

  it("SHOULD not warm a week that cannot be shifted to AND fall back without a user", () => {
    jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
    jest.mocked(useOwners).mockReturnValue({ data: undefined } as never);
    jest.mocked(useRoutineWeek).mockReturnValue({
      data: sampleWeek(),
      error: undefined,
      isFetching: false,
      refetch,
    } as never);
    const { result } = renderHook(() => useRoutineWeekViewModel());

    expect(result.current.meId).toBe("");
    expect(result.current.chips).toEqual([]);
  });

  it("SHOULD not offer the arrows at the edge of the window AND list only families without a personal owner", () => {
    const { result } = setup({
      owners: [owner("fam-b"), owner("fam-a")],
      week: sampleWeek({ week: "2026-06-22" }),
    });

    expect(result.current.canPrev).toBe(false);
    expect(result.current.chips.map((chip) => chip.id)).toEqual([
      "all",
      "fam-a",
      "fam-b",
    ]);
  });

  it("SHOULD keep the detail empty WHEN the week has not loaded", () => {
    const { result } = setup({ week: undefined });

    expect(result.current.detail).toBeUndefined();
    expect(result.current.daySections).toEqual([]);
  });
});
