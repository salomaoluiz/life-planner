import { act, renderHook } from "@testing-library/react-native";
import { router } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useUser } from "@application/providers/user";
import { useCases } from "@application/useCases";
import { refetchStaleFetcherData, useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import { setRoutineFlash } from "@screens/Routine/hooks/routineFlash";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineTaskHistory from "@screens/Routine/hooks/useRoutineTaskHistory";

import { historyFixture, ME, SAM } from "../mocks/history.mocks";
import useRoutineTaskHistoryViewModel, {
  validHistoryMonth,
} from "./useRoutineTaskHistoryViewModel";

let mockFocused = true;

jest.mock("@application/providers/user");
jest.mock("@infrastructure/fetcher", () => ({
  refetchStaleFetcherData: jest.fn(),
  useMutation: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    deleteRoutineMarkUseCase: { execute: jest.fn(), uniqueName: "delete-mark" },
    setRoutineMarkUseCase: { execute: jest.fn(), uniqueName: "set-mark" },
  },
}));
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@screens/Routine/hooks/useRoutineMembers");
jest.mock("@screens/Routine/hooks/useRoutineTaskHistory");
jest.mock("expo-router", () => ({
  router: {
    back: jest.fn(),
    canGoBack: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
  },
  useLocalSearchParams: () => ({ taskId: "t-1" }),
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
  useTranslationLocale: () => ({
    getLocale: () => ({ languageTag: "en-US" }),
  }),
}));

const undo = {
  error: null,
  isFetching: false,
  mutate: jest.fn(),
  reset: jest.fn(),
  status: "idle",
};
const markDone = {
  error: null,
  isFetching: false,
  mutate: jest.fn(),
  reset: jest.fn(),
  status: "idle",
};
const refetch = jest.fn();

function setup(
  options: { data?: ReturnType<typeof historyFixture>; error?: Error } = {},
) {
  jest
    .mocked(useUser)
    .mockReturnValue({ data: { profile: { id: ME } } } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [
      { isSelf: true, name: "Alex", userId: ME },
      { isSelf: false, name: "Sam", userId: SAM },
    ],
  });
  jest
    .mocked(useMutation)
    .mockReturnValueOnce(undo as never)
    .mockReturnValueOnce(markDone as never)
    .mockReturnValue(undo as never);
  jest.mocked(useRoutineTaskHistory).mockReturnValue({
    data: "data" in options ? options.data : historyFixture(),
    error: options.error,
    isFetching: false,
    refetch,
  } as never);

  return renderHook(() => useRoutineTaskHistoryViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  mockFocused = true;
  undo.status = "idle";
  markDone.status = "idle";
});

afterEach(() => jest.useRealTimers());

describe("the read", () => {
  it("SHOULD open on 30 days of the current month for the task of the route", () => {
    const { result } = setup();

    expect(useRoutineTaskHistory).toHaveBeenCalledWith(
      expect.objectContaining({
        month: undefined,
        period: "30D",
        taskId: "t-1",
      }),
    );
    expect(result.current.model?.title).toBe("Take out the trash");
    expect(result.current.isLoading).toBe(false);
  });

  it("SHOULD change the key WHEN a period is picked", () => {
    const { result } = setup();

    act(() => result.current.onPeriod("90D"));

    expect(useRoutineTaskHistory).toHaveBeenLastCalledWith(
      expect.objectContaining({ period: "90D" }),
    );
    expect(result.current.period).toBe("90D");
  });

  it("SHOULD step the month with the arrows AND clear the selection", () => {
    const { result } = setup();

    act(() => result.current.onSelect("2026-12-22"));
    expect(result.current.selected).toBe("2026-12-22");

    act(() => result.current.onPrevMonth());

    expect(useRoutineTaskHistory).toHaveBeenLastCalledWith(
      expect.objectContaining({ month: "2026-11" }),
    );
    expect(result.current.selected).toBeNull();

    act(() => result.current.onNextMonth());
    expect(useRoutineTaskHistory).toHaveBeenLastCalledWith(
      expect.objectContaining({ month: "2027-01" }),
    );
  });

  it("SHOULD preselect the newest closed day only for the web card", () => {
    const { result } = setup();

    expect(result.current.selected).toBeNull();
    expect(result.current.selectedDefault).toBe("2026-12-22");
    expect(result.current.detailDefault?.title).toBe(
      "routines.history.day.title.DONE",
    );
    expect(result.current.detail).toBeNull();
  });

  it("SHOULD forget a selection that is not in the month shown", () => {
    const { result } = setup();

    act(() => result.current.onSelect("2026-12-02"));

    expect(result.current.selected).toBeNull();
  });

  it("SHOULD say loading WHEN there is no data yet AND the error WHEN the read failed", () => {
    expect(setup({ data: undefined }).result.current.model).toBeUndefined();
    expect(
      setup({ data: undefined, error: new Error("x") }).result.current.errorKey,
    ).toBe("routines.history.error");
  });

  it("SHOULD retry through the query", async () => {
    const { result } = setup();

    await result.current.onRetry();

    expect(refetch).toHaveBeenCalledTimes(1);
  });
});

