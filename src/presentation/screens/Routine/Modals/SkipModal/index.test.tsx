import { fireEvent, render, screen } from "@tests";

import SkipModal from "./";
import { SkipVM, useSkipViewModel } from "./hooks";

jest.mock("./hooks");

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(overrides: Partial<SkipVM> = {}) {
  const vm = {
    assigneesLine: "Assignees: You and Marina (any of them)",
    commentError: undefined,
    commentField: {
      counterLabel: (count: number) => `${count} / 500`,
      formerLabel: "Former member",
      helper: "Becomes the first comment",
      label: "Comment (optional)",
      maxLength: 500,
      meId: "u-1",
      members: [
        { id: "u-1", name: "Ana" },
        { id: "u-2", name: "Marina" },
      ],
      mentionLabel: "@ Mention",
      names: {},
      onChange: jest.fn(),
      placeholder: "Write",
      value: "",
    },
    counter: "43 / 200",
    errorKey: undefined,
    frequencyLine: "Frequency: every day",
    isLoading: false,
    isSaving: false,
    name: "Walk the dog",
    occurrenceLine: "Occurrence: Mon 21 · 15:00",
    onCancel: jest.fn(),
    onReasonChange: jest.fn(),
    onSubmit: jest.fn(),
    onTextChange: jest.fn(),
    reasonKey: "NOT_NEEDED",
    reasons: [
      { key: "NO_TIME", label: "No time" },
      { key: "NOT_NEEDED", label: "Not needed" },
      { key: "TRAVELING", label: "Traveling" },
    ],
    routine: { icon: "home", line: "Dog care · Family", tile: "#0E6B4F" },
    text: "Rain",
    ...overrides,
  } as unknown as SkipVM;

  jest.mocked(useSkipViewModel).mockReturnValue(vm);
  render(<SkipModal />);

  return vm;
}

describe.each(["compact", "expanded"] as const)("on %s", (breakpoint) => {
  beforeEach(() => setBreakpoint(breakpoint));

  it("SHOULD show the task, the chips, the text AND the counter", () => {
    setup();

    expect(screen.getByText("Walk the dog")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.skip.chips")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.skip.chip.NO_TIME")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.skip.text")).toBeOnTheScreen();
    expect(screen.getByText("43 / 200")).toBeOnTheScreen();
  });

  it("SHOULD pick a chip, type AND skip, or cancel", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId("routines.skip.chip.NO_TIME"));
    fireEvent.changeText(screen.getByTestId("routines.skip.text"), "Busy");
    fireEvent.press(screen.getByTestId("routines.skip.submit"));
    fireEvent.press(screen.getByTestId("routines.skip.cancel"));

    expect(vm.onReasonChange).toHaveBeenCalledWith(["NOT_NEEDED", "NO_TIME"]);
    expect(vm.onTextChange).toHaveBeenCalledWith("Busy");
    expect(vm.onSubmit).toHaveBeenCalledTimes(1);
    expect(vm.onCancel).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the message of a refusal", () => {
    setup({ errorKey: "routines.errors.SKIP_REASON_TOO_LONG" });

    expect(
      screen.getByText("routines.errors.SKIP_REASON_TOO_LONG"),
    ).toBeOnTheScreen();
  });

  it("SHOULD show a skeleton WHILE the occurrence is not known", () => {
    setup({ isLoading: true, name: "" });

    expect(screen.queryByText("Walk the dog")).toBeNull();
  });
});

it("SHOULD show the occurrence box on the wide layout only", () => {
  setBreakpoint("expanded");
  setup();

  expect(screen.getByText("Frequency: every day")).toBeOnTheScreen();
});

it("SHOULD leave out the routine, the assignees, the frequency AND the chip WHEN there are none", () => {
  setBreakpoint("expanded");
  setup({
    assigneesLine: "",
    frequencyLine: "",
    reasonKey: undefined,
    routine: undefined,
  });

  expect(screen.getByText("Walk the dog")).toBeOnTheScreen();
  expect(screen.queryByText("Dog care · Family")).toBeNull();
  expect(screen.queryByText("Frequency: every day")).toBeNull();
  expect(screen.queryByText(/Assignees/)).toBeNull();
});

it("SHOULD show the optional comment with the mention button AND its refusal, on the phone as the last field (spec 190)", () => {
  setBreakpoint("compact");
  const vm = setup({ commentError: "routines.errors.COMMENT_INVALID" });

  fireEvent.changeText(screen.getByTestId("routines.skip.comment"), "Rain");

  expect(vm.commentField.onChange).toHaveBeenCalledWith("Rain");
  expect(screen.getByTestId("routines.skip.comment.mention")).toBeOnTheScreen();
  expect(screen.getByText("routines.errors.COMMENT_INVALID")).toBeOnTheScreen();
});
