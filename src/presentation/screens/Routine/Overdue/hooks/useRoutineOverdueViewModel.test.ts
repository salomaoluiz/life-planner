import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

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
    setParams: jest.fn(),
  },
  useLocalSearchParams: jest.fn(() => ({})),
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
    profile?: boolean;
  } = {},
) {
  jest.mocked(useUser).mockReturnValue({
    data:
      options.profile === false ? undefined : { profile: { id: OVERDUE_ME } },
  } as never);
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

  it("SHOULD open the history of the task one tick later (spec 182)", () => {
    const { result } = setup();
    const model = result.current.groups[0].rows[0].ui;

    result.current.onViewHistory(model);
    expect(router.push).not.toHaveBeenCalled();

    act(() => jest.runOnlyPendingTimers());

    expect(router.push).toHaveBeenCalledWith("/routines/tasks/mine/history");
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

describe("more of the read AND the actions", () => {
  it("SHOULD be empty of rows WHEN there is no data yet, with no profile either", () => {
    const { result } = setup({ data: undefined, profile: false });

    expect(result.current.meId).toBe("");
    expect(result.current.alerts).toEqual([]);
    expect(result.current.groups).toEqual([]);
    expect(result.current.missed).toEqual([]);
    expect(result.current.missedCount).toBe(0);
    expect(result.current.person).toBe("all");
    expect(result.current.filter.options).toEqual([]);
    expect(result.current.today).toBe("2026-12-24");
    expect(result.current.empty).toBe(false);
  });

  it("SHOULD list the live families first, by name, then the personal owner", () => {
    const { result } = setup({
      owners: [
        owner("z-fam"),
        { ...owner("archived"), archived: true },
        owner("a-fam"),
        owner("u-1", OwnerType.USER),
      ],
    });

    expect(result.current.ownerChips.map((chip) => chip.value)).toEqual([
      "ALL",
      "a-fam",
      "z-fam",
      "archived",
      "u-1",
    ]);
  });

  it("SHOULD omit the personal chip WHEN the owners are only families", () => {
    const { result } = setup({ owners: [owner("f-1"), owner("f-2")] });

    expect(result.current.ownerChips.map((chip) => chip.value)).toEqual([
      "ALL",
      "f-1",
      "f-2",
    ]);
  });

  it("SHOULD open, apply AND close the routine filter AND list its options", () => {
    const { result } = setup();

    expect(result.current.filter.options.map((option) => option.value)).toEqual(
      ["routine-family", "routine-personal"],
    );

    act(() => result.current.filter.onOpen());
    expect(result.current.filter.open).toBe(true);
    act(() => result.current.filter.onApply());
    expect(result.current.filter.open).toBe(false);
    act(() => result.current.filter.onOpen());
    act(() => result.current.filter.onClose());
    expect(result.current.filter.open).toBe(false);
  });

  it("SHOULD flag the filter WHEN a routine is chosen", () => {
    const { result } = setup();

    expect(result.current.hasFilter).toBe(false);

    act(() => result.current.filter.onChange(["routine-family"]));

    expect(result.current.hasFilter).toBe(true);
  });

  it("SHOULD mark a missed date done through the shared mutations", () => {
    const { result } = setup();

    result.current.onMarkDoneMissed(result.current.missed[0].items[0]);

    expect(mockMutations.markDone).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "dishes" }),
    );
  });

  it("SHOULD open the task of an alert WHEN the read has it AND do nothing WHEN it does not", () => {
    const { result } = setup();
    const alert = result.current.alerts[0];

    result.current.onOpenAlertTask(alert);
    result.current.onOpenAlertTask({ ...alert, taskId: "unknown" });
    act(() => jest.runOnlyPendingTimers());

    expect(modalNavigation.openModal).toHaveBeenCalledTimes(1);
    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_task_form",
      { id: "sam-task", routineId: "routine-family" },
    );
  });

  it("SHOULD read again on retry", async () => {
    const { result } = setup();

    await result.current.onRetry();

    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("SHOULD open skip all with no dates AND no owner WHEN the task is not in the read", () => {
    const { result } = setup();

    result.current.onSkipAll({ taskId: "ghost" });
    act(() => jest.runOnlyPendingTimers());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_skip_all",
      {
        dueDates: "",
        ownerId: undefined,
        routineId: undefined,
        taskId: "ghost",
      },
    );
  });
});

describe("the person param (spec 180)", () => {
  it("SHOULD select the chip of the person AND clear the param", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ person: OVERDUE_SAM } as never);

    setup();

    expect(setPerson).toHaveBeenCalledWith(OVERDUE_SAM);
    expect(router.setParams).toHaveBeenCalledWith({ person: undefined });
  });

  it("SHOULD show All WHEN the person is unknown, without touching the stored chip", () => {
    jest
      .mocked(useLocalSearchParams)
      .mockReturnValue({ person: "someone-else" } as never);

    const { result } = setup({ person: OVERDUE_SAM });

    expect(setPerson).not.toHaveBeenCalled();
    expect(result.current.person).toBe("all");
    expect(router.setParams).toHaveBeenCalledWith({ person: undefined });
  });

  it("SHOULD do nothing WHEN there is no param", () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({} as never);

    setup();

    expect(setPerson).not.toHaveBeenCalled();
    expect(router.setParams).not.toHaveBeenCalled();
  });
});
