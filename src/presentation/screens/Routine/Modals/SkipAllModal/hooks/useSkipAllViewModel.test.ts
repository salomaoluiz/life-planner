import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import {
  buildOverdue,
  overdueItem,
} from "@domain/services/routine/routineOverdueFixtures";
import { getCachedFetcherData, useMutation } from "@infrastructure/fetcher";
import invalidateRoutines from "@screens/Routine/hooks/invalidateRoutines";
import useRoutineOverdue from "@screens/Routine/hooks/useRoutineOverdue";

import useSkipAllViewModel from "./useSkipAllViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineOverdue");
jest.mock("@screens/Routine/hooks/invalidateRoutines", () => jest.fn());
jest.mock("@application/useCases", () => ({
  useCases: {
    skipTaskMarksBatchUseCase: { execute: jest.fn(), uniqueName: "skipBatch" },
  },
}));
jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

const mutate = jest.fn();
const overdue = buildOverdue({
  missed: [
    overdueItem("dishes", "2026-12-21", { name: "Dishes", state: "MISSED" }),
  ],
  overdue: [overdueItem("dishes", "2026-12-23", { name: "Dishes" })],
});

function setup(mutation: Record<string, unknown> = {}, cached = true) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    dueDates: "2026-12-23,2026-12-21",
    taskId: "dishes",
  });
  jest.mocked(getCachedFetcherData).mockReturnValue(cached ? [overdue] : []);
  jest.mocked(useRoutineOverdue).mockReturnValue({
    data: cached ? undefined : overdue,
    isFetching: false,
  } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => useSkipAllViewModel());
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the dates oldest first, all selected, with their state AND the task name", () => {
  const { result } = setup();

  expect(result.current.rows.map((row) => row.dueDate)).toEqual([
    "2026-12-21",
    "2026-12-23",
  ]);
  expect(result.current.rows.every((row) => row.checked)).toBe(true);
  expect(result.current.rows[0].state).toBe("routines.skipAll.state.missed");
  expect(result.current.rows[1].state).toBe("routines.skipAll.state.overdue");
  expect(result.current.taskName).toBe("Dishes");
  expect(result.current.submitLabel).toContain("routines.skipAll.confirm");
  expect(result.current.submitLabel).toContain('"count":2');
  expect(useRoutineOverdue).toHaveBeenCalledWith({ enabled: false });
});

it("SHOULD read the overdue WHEN it is not cached (a deep link)", () => {
  const { result } = setup({}, false);

  expect(useRoutineOverdue).toHaveBeenCalledWith({ enabled: true });
  expect(result.current.taskName).toBe("Dishes");
});

it("SHOULD toggle a date AND disable the confirm WHEN none is left", () => {
  const { result } = setup();

  act(() => result.current.onToggle("2026-12-21"));
  expect(result.current.rows[0].checked).toBe(false);
  expect(result.current.canSubmit).toBe(true);

  act(() => result.current.onToggle("2026-12-23"));
  expect(result.current.canSubmit).toBe(false);

  result.current.onSubmit();
  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD send the selected dates with the reason chip AND the trimmed text", () => {
  const { result } = setup();

  act(() => result.current.onReasonChange(["TRAVELING"]));
  act(() => result.current.onTextChange("  away  "));
  act(() => result.current.onToggle("2026-12-23"));
  act(() => result.current.onSubmit());

  expect(mutate).toHaveBeenCalledWith({
    dueDates: ["2026-12-21"],
    skipReason: "away",
    skipReasonKey: "TRAVELING",
  });
});

it("SHOULD clear the reason chip WHEN it is chosen twice AND cap the text at 200", () => {
  const { result } = setup();

  act(() => result.current.onReasonChange(["NO_TIME"]));
  act(() => result.current.onReasonChange(["NO_TIME"]));
  expect(result.current.reasonKey).toBeUndefined();

  act(() => result.current.onTextChange("x".repeat(250)));
  expect(result.current.text).toHaveLength(200);
});

it("SHOULD refresh the lists AND close WHEN it worked", () => {
  setup({ status: "success" });

  expect(invalidateRoutines).toHaveBeenCalled();
  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD show the stale message AND refresh WHEN a date is no longer allowed", () => {
  const { result } = setup({
    error: new RoutineRefused("MARK_NOT_ALLOWED", {}, "MARKED"),
  });

  expect(result.current.errorKey).toBe("routines.errors.MARK_NOT_ALLOWED");
  expect(invalidateRoutines).toHaveBeenCalled();
  expect(modalNavigation.closeModal).not.toHaveBeenCalled();
});

it("SHOULD check a date again WHEN it is toggled twice", () => {
  const { result } = setup();

  act(() => result.current.onToggle("2026-12-21"));
  act(() => result.current.onToggle("2026-12-21"));

  expect(result.current.rows[0].checked).toBe(true);
});

it("SHOULD send no reason WHEN the note is blank", () => {
  const { result } = setup();

  act(() => result.current.onTextChange("   "));
  act(() => result.current.onSubmit());

  expect(mutate).toHaveBeenCalledWith({
    dueDates: ["2026-12-21", "2026-12-23"],
    skipReason: undefined,
    skipReasonKey: undefined,
  });
});

it("SHOULD be empty WHEN the route has no params", () => {
  jest.mocked(useLocalSearchParams).mockReturnValue({});
  jest.mocked(getCachedFetcherData).mockReturnValue([]);
  jest
    .mocked(useRoutineOverdue)
    .mockReturnValue({ data: undefined, isFetching: false } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
  } as never);

  const { result } = renderHook(() => useSkipAllViewModel());

  expect(result.current.rows).toEqual([]);
  expect(result.current.taskName).toBe("");
  expect(result.current.canSubmit).toBe(false);
});

it("SHOULD run the skip batch use case for the task of the route", async () => {
  setup();
  const { fetch } = jest.mocked(useMutation).mock.calls[0][0] as unknown as {
    fetch: (input: unknown) => Promise<unknown>;
  };

  await fetch({ dueDates: ["2026-12-21"], skipReasonKey: "NO_TIME" });

  expect(useCases.skipTaskMarksBatchUseCase.execute).toHaveBeenCalledWith({
    dueDates: ["2026-12-21"],
    skipReasonKey: "NO_TIME",
    taskId: "dishes",
  });
});
