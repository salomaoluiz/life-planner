import { act, renderHook } from "@testing-library/react-native";
import { useLocalSearchParams } from "expo-router";

import { modalNavigation } from "@tests/modalNavigation";

import { useCases } from "@application/useCases";
import { RoutineRefused } from "@domain/entities/errors";
import { useMutation } from "@infrastructure/fetcher";
import {
  flashText,
  useRoutineFlash,
} from "@screens/Routine/hooks/routineFlash";
import useRoutineMembers from "@screens/Routine/hooks/useRoutineMembers";
import useRoutineQuery from "@screens/Routine/hooks/useRoutineQuery";

import { routineFixture, taskFixture } from "../../../mocks/fixtures";
import useMarkDoneViewModel from "./useMarkDoneViewModel";

jest.mock("expo-router", () => ({ useLocalSearchParams: jest.fn() }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Routine/hooks/useRoutineQuery");
jest.mock("@screens/Routine/hooks/useRoutineMembers");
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
    setRoutineMarkUseCase: { execute: jest.fn(), uniqueName: "set-mark" },
  },
}));

const mutate = jest.fn();
const floatingTask = taskFixture({
  frequency: { interval: 3, kind: "INTERVAL", unit: "MONTH" },
  id: "t-1",
  name: "Clean the filter",
  scheduleMode: "FROM_LAST_DONE",
});

function setup(
  task = floatingTask,
  mutation: Record<string, unknown> = {},
  owner = routineFixture(),
) {
  jest.mocked(useLocalSearchParams).mockReturnValue({
    dueDate: "2026-11-12",
    routineId: "r-1",
    taskId: task.id,
  });
  jest.mocked(useRoutineQuery).mockReturnValue({
    data: { archivedTasks: [], item: owner, tasks: [task] },
  } as never);
  jest.mocked(useRoutineMembers).mockReturnValue({
    isLoading: false,
    members: [
      { isSelf: true, name: "Ana", userId: "u-1" },
      { isSelf: false, name: "Bia", userId: "u-2" },
    ],
  });
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "idle",
    ...mutation,
  } as never);

  return renderHook(() => ({
    flash: useRoutineFlash(),
    vm: useMarkDoneViewModel(),
  }));
}

beforeEach(() => {
  jest.useFakeTimers({
    doNotFake: ["nextTick", "queueMicrotask", "setImmediate", "setTimeout"],
    now: new Date(2026, 11, 24, 12),
  });
  jest.clearAllMocks();
});

afterEach(() => jest.useRealTimers());

it("SHOULD title the dialog with the task AND preview the next time from today (AC: 24 Mar)", () => {
  const { result } = setup();

  expect(result.current.vm.title).toBe(
    'routines.markDone.title {"name":"Clean the filter"}',
  );
  expect(result.current.vm.editableDoneOn).toBe(true);
  expect(result.current.vm.next).toBe(
    'routines.markDone.next {"date":"03/24/2027","from":"routines.markDone.nextToday"}',
  );
});

it("SHOULD preview from the day it was done WHEN it was done 4 days ago", () => {
  const { result } = setup();

  act(() => result.current.vm.onDoneOnChange("2026-12-20"));

  expect(result.current.vm.next).toBe(
    'routines.markDone.next {"date":"03/20/2027","from":"12/20/2026"}',
  );
});

it("SHOULD keep the day read-only AND say the calendar date for a calendar task", () => {
  const { result } = setup(
    taskFixture({
      frequency: { interval: 1, kind: "INTERVAL", unit: "MONTH" },
      startDate: "2026-01-15",
    }),
  );

  expect(result.current.vm.editableDoneOn).toBe(false);
  expect(result.current.vm.next).toContain("routines.markDone.nextCalendar");
});

it("SHOULD count the note AND refuse more than 200 characters", () => {
  const { result } = setup();

  act(() => result.current.vm.onNoteChange("a".repeat(201)));

  expect(result.current.vm.noteCount).toBe("201/200");
  expect(result.current.vm.noteInvalid).toBe(true);

  act(() => result.current.vm.onSubmit());

  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD refuse a day older than 7 days", () => {
  const { result } = setup();

  act(() => result.current.vm.onDoneOnChange("2026-12-10"));
  act(() => result.current.vm.onSubmit());

  expect(result.current.vm.doneOnInvalid).toBe(true);
  expect(mutate).not.toHaveBeenCalled();
});

