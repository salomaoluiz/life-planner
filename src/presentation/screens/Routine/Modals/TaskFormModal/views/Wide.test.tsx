import { fireEvent, render, screen } from "@tests";

import { routineFixture } from "../../../mocks/fixtures";
import { TaskFormVM } from "../hooks";
import { defaultTaskForm } from "../models/taskFormMapping";
import Wide from "./Wide";

const mockRange = jest.fn();
const mockFrequency = jest.fn();

jest.mock("../components/DateRangeFields", () => ({
  __esModule: true,
  default: (props: unknown) => {
    mockRange(props);

    return null;
  },
}));
jest.mock("../components/FrequencyFields", () => ({
  __esModule: true,
  default: (props: unknown) => {
    mockFrequency(props);

    return null;
  },
}));

function setup(overrides: Partial<TaskFormVM> = {}, expanded = true) {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(expanded ? "expanded" : "compact");
  const vm = {
    confirmDelete: false,
    detailLine: "Next: today",
    errors: {
      dates: false,
      interval: false,
      name: false,
      notes: false,
      time: false,
      times: false,
      weekdays: false,
      weeks: false,
    },
    expensePlan: { shown: false },
    formError: undefined,
    goal: {
      amountError: null,
      changeHint: false,
      frequencyHint: false,
      labelError: false,
      personalOnly: false,
      stepError: null,
      unitChanged: false,
    },
    isEditing: false,
    isFamily: false,
    isLoading: false,
    isSaving: false,
    members: [],
    nameTaken: false,
    nextDates: { hint: "", value: "" },
    onEndChange: jest.fn(),
    onStartChange: jest.fn(),
    rangeOpen: false,
    roomChoices: [],
    roomId: null,
    routine: routineFixture({
      owner: { id: "u", name: "", type: "USER" as never },
    }),
    state: { ...defaultTaskForm("2026-12-21"), name: "Dishes" },
    stock: {
      canAdd: true,
      errorText: undefined,
      forecastLine: undefined,
      isEmpty: true,
      mode: "AUTO",
      pickable: [],
      rows: [],
    },
    summaryLine: "Every day",
    today: "2026-12-21",
    triedSave: false,
    ...overrides,
  } as unknown as TaskFormVM;

  render(<Wide vm={vm} />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD forward the picked dates AS iso days AND ignore a cleared start", () => {
  const vm = setup();
  const range = mockRange.mock.calls[0][0];
  const frequency = mockFrequency.mock.calls[0][0];
  const picked = new Date(2026, 11, 30);

  range.onEndChange(picked);
  range.onEndChange(undefined);
  range.onStartChange(picked);
  range.onStartChange(undefined);
  frequency.onOnceDateChange(picked);
  frequency.onOnceDateChange(undefined);

  expect(vm.onEndChange).toHaveBeenNthCalledWith(1, "2026-12-30");
  expect(vm.onEndChange).toHaveBeenNthCalledWith(2, "");
  expect(vm.onStartChange).toHaveBeenCalledTimes(2);
  expect(vm.onStartChange).toHaveBeenCalledWith("2026-12-30");
});

it("SHOULD show the schedule line with the end date AND the start date WHEN it is not today (phone)", () => {
  setup(
    {
      state: {
        ...defaultTaskForm("2026-12-21"),
        endDate: "2027-01-31",
        startDate: "2026-12-25",
      },
    },
    false,
  );

  expect(screen.getByTestId("routines.task.schedule-line")).toBeOnTheScreen();
  expect(mockRange).not.toHaveBeenCalled();
});

it("SHOULD show the personal owner on the subtitle AND the owner name on a family routine", () => {
  setup();
  expect(screen.getByText(/routines.task.subtitle/)).toBeOnTheScreen();
  screen.unmount();

  setup({ routine: routineFixture() });
  // The owner name shows on the subtitle and on the stock block hint (spec 186).
  expect(screen.getAllByText(/Family One/)).toHaveLength(2);
});

it("SHOULD edit with archive AND delete, AND save WHEN editing (regular density)", () => {
  setup({ isEditing: true });

  fireEvent.press(screen.getByTestId("routines.task.save"));

  expect(screen.getByText("routines.task.save")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.task.options")).toBeOnTheScreen();
});

it("SHOULD show a skeleton WHEN there is no routine", () => {
  setup({ routine: undefined });

  expect(screen.queryByTestId("routines.task.name")).toBeNull();
});
