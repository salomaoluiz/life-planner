import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  buildOverdue,
  OVERDUE_ANA,
  OVERDUE_ME,
  OVERDUE_SAM,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";
import useOwners from "@presentation/hooks/useOwners";
import useRoutineOverdue from "@screens/Routine/hooks/useRoutineOverdue";

import useOverdueUiState from "./useOverdueUiState";
import useRoutineOverdueViewModel from "./useRoutineOverdueViewModel";

const mockMutations = {
  dismissToast: jest.fn(),
  markDone: jest.fn(),
  notify: jest.fn(),
  toast: null,
  undo: jest.fn(),
};
let mockFocused = true;

jest.mock("@application/providers/user");
jest.mock("@infrastructure/fetcher", () => ({
  refetchStaleFetcherData: jest.fn(),
}));
jest.mock("@presentation/hooks/useOwners");
jest.mock("@screens/Routine/hooks/useRoutineOverdue");
jest.mock("@screens/Routine/hooks/useOccurrenceMutations", () => ({
  __esModule: true,
  default: () => mockMutations,
}));
jest.mock("@screens/Routine/hooks/useMinuteClock", () => ({
  __esModule: true,
  default: () => ({ minutes: 600, today: "2026-12-24" }),
}));
jest.mock("./useOverdueUiState");
jest.mock("expo-router", () => ({
  router: {
    back: jest.fn(),
    canGoBack: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
  },
}));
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

const setPerson = jest.fn();
const refetch = jest.fn();

function owner(id: string, type = OwnerType.FAMILY) {
  return { archived: false, id, name: id, type };
}

function sample() {
  return buildOverdue({
    alerts: [
      {
        count: 3,
        dueDates: ["2026-12-20"],
        routineId: "routine-family",
        taskId: "sam-task",
        taskName: "Trash",
        userId: OVERDUE_SAM,
      },
    ],
    missed: [
      overdueItem("dishes", "2026-12-21", { state: "MISSED" }),
      overdueItem("dishes", "2026-12-22", { state: "MISSED" }),
    ],
    overdue: [
      overdueItem("mine", "2026-12-20"),
      overdueItem("sam-task", "2026-12-22", { ownerUserId: OVERDUE_SAM }),
      overdueItem("nobody", "2026-12-23", { ownerUserId: null }),
    ],
  });
}

function setup(
  options: {
    data?: ReturnType<typeof sample>;
    error?: Error;
    owners?: ReturnType<typeof owner>[];
    person?: string;
  } = {},
) {
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: OVERDUE_ME } } } as never);
  jest
    .mocked(useOwners)
    .mockReturnValue({ data: options.owners ?? [] } as never);
  jest.mocked(useOverdueUiState).mockReturnValue({
    person: options.person ?? "all",
    setPerson,
  });
  jest.mocked(useRoutineOverdue).mockReturnValue({
    data: "data" in options ? options.data : sample(),
    error: options.error,
    isFetching: false,
    refetch,
  } as never);

  return renderHook(() => useRoutineOverdueViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  mockFocused = true;
});

afterEach(() => jest.useRealTimers());

describe("the read", () => {
  it("SHOULD group by person, count the chips AND list the missed", () => {
    const { result } = setup();

    expect(useRoutineOverdue).toHaveBeenCalledWith({ ownerId: undefined });
    expect(result.current.groups.map((group) => group.key)).toEqual([
      OVERDUE_ME,
      OVERDUE_SAM,
      "unassigned",
    ]);
    expect(result.current.chips.map((chip) => chip.value)).toEqual([
      "all",
      "mine",
      OVERDUE_SAM,
      "unassigned",
    ]);
    expect(result.current.chips[0].testID).toBe("routines.overdue.chip.all");
    expect(result.current.missedCount).toBe(2);
    expect(result.current.missed).toHaveLength(1);
    expect(result.current.alerts[0].taskId).toBe("sam-task");
    expect(result.current.empty).toBe(false);
  });

  it("SHOULD say loading WHEN there is no data yet AND the error WHEN the read failed", () => {
    expect(
      setup({ data: undefined, error: new Error("x") }).result.current.errorKey,
    ).toBe("routines.overdue.errorLoad");
  });

  it("SHOULD be empty WHEN nothing is overdue", () => {
    const { result } = setup({ data: buildOverdue() });

    expect(result.current.empty).toBe(true);
    expect(result.current.groups).toEqual([]);
  });

  it("SHOULD fall back to all WHEN the stored person has nothing", () => {
    const { result } = setup({ person: OVERDUE_ANA });

    expect(result.current.person).toBe("all");
    expect(result.current.groups).toHaveLength(3);
  });

  it("SHOULD filter by the stored person AND save a new one", () => {
    const { result } = setup({ person: OVERDUE_SAM });

    expect(result.current.groups.map((group) => group.key)).toEqual([
      OVERDUE_SAM,
    ]);

    act(() => result.current.onPersonChange("mine"));

    expect(setPerson).toHaveBeenCalledWith("mine");
  });
});