it("SHOULD send the day, the note AND the person WHEN the routine is a family one", () => {
  const { result } = setup();

  act(() => {
    result.current.vm.onDoneOnChange("2026-12-22");
    result.current.vm.onNoteChange(" Changed the filter ");
    result.current.vm.onDoneByChange("u-2");
  });
  act(() => result.current.vm.onSubmit());

  expect(mutate).toHaveBeenCalledWith({
    doneById: "u-2",
    doneOn: "2026-12-22",
    note: "Changed the filter",
    status: "DONE",
  });
});

it("SHOULD offer the people only for a family routine, with the user first AND chosen", () => {
  const family = setup();

  expect(family.result.current.vm.isFamily).toBe(true);
  expect(family.result.current.vm.doneBy.value).toBe("u-1");
  expect(family.result.current.vm.doneBy.options.map((o) => o.value)).toEqual([
    "u-1",
    "u-2",
  ]);

  const personal = setup(
    floatingTask,
    {},
    routineFixture({ owner: { id: "u-1", name: "", type: "USER" as never } }),
  );

  act(() => personal.result.current.vm.onSubmit());

  expect(personal.result.current.vm.isFamily).toBe(false);
  expect(mutate).toHaveBeenLastCalledWith(
    expect.not.objectContaining({ doneById: expect.anything() }),
  );
});

it("SHOULD hand the Undo message to the screen below AND close WHEN the mark is written", () => {
  const { rerender, result } = setup();

  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "success",
  } as never);
  rerender({});

  expect(modalNavigation.closeModal).toHaveBeenCalled();
  expect(result.current.flash.flash).toEqual({
    message: "routines.markDone.toastDone",
    name: "Clean the filter",
    undo: { dueDate: "2026-11-12", taskId: "t-1" },
  });
  expect(
    flashText(
      result.current.flash.flash as never,
      (key, params) => `${key} ${JSON.stringify(params)}`,
    ),
  ).toBe('routines.markDone.toastDone {"name":"Clean the filter"}');
});

it("SHOULD show the refusal of the API under the form", () => {
  const { result } = setup(floatingTask, {
    error: new RoutineRefused("MARK_NOT_LATEST"),
  });

  expect(result.current.vm.errorKey).toBe("routines.errors.MARK_NOT_LATEST");
});

it("SHOULD cancel by closing the modal", () => {
  const { result } = setup();

  act(() => result.current.vm.onCancel());

  expect(modalNavigation.closeModal).toHaveBeenCalled();
});

it("SHOULD stay loading AND do nothing WHEN the task is not in the routine", () => {
  const { result } = setup();

  jest.mocked(useLocalSearchParams).mockReturnValue({ routineId: "r-1" });
  jest.mocked(useRoutineQuery).mockReturnValue({ data: undefined } as never);
  const missing = renderHook(() => useMarkDoneViewModel());

  act(() => missing.result.current.onSubmit());

  expect(missing.result.current.isLoading).toBe(true);
  expect(missing.result.current.next).toBe("");
  expect(missing.result.current.title).toBe("");
  expect(missing.result.current.taskName).toBe("");
  expect(missing.result.current.isFamily).toBe(false);
  expect(mutate).not.toHaveBeenCalled();
  expect(result.current.vm.isLoading).toBe(false);
});

it("SHOULD NOT close WHEN the mark is written but the task is gone", () => {
  setup();
  jest.mocked(useRoutineQuery).mockReturnValue({ data: undefined } as never);
  jest.mocked(useMutation).mockReturnValue({
    error: null,
    isFetching: false,
    mutate,
    status: "success",
  } as never);
  renderHook(() => useMarkDoneViewModel());

  expect(modalNavigation.closeModal).not.toHaveBeenCalled();
});