describe("the actions", () => {
  it("SHOULD undo AND mark done through the mark use cases", () => {
    const { result } = setup();

    act(() => result.current.onUndo("2026-12-22"));
    act(() => result.current.onMarkDone("2026-12-23"));

    expect(undo.mutate).toHaveBeenCalledWith("2026-12-22");
    expect(markDone.mutate).toHaveBeenCalledWith("2026-12-23");
  });

  it("SHOULD open the ask modal instead of writing WHEN the task asks before taking out of the stock (spec 186)", () => {
    const fixture = historyFixture();
    const { result } = setup({
      data: {
        ...fixture,
        task: {
          ...fixture.task,
          stockItems: [
            {
              description: "Dog food",
              forecastEmptyDate: null,
              itemId: "item-1",
              quantity: 0.2,
              state: "OK",
              stockQuantity: 1.2,
              timesLeft: 6,
              unit: "kilogram",
            },
          ],
          stockMode: "ASK",
        },
      },
    });

    act(() => result.current.onMarkDone("2026-12-23"));

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_mark_stock",
      expect.objectContaining({ dueDate: "2026-12-23" }),
    );
    expect(markDone.mutate).not.toHaveBeenCalled();
  });

  it("SHOULD refetch everything AND close the sheet WHEN a write succeeds", () => {
    const { rerender, result } = setup();

    act(() => result.current.onSelect("2026-12-22"));
    undo.status = "success";
    rerender({});

    expect(invalidateRoutines).toHaveBeenCalled();
    expect(result.current.selected).toBeNull();
  });

  it("SHOULD show the error toast text WHEN a write fails", () => {
    undo.error = new Error("x") as never;
    const { result } = setup();

    expect(result.current.actionError).toBe("routines.today.toastError");
    undo.error = null;
  });

  it("SHOULD open the skip modal after the sheet closed", () => {
    const { result } = setup();

    act(() => result.current.onSkip("2026-12-23"));
    expect(modalNavigation.openModal).not.toHaveBeenCalled();

    act(() => {
      jest.runAllTimers();
    });

    expect(modalNavigation.openModal).toHaveBeenCalledWith("routines_skip", {
      date: "2026-12-23",
      dueDate: "2026-12-23",
      ownerId: "f-1",
      routineId: "r-1",
      taskId: "t-1",
    });
  });

  it("SHOULD open the task form from Edit task", () => {
    const { result } = setup();

    act(() => result.current.onEdit());

    expect(modalNavigation.openModal).toHaveBeenCalledWith(
      "routines_task_form",
      {
        id: "t-1",
        routineId: "r-1",
      },
    );
  });
});

