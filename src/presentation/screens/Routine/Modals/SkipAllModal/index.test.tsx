import { fireEvent, render, screen } from "@tests";

import SkipAllModal from "./";
import { SkipAllVM, useSkipAllViewModel } from "./hooks";

jest.mock("./hooks");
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

function setBreakpoint(value: "compact" | "expanded") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(breakpoint: "compact" | "expanded", overrides = {}) {
  setBreakpoint(breakpoint);

  const vm = {
    canSubmit: true,
    counter: "0/200",
    dateLabel: "Occurrences · 2 of 2",
    errorKey: undefined,
    isLoading: false,
    isSaving: false,
    onCancel: jest.fn(),
    onReasonChange: jest.fn(),
    onSubmit: jest.fn(),
    onTextChange: jest.fn(),
    onToggle: jest.fn(),
    reasonKey: undefined,
    reasons: [
      { key: "NO_TIME", label: "No time" },
      { key: "TRAVELING", label: "Traveling" },
    ],
    rows: [
      { checked: true, date: "Mon 21", dueDate: "2026-12-21", state: "Missed" },
      {
        checked: true,
        date: "Wed 23",
        dueDate: "2026-12-23",
        state: "Overdue",
      },
    ],
    submitLabel: "Skip 2",
    taskName: "Dishes",
    text: "",
    title: 'Skip all of "Dishes"',
    ...overrides,
  } as unknown as SkipAllVM;

  jest.mocked(useSkipAllViewModel).mockReturnValue(vm);
  render(<SkipAllModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it.each(["expanded", "compact"] as const)(
  "SHOULD render the dates, the reasons, the note AND the actions on %s",
  (breakpoint) => {
    const vm = setup(breakpoint);

    expect(screen.getByTestId("routines.skipAll.modal")).toBeTruthy();
    expect(screen.getByTestId("routines.skipAll.date.2026-12-21")).toBeTruthy();
    expect(screen.getByTestId("routines.skipAll.reason")).toBeTruthy();
    expect(
      screen.getByTestId("routines.skipAll.reason.TRAVELING"),
    ).toBeTruthy();
    expect(screen.getByTestId("routines.skipAll.note")).toBeTruthy();

    fireEvent.press(screen.getByTestId("routines.skipAll.date.2026-12-21"));
    fireEvent.press(screen.getByTestId("routines.skipAll.confirm"));
    fireEvent.press(screen.getByTestId("routines.skipAll.cancel"));

    expect(vm.onToggle).toHaveBeenCalledWith("2026-12-21");
    expect(vm.onSubmit).toHaveBeenCalledTimes(1);
    expect(vm.onCancel).toHaveBeenCalledTimes(1);
  },
);

it("SHOULD show the error AND disable the confirm WHEN no date is left", () => {
  const vm = setup("expanded", {
    canSubmit: false,
    errorKey: "routines.errors.MARK_NOT_ALLOWED",
  });

  expect(screen.getByTestId("routines.skipAll.error")).toBeTruthy();

  fireEvent.press(screen.getByTestId("routines.skipAll.confirm"));

  expect(vm.onSubmit).not.toHaveBeenCalled();
});

it("SHOULD show a skeleton instead of the dates WHEN the read is loading", () => {
  setup("expanded", { isLoading: true, rows: [] });

  expect(screen.queryByTestId("routines.skipAll.date.2026-12-21")).toBeNull();
  expect(screen.getByTestId("routines.skipAll.modal")).toBeTruthy();
});

it("SHOULD keep the chosen reason chip selected", () => {
  setup("compact", { reasonKey: "TRAVELING" });

  expect(screen.getByTestId("routines.skipAll.reason.TRAVELING")).toBeTruthy();
});