it("SHOULD use today as the open date WHEN none is given AND offer no person WHEN there are no members", () => {
  setup();
  jest.mocked(useLocalSearchParams).mockReturnValue({
    routineId: "r-1",
    taskId: "t-1",
  });
  jest
    .mocked(useRoutineMembers)
    .mockReturnValue({ isLoading: false, members: [] });
  const { result } = renderHook(() => useMarkDoneViewModel());

  expect(result.current.doneBy.value).toBe("");
  expect(result.current.next).toContain("routines.markDone.next");
});

it("SHOULD write the mark of the task with its open date through the use case", async () => {
  setup();
  const config = jest.mocked(useMutation).mock.calls[0][0] as unknown as {
    fetch: (input: unknown) => Promise<unknown>;
  };

  await config.fetch({ doneOn: "2026-12-24", status: "DONE" });

  expect(useCases.setRoutineMarkUseCase.execute).toHaveBeenCalledWith({
    dueDate: "2026-11-12",
    input: { doneOn: "2026-12-24", status: "DONE" },
    taskId: "t-1",
  });
});

describe("an ASK task with stock links (spec 186 FR 8, 18)", () => {
  const link = {
    description: "Dog food",
    forecastEmptyDate: null,
    itemId: "i-1",
    quantity: 0.2,
    state: "OK" as const,
    stockQuantity: 1.2,
    timesLeft: 6,
    unit: "kilogram" as const,
  };
  const askTask = taskFixture({
    ...floatingTask,
    stockItems: [link],
    stockMode: "ASK",
  });

  it("SHOULD show a card per link AND send the typed quantity with the mark", () => {
    const { result } = setup(askTask);

    expect(result.current.vm.stockCards).toHaveLength(1);
    expect(result.current.vm.stockCards[0]).toEqual(
      expect.objectContaining({ itemId: "i-1", text: "200", unitLabel: "g" }),
    );

    act(() => result.current.vm.onQuantityChange("i-1", "150"));
    act(() => result.current.vm.onSubmit());

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        consumption: [{ itemId: "i-1", quantity: 0.15 }],
        status: "DONE",
      }),
    );
  });

  it("SHOULD send skip for a card the user switched off", () => {
    const { result } = setup(askTask);

    act(() => result.current.vm.onToggleSkip("i-1"));
    act(() => result.current.vm.onSubmit());

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({
        consumption: [{ itemId: "i-1", skip: true }],
      }),
    );
  });

  it("SHOULD refuse a quantity the API would refuse AND say so", () => {
    const { result } = setup(askTask);

    act(() => result.current.vm.onQuantityChange("i-1", "0"));
    act(() => result.current.vm.onSubmit());

    expect(mutate).not.toHaveBeenCalled();
    expect(result.current.vm.errorKey).toBe(
      "routines.errors.STOCK_QUANTITY_INVALID",
    );
  });

  it("SHOULD hand the consumption to the screen below WHEN the mark took something out", () => {
    const { rerender, result } = setup(askTask);

    jest.mocked(useMutation).mockReturnValue({
      data: {
        consumption: [
          {
            consumed: 0.2,
            description: "Dog food",
            fromExpiredLot: false,
            itemId: "i-1",
            outOfStock: false,
            remaining: 1,
            requested: 0.2,
            unit: "kilogram",
          },
        ],
      },
      error: null,
      isFetching: false,
      mutate,
      status: "success",
    } as never);
    rerender({});

    expect(result.current.flash.flash).toEqual(
      expect.objectContaining({
        message: "routines.markStock.toast",
        undo: { dueDate: "2026-11-12", taskId: "t-1" },
      }),
    );
  });

  it("SHOULD send no consumption for an AUTO task", () => {
    const { result } = setup(
      taskFixture({ ...floatingTask, stockItems: [link], stockMode: "AUTO" }),
    );

    expect(result.current.vm.stockCards).toEqual([]);

    act(() => result.current.vm.onSubmit());

    expect(mutate).toHaveBeenCalledWith(
      expect.not.objectContaining({ consumption: expect.anything() }),
    );
  });
});
