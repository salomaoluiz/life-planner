import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";
import routineTestIds from "@screens/Routine/testIds";

import GoalEntryModal from "./";
import { GoalEntryVM, useGoalEntryViewModel } from "./hooks";

jest.mock("./hooks");

const ids = routineTestIds.goal;
const base = {
  amountError: undefined,
  amountText: "",
  barPct: 63,
  canLog: true,
  chips: [
    { amount: 1, label: "+1" },
    { amount: 2, label: "+2" },
    { amount: 3, label: "+3" },
    { amount: 5, label: "+5" },
  ],
  dayPills: [
    { date: "2026-12-24", label: "Today" },
    { date: "2026-12-23", label: "Yesterday" },
  ],
  done: false,
  entries: [
    { amount: 2, id: "e-1", label: "+2 glasses", time: "08:10" },
    { amount: 3, id: "e-2", label: "+3 glasses", time: "10:40" },
  ],
  errorKey: undefined,
  failed: false,
  integerOnly: true,
  isLoading: false,
  onAddChip: jest.fn(),
  onAmountChange: jest.fn(),
  onClose: jest.fn(),
  onDayChange: jest.fn(),
  online: true,
  onRemove: jest.fn(),
  onRetry: jest.fn(),
  onSubmit: jest.fn(),
  selectedDate: "2026-12-24",
  submitDisabled: true,
  subtitle: "Goal: 8 glasses a day",
  taskName: "Water",
  total: "5 of 8 glasses",
  unit: "glasses",
  unitLabel: "glasses",
  unitWord: "Glasses",
  view: { day: {} },
} as unknown as GoalEntryVM;

function setup(overrides: Partial<GoalEntryVM> = {}) {
  jest.mocked(useGoalEntryViewModel).mockReturnValue({ ...base, ...overrides });

  return render(<GoalEntryModal />);
}

beforeEach(() => jest.clearAllMocks());

describe.each([
  ["wide", true],
  ["compact", false],
])("GoalEntryModal (%s)", (_name, wide) => {
  beforeEach(() => {
    jest
      .spyOn(theme, "useBreakpoint")
      .mockReturnValue(wide ? "expanded" : "compact");
  });

  it("SHOULD list the entries AND the total of the day", () => {
    setup();

    expect(screen.getByTestId(ids.modal)).toBeOnTheScreen();
    expect(screen.getByText("+2 glasses")).toBeOnTheScreen();
    expect(screen.getByText("5 of 8 glasses")).toBeOnTheScreen();
  });

  it("SHOULD log a chip at once", () => {
    const vm = setup();

    fireEvent.press(screen.getByTestId(ids.modalChip(1)));

    expect(base.onAddChip).toHaveBeenCalledWith(2);
    expect(vm).toBeDefined();
  });

  it("SHOULD delete an entry", () => {
    setup();

    fireEvent.press(screen.getByTestId(ids.modalEntryDelete("e-2")));

    expect(base.onRemove).toHaveBeenCalledWith("e-2", 3);
  });

  it("SHOULD pick another day", () => {
    setup();

    fireEvent.press(screen.getByTestId(ids.modalDay("2026-12-23")));

    expect(base.onDayChange).toHaveBeenCalledWith("2026-12-23");
  });

  it("SHOULD show the inline error of the amount", () => {
    setup({
      amountError: "Glasses accept whole numbers only.",
      amountText: "1.5",
    });

    expect(
      screen.getByText("Glasses accept whole numbers only."),
    ).toBeOnTheScreen();
  });

  it("SHOULD show the retry when the read failed", () => {
    setup({ errorKey: "routines.errors.generic", view: undefined });

    expect(screen.getByText("routines.errors.generic")).toBeOnTheScreen();
  });
});

it("SHOULD log the typed amount from the footer on the wide layout", () => {
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
  setup({ amountText: "2", submitDisabled: false });

  fireEvent.press(screen.getByTestId(ids.modalSubmit));

  expect(base.onSubmit).toHaveBeenCalledTimes(1);
});
