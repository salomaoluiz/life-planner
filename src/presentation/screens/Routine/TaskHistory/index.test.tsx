import { fireEvent, render, screen } from "@tests";

import TaskHistory from "./";
import { RoutineTaskHistoryVM, useRoutineTaskHistoryViewModel } from "./hooks";
import {
  dayFixture,
  historyFixture,
  historyVm,
  markFixture,
  modelFixture,
} from "./mocks/history.mocks";

jest.mock("./hooks");
jest.mock("@screens/Routine/hooks/useOccurrenceComments", () => ({
  __esModule: true,
  default: () => ({
    data: {
      items: [
        {
          author: { id: "u-2", name: "Sam" },
          body: "Lost the leash",
          canEdit: false,
          createdAt: "2026-12-22T20:10:00.000Z",
          id: "c-1",
          mentions: [],
          unread: false,
        },
      ],
      members: [],
      names: {},
      occurrence: {},
    },
  }),
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@presentation/i18n", () => ({
  useLocaleTag: () => "en-US",
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(
  breakpoint: "compact" | "expanded",
  vm: RoutineTaskHistoryVM = historyVm(),
) {
  setBreakpoint(breakpoint);
  jest.mocked(useRoutineTaskHistoryViewModel).mockReturnValue(vm);
  render(<TaskHistory />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Wide", () => {
  it("SHOULD render the header, the four tiles, the chips, the calendar AND the side column", () => {
    setup("expanded");

    expect(screen.getByTestId("routines.history.screen")).toBeTruthy();
    expect(screen.getByTestId("routines.history.title").props.children).toBe(
      "Take out the trash",
    );
    expect(screen.getByTestId("routines.history.streak").props.children).toBe(
      "4",
    );
    expect(screen.getByTestId("routines.history.record").props.children).toBe(
      "14",
    );
    expect(screen.getByTestId("routines.history.rate").props.children).toBe(
      "92%",
    );
    expect(screen.getByTestId("routines.history.counts-tile")).toBeTruthy();
    expect(screen.getByTestId("routines.history.periods")).toBeTruthy();
    expect(screen.getByTestId("routines.history.period.30D")).toBeTruthy();
    expect(screen.getByTestId("routines.history.period.12M")).toBeTruthy();
    expect(screen.getByTestId("routines.history.day.2026-12-22")).toBeTruthy();
    expect(screen.getByTestId("routines.history.legend")).toBeTruthy();
    expect(screen.getByTestId("routines.history.doers")).toBeTruthy();
    expect(screen.getByTestId("routines.history.doer.u-1")).toBeTruthy();
    expect(screen.getByTestId("routines.history.covered")).toBeTruthy();
    expect(screen.getByTestId("routines.history.rule")).toBeTruthy();
    expect(screen.queryByTestId("routines.history.scheduleNotice")).toBeNull();
  });

  it("SHOULD change the period, the month AND the selected day from the controls", () => {
    const vm = setup("expanded");

    fireEvent.press(screen.getByTestId("routines.history.period.90D"));
    fireEvent.press(screen.getByTestId("routines.history.month.prev"));
    fireEvent.press(screen.getByTestId("routines.history.day.2026-12-19"));
    fireEvent.press(screen.getByTestId("routines.history.edit"));
    fireEvent.press(screen.getByTestId("routines.history.back"));

    expect(vm.onPeriod).toHaveBeenCalledWith("90D");
    expect(vm.onPrevMonth).toHaveBeenCalled();
    expect(vm.onSelect).toHaveBeenCalledWith("2026-12-19");
    expect(vm.onEdit).toHaveBeenCalled();
    expect(vm.onBack).toHaveBeenCalled();
  });

  it("SHOULD disable the next arrow at the last month AND not select a day that is not due", () => {
    const vm = setup("expanded");

    fireEvent.press(screen.getByTestId("routines.history.month.next"));
    fireEvent.press(screen.getByTestId("routines.history.day.2026-12-02"));

    expect(vm.onNextMonth).not.toHaveBeenCalled();
    expect(vm.onSelect).not.toHaveBeenCalled();
  });

  it("SHOULD show the newest closed day in the card with Undo", () => {
    const vm = setup("expanded");

    expect(screen.getByTestId("routines.history.dayDetail")).toBeTruthy();
    expect(screen.queryByTestId("routines.history.dayDetail.close")).toBeNull();

    fireEvent.press(screen.getByTestId("routines.history.dayDetail.undo"));

    expect(vm.onUndo).toHaveBeenCalledWith("2026-12-22");
  });

  it("SHOULD offer Mark done AND Skip on an overdue day", () => {
    const base = historyVm();
    const model = modelFixture();
    const vm = setup(
      "expanded",
      historyVm({
        ...base,
        detailDefault: model.dayDetail("2026-12-23"),
        selectedDefault: "2026-12-23",
      }),
    );

    fireEvent.press(screen.getByTestId("routines.history.dayDetail.markDone"));
    fireEvent.press(screen.getByTestId("routines.history.dayDetail.skip"));

    expect(vm.onMarkDone).toHaveBeenCalledWith("2026-12-23");
    expect(vm.onSkip).toHaveBeenCalledWith("2026-12-23");
    expect(screen.queryByTestId("routines.history.dayDetail.undo")).toBeNull();
  });

  it("SHOULD show the schedule notice AND the empty note WHEN they apply", () => {
    const stats = historyFixture().stats!;

    setup(
      "expanded",
      historyVm(
        {},
        {
          stats: { ...stats, closedInLookback: 0 },
          task: { ...historyFixture().task, scheduleChangedOn: "2026-12-10" },
        },
      ),
    );

    expect(screen.getByTestId("routines.history.scheduleNotice")).toBeTruthy();
    expect(screen.getByTestId("routines.history.empty")).toBeTruthy();
  });

  it("SHOULD hide Edit task AND tag an archived task as read only", () => {
    setup(
      "expanded",
      historyVm(
        {},
        {
          task: {
            ...historyFixture().task,
            archivedAt: "2026-12-01T00:00:00Z",
            archivedOn: "2026-12-01",
          },
        },
      ),
    );

    expect(screen.queryByTestId("routines.history.edit")).toBeNull();
    expect(screen.getByTestId("routines.history.archived")).toBeTruthy();
  });

  it("SHOULD hide the numbers AND Who did it for a ONCE task", () => {
    setup(
      "expanded",
      historyVm({}, { days: [dayFixture("2026-12-30")], stats: null }),
    );

    expect(screen.queryByTestId("routines.history.streak")).toBeNull();
    expect(screen.queryByTestId("routines.history.doers")).toBeNull();
    expect(
      screen.getByTestId("routines.history.onceStatus").props.children,
    ).toBe("Planned for Dec 30");
  });

  it("SHOULD show no Who did it for a personal routine", () => {
    setup(
      "expanded",
      historyVm(
        {},
        {
          stats: {
            ...historyFixture().stats!,
            coveredCount: null,
            doers: null,
          },
        },
      ),
    );

    expect(screen.queryByTestId("routines.history.doers")).toBeNull();
  });

  it("SHOULD show the error with retry AND the loading skeleton", () => {
    const vm = setup(
      "expanded",
      historyVm({ errorKey: "routines.history.error", model: undefined }),
    );

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(screen.getByTestId("routines.history.error")).toBeTruthy();
    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show the skeleton WHILE loading", () => {
    setup("expanded", historyVm({ isLoading: true, model: undefined }));

    expect(screen.getByTestId("routines.history.loading")).toBeTruthy();
  });
});

describe("Compact", () => {
  it("SHOULD render the 2x2 numbers, the calendar AND no Edit button", () => {
    setup("compact");

    expect(screen.getByTestId("routines.history.streak")).toBeTruthy();
    expect(screen.getByTestId("routines.history.rate")).toBeTruthy();
    expect(screen.getByTestId("routines.history.calendar")).toBeTruthy();
    expect(screen.getByTestId("routines.history.doers")).toBeTruthy();
    expect(screen.queryByTestId("routines.history.edit")).toBeNull();
    expect(screen.queryByTestId("routines.history.dayDetail")).toBeNull();
  });

  it("SHOULD show the schedule notice only WHEN the schedule changed", () => {
    setup(
      "compact",
      historyVm(
        {},
        { task: { ...historyFixture().task, scheduleChangedOn: "2026-12-10" } },
      ),
    );

    expect(screen.getByTestId("routines.history.scheduleNotice")).toBeTruthy();
  });

  it("SHOULD open the day in a sheet with Undo AND Close", () => {
    const model = modelFixture();
    const vm = setup(
      "compact",
      historyVm({
        detail: model.dayDetail("2026-12-22"),
        selected: "2026-12-22",
      }),
    );

    expect(screen.getByTestId("routines.history.dayDetail")).toBeTruthy();

    fireEvent.press(screen.getByTestId("routines.history.dayDetail.undo"));
    fireEvent.press(screen.getByTestId("routines.history.dayDetail.close"));

    expect(vm.onUndo).toHaveBeenCalledWith("2026-12-22");
    expect(vm.onCloseDay).toHaveBeenCalled();
  });

  it("SHOULD offer no action on a missed day outside the window", () => {
    const model = modelFixture();

    setup(
      "compact",
      historyVm({
        detail: model.dayDetail("2026-12-21"),
        selected: "2026-12-21",
      }),
    );

    expect(screen.getByTestId("routines.history.dayDetail.close")).toBeTruthy();
    expect(
      screen.queryByTestId("routines.history.dayDetail.markDone"),
    ).toBeNull();
    expect(screen.queryByTestId("routines.history.dayDetail.skip")).toBeNull();
  });

  it("SHOULD show a done mark of someone else in the sheet without Undo for a read only task", () => {
    const model = modelFixture({
      days: [
        dayFixture("2026-12-22", {
          actions: ["UNDO"],
          mark: markFixture(),
          state: "DONE",
        }),
      ],
      routine: { ...historyFixture().routine, readOnly: true },
    });

    setup(
      "compact",
      historyVm({
        detail: model.dayDetail("2026-12-22"),
        model,
        selected: "2026-12-22",
      }),
    );

    expect(screen.queryByTestId("routines.history.dayDetail.undo")).toBeNull();
  });
});

describe("the branches of both views", () => {
  it("SHOULD show the action error WHEN a write failed on the web AND on the phone", () => {
    setup("expanded", historyVm({ actionError: "routines.today.toastError" }));
    expect(screen.getByText("routines.today.toastError")).toBeTruthy();
  });

  it("SHOULD show the action error, the archived tag AND the empty note on the phone", () => {
    const stats = historyFixture().stats!;

    setup(
      "compact",
      historyVm(
        { actionError: "routines.today.toastError" },
        {
          stats: { ...stats, closedInLookback: 0 },
          task: {
            ...historyFixture().task,
            archivedAt: "2026-12-01T00:00:00Z",
            archivedOn: "2026-12-01",
          },
        },
      ),
    );

    expect(screen.getByText("routines.today.toastError")).toBeTruthy();
    expect(screen.getByTestId("routines.history.archived")).toBeTruthy();
    expect(screen.getByTestId("routines.history.empty")).toBeTruthy();
  });

  it("SHOULD show the status line of a ONCE task on the phone AND hide the rule", () => {
    setup(
      "compact",
      historyVm({}, { days: [dayFixture("2026-12-30")], stats: null }),
    );

    expect(
      screen.getByTestId("routines.history.onceStatus").props.children,
    ).toBe("Planned for Dec 30");
    expect(screen.queryByTestId("routines.history.rule")).toBeNull();
  });

  it("SHOULD render the phone while loading without a model", () => {
    setup("compact", historyVm({ isLoading: true, model: undefined }));

    expect(screen.getByTestId("routines.history.loading")).toBeTruthy();
    expect(screen.queryByTestId("routines.history.streak")).toBeNull();
  });

  it("SHOULD fall back to an empty line WHEN a ONCE task has no status text", () => {
    const vm = historyVm({}, { days: [dayFixture("2026-12-30")], stats: null });

    jest.spyOn(vm.model!, "onceStatus", "get").mockReturnValue(null);
    setup("expanded", vm);

    expect(
      screen.getByTestId("routines.history.onceStatus").props.children,
    ).toBe("");
  });
});

describe("comments (spec 190)", () => {
  function withComments() {
    const base = historyVm();
    const date = base.selectedDefault as string;

    return historyVm(
      {},
      {
        days: base.model!.history.days.map((day) =>
          day.date === date
            ? { ...day, comments: { count: 4, unread: true } }
            : day,
        ),
      },
    );
  }

  it("SHOULD mark a day with comments, list them AND open the conversation", () => {
    const vm = withComments();

    setup("expanded", vm);

    expect(
      screen.getByTestId(`routines.history.day.${vm.selectedDefault}.comments`),
    ).toBeTruthy();
    expect(
      screen.getByTestId("routines.history.dayDetail.comment.c-1"),
    ).toBeTruthy();

    fireEvent.press(
      screen.getByTestId("routines.history.dayDetail.commentsAll"),
    );
    fireEvent.press(
      screen.getByTestId("routines.history.dayDetail.commentsOpen"),
    );

    expect(vm.onOpenComments).toHaveBeenCalledTimes(2);
    expect(vm.onOpenComments).toHaveBeenCalledWith(vm.selectedDefault);
  });

  it("SHOULD offer Open comments on a day without any AND no See all", () => {
    setup("expanded");

    expect(
      screen.getByTestId("routines.history.dayDetail.commentsOpen"),
    ).toBeTruthy();
    expect(
      screen.queryByTestId("routines.history.dayDetail.commentsAll"),
    ).toBeNull();
  });
});