describe("the stock toast (spec 186 FR 18)", () => {
  const consumption = [
    {
      consumed: 0.2,
      description: "Dog food",
      fromExpiredLot: false,
      itemId: "i-1",
      outOfStock: false,
      remaining: 1,
      requested: 0.2,
      unit: "kilogram" as const,
    },
  ];

  it("SHOULD read the flash of the ask modal AND say what was taken out with an Undo that deletes the mark", async () => {
    jest
      .mocked(useCases.deleteRoutineMarkUseCase.execute)
      .mockResolvedValue(undefined);
    const { result } = setup();

    act(() =>
      setRoutineFlash({
        consumption,
        message: "routines.markStock.toast",
        name: "Feed",
        undo: { dueDate: "2026-12-23", taskId: "t-1" },
      }),
    );

    expect(result.current.toast).toEqual(
      expect.objectContaining({
        message: expect.stringContaining("routines.stock.toast.took"),
        stock: true,
      }),
    );

    await act(async () => result.current.toast?.undo?.());

    expect(useCases.deleteRoutineMarkUseCase.execute).toHaveBeenCalledWith({
      dueDate: "2026-12-23",
      taskId: "t-1",
    });
    expect(invalidateRoutines).toHaveBeenCalledWith({ stock: true });

    act(() => result.current.dismissToast());

    expect(result.current.toast).toBeNull();
  });

  it("SHOULD say what a mark of the screen took out of the stock", () => {
    markDone.status = "success";
    (markDone as Record<string, unknown>).data = { consumption };
    const { result } = setup();

    act(() => result.current.onMarkDone("2026-12-22"));

    expect(result.current.toast?.message).toContain(
      "routines.stock.toast.took",
    );
    delete (markDone as Record<string, unknown>).data;
  });
});

describe("back", () => {
  it("SHOULD go back WHEN there is a history AND to the routine otherwise", () => {
    const { result } = setup();

    jest.mocked(router.canGoBack).mockReturnValue(true);
    act(() => result.current.onBack());
    expect(router.back).toHaveBeenCalled();

    jest.mocked(router.canGoBack).mockReturnValue(false);
    act(() => result.current.onBack());
    expect(router.replace).toHaveBeenCalledWith("/routines/detail/r-1");
  });
});

describe("without data", () => {
  it("SHOULD go to the routines list WHEN there is no history AND nothing opens", () => {
    const { result } = setup({ data: undefined });

    jest.mocked(router.canGoBack).mockReturnValue(false);
    act(() => result.current.onBack());
    act(() => result.current.onEdit());
    act(() => result.current.onSkip("2026-12-23"));
    act(() => {
      jest.runAllTimers();
    });
    act(() => result.current.onNextMonth());
    act(() => result.current.onPrevMonth());

    expect(router.replace).toHaveBeenCalledWith("/routines");
    expect(modalNavigation.openModal).not.toHaveBeenCalled();
    expect(result.current.detail).toBeNull();
    expect(result.current.detailDefault).toBeNull();
    expect(result.current.defaultDate).toBeNull();
  });

  it("SHOULD close the day AND tolerate a missing profile AND members still loading", () => {
    const { result } = setup();

    jest.mocked(useUser).mockReturnValue({ data: undefined } as never);
    jest
      .mocked(useRoutineMembers)
      .mockReturnValue({ isLoading: true, members: [] });
    act(() => result.current.onSelect("2026-12-22"));
    act(() => result.current.onCloseDay());

    expect(result.current.selected).toBeNull();
  });
});

describe("the mutation functions", () => {
  it("SHOULD call the delete AND set mark use cases with the task AND the date", async () => {
    setup();

    const [undoCall, markCall] = jest.mocked(useMutation).mock.calls;

    await undoCall[0].fetch("2026-12-22");
    await markCall[0].fetch("2026-12-23");

    expect(useCases.deleteRoutineMarkUseCase.execute).toHaveBeenCalledWith({
      dueDate: "2026-12-22",
      taskId: "t-1",
    });
    expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledWith({
      dueDate: "2026-12-23",
      input: { status: "DONE" },
      taskId: "t-1",
    });
  });

  it("SHOULD refetch the stale data only WHEN the screen is focused", () => {
    mockFocused = false;
    setup();

    expect(refetchStaleFetcherData).not.toHaveBeenCalled();
  });
});

describe("validHistoryMonth (spec 183)", () => {
  it("SHOULD keep a month inside the 12 months AND ignore any other value", () => {
    expect(validHistoryMonth("2026-12", "2026-12-24")).toBe("2026-12");
    expect(validHistoryMonth("2025-12", "2026-12-24")).toBe("2025-12");
    expect(validHistoryMonth("2025-11", "2026-12-24")).toBeUndefined();
    expect(validHistoryMonth("2027-01", "2026-12-24")).toBeUndefined();
    expect(validHistoryMonth("2026-13", "2026-12-24")).toBeUndefined();
    expect(validHistoryMonth(undefined, "2026-12-24")).toBeUndefined();
  });
});