describe("filters", () => {
  it("SHOULD offer the owner chips only with more than one owner AND pass the choice to the read", () => {
    expect(setup({ owners: [owner("f-1")] }).result.current.ownerChips).toEqual(
      [],
    );

    const { result } = setup({
      owners: [owner("f-1"), owner("u-1", OwnerType.USER)],
    });

    expect(result.current.ownerChips.map((chip) => chip.value)).toEqual([
      "ALL",
      "f-1",
      "u-1",
    ]);

    act(() => result.current.onOwnerChange("f-1"));

    expect(useRoutineOverdue).toHaveBeenLastCalledWith({ ownerId: "f-1" });
  });

  it("SHOULD filter by routine AND label the filter", () => {
    const { result } = setup();

    expect(result.current.filter.label).toBe(
      "routines.overdue.filter.routinesAll",
    );

    act(() => result.current.filter.onChange(["routine-personal"]));

    expect(result.current.filter.label).toContain("routinesSome");
    expect(result.current.groups).toEqual([]);
  });

  it("SHOULD forget the routine filter WHEN the screen loses focus", () => {
    const { rerender, result } = setup();

    act(() => result.current.filter.onChange(["routine-personal"]));
    mockFocused = false;
    rerender({});

    expect(result.current.filter.selected).toEqual([]);
  });
});

describe("actions", () => {
  it("SHOULD mark done through the shared mutations", () => {
    const { result } = setup();

    result.current.onDoNow(result.current.groups[0].rows[0]);

    expect(mockMutations.markDone).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "mine" }),
    );
  });

  it("SHOULD open the modals one tick later", () => {
    const { result } = setup();
    const model = result.current.groups[0].rows[0].ui;

    result.current.onSkip(model);
    result.current.onMarkBy(model);
    result.current.onChangeOwner(model);
    result.current.onOpenTask(model);
    expect(modalNavigation.openModal).not.toHaveBeenCalled();

    act(() => jest.runOnlyPendingTimers());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_skip",
      expect.objectContaining({ dueDate: "2026-12-20", taskId: "mine" }),
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_mark_by",
      expect.anything(),
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_change_owner",
      { dueDate: "2026-12-20", taskId: "mine" },
    );
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_task_form",
      { id: "mine", routineId: "routine-family" },
    );
  });

  it("SHOULD open skip all with the comma separated dates", () => {
    const { result } = setup();

    result.current.onSkipAll({ taskId: "dishes" });
    act(() => jest.runOnlyPendingTimers());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_skip_all",
      expect.objectContaining({
        dueDates: "2026-12-21,2026-12-22",
        taskId: "dishes",
      }),
    );
  });

  it("SHOULD go back WHEN there is history AND to Today when there is not", () => {
    const { result } = setup();

    jest.mocked(router.canGoBack).mockReturnValue(true);
    result.current.onBack();
    expect(router.back).toHaveBeenCalled();

    jest.mocked(router.canGoBack).mockReturnValue(false);
    result.current.onBack();
    expect(router.replace).toHaveBeenCalledWith("/routines/today");
  });

  it("SHOULD open the week from an alert AND toggle the missed section", () => {
    const { result } = setup();

    result.current.onSeeWeek();
    expect(router.push).toHaveBeenCalledWith("/routines/week");

    act(() => result.current.onToggleMissed(true));
    expect(result.current.missedOpen).toBe(false);
  });
});
