import { fireEvent, render, screen } from "@tests";

import NewRoutineModal from "./";
import { NewRoutineVM, useNewRoutineViewModel } from "./hooks";

jest.mock("./hooks");
jest.mock("@screens/Routine/components/RoutineIconPicker", () => ({
  __esModule: true,
  default: () => null,
}));

const card = {
  count: "8 tasks",
  icon: "dog",
  id: "PET_DOG",
  isPreset: true,
  lines: [{ name: "Feed", summary: "Every day" }],
  meta: "8 tasks · from the app",
  name: "Dog care",
  preview: "Feed",
  tileColor: "#B45309",
  tint: "#FFF4E0",
};

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<NewRoutineVM> = {},
) {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(breakpoint);
  const vm = {
    canCreate: true,
    chooseCards: [card],
    chooseGroups: [
      {
        count: "2 templates",
        dotColor: "#B45309",
        key: "PET",
        label: "Pet",
        selected: true,
      },
    ],
    colorExtra: { label: "Template color", value: "#B45309" },
    createLabel: "Create routine with 2 tasks",
    description: "",
    descriptionMax: 500,
    errorKey: undefined,
    errorLoading: false,
    footer: "2 of 2 tasks ticked",
    icon: "dog",
    iconOpen: false,
    iconTint: "#FFF4E0",
    isCreating: false,
    isFamily: true,
    isLoading: false,
    name: "Dog care",
    nameTaken: false,
    onAdjust: jest.fn(),
    onAdjustChange: jest.fn(),
    onBack: jest.fn(),
    onClose: jest.fn(),
    onColorChange: jest.fn(),
    onCreate: jest.fn(),
    onDescriptionChange: jest.fn(),
    onGroup: jest.fn(),
    onIconChange: jest.fn(),
    onIconToggle: jest.fn(),
    onNameChange: jest.fn(),
    onOwnerChange: jest.fn(),
    onRetry: jest.fn(),
    onScratch: jest.fn(),
    onToggle: jest.fn(),
    onUse: jest.fn(),
    ownerChips: [
      { label: "Personal", testID: "routines.review.owner.u-1", value: "u-1" },
      { label: "Silva", testID: "routines.review.owner.f-1", value: "f-1" },
    ],
    ownerId: "f-1",
    routineColor: "#B45309",
    rowErrors: [],
    rows: [
      {
        form: {},
        id: 0,
        index: 0,
        name: "Feed",
        on: true,
        open: false,
        summary: "Every day",
        weightLabel: "Light",
      },
      {
        form: {},
        id: 1,
        index: 1,
        name: "Walk",
        on: false,
        open: false,
        summary: "Every day",
        weightLabel: "Light",
      },
    ],
    selectedGroup: "PET",
    sourceName: "Dog care",
    step: "choose",
    tasksOf: "Tasks · 1 of 2",
    weightHint: "Suggested weight",
    ...overrides,
  } as unknown as NewRoutineVM;

  jest.mocked(useNewRoutineViewModel).mockReturnValue(vm);
  render(<NewRoutineModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("choose step", () => {
  it("SHOULD show the scratch card, the group AND the template with its Use button on the dialog", () => {
    const vm = setup("expanded");

    expect(screen.getByTestId("routines.new.screen")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.new.scratch"));
    fireEvent.press(screen.getByTestId("routines.new.group.PET"));
    fireEvent.press(screen.getByTestId("routines.new.use.PET_DOG"));

    expect(vm.onScratch).toHaveBeenCalled();
    expect(vm.onGroup).toHaveBeenCalledWith("PET");
    expect(vm.onUse).toHaveBeenCalledWith(
      expect.objectContaining({ id: "PET_DOG" }),
    );
  });

  it("SHOULD make the whole card the target on the phone", () => {
    const vm = setup("compact");

    fireEvent.press(screen.getByTestId("routines.new.use.PET_DOG"));

    expect(vm.onUse).toHaveBeenCalled();
  });
});

describe("review step", () => {
  it("SHOULD show the fields, the tasks with their weights AND create", () => {
    const vm = setup("expanded", { step: "review" });

    expect(screen.getByTestId("routines.review.screen")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.review.owner.f-1")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.review.task.0")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.review.task.0-weight"),
    ).toHaveTextContent("Light");
    expect(screen.queryByTestId("routines.review.task.1-weight")).toBeNull();
    expect(screen.getByTestId("routines.review.count")).toHaveTextContent(
      "2 of 2 tasks ticked",
    );

    fireEvent.press(screen.getByTestId("routines.review.task.1"));
    fireEvent.press(screen.getByTestId("routines.review.adjust.0"));
    fireEvent.press(screen.getByTestId("routines.review.owner.u-1"));
    fireEvent.press(screen.getByTestId("routines.review.create"));

    expect(vm.onToggle).toHaveBeenCalledWith(1);
    expect(vm.onAdjust).toHaveBeenCalledWith(0);
    expect(vm.onOwnerChange).toHaveBeenCalledWith("u-1");
    expect(vm.onCreate).toHaveBeenCalled();
  });

  it("SHOULD show the name error on the field AND the line error", () => {
    setup("expanded", {
      errorKey: "routines.errors.TASK_LIMIT",
      nameTaken: true,
      step: "review",
    });

    expect(
      screen.getByText("routines.errors.ROUTINE_NAME_TAKEN"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("routines.review.error")).toBeOnTheScreen();
  });

  it("SHOULD open the adjust panel of an open row", () => {
    setup("expanded", {
      rows: [
        {
          form: {
            everyInterval: 2,
            everyUnit: "DAY",
            frequency: "daily",
            period: "MORNING",
            timeChoice: "any",
            times: 2,
            timeText: "",
            weekdays: [1],
            weeks: 1,
          },
          id: 0,
          index: 0,
          name: "Feed",
          on: true,
          open: true,
          summary: "Every day",
          weightLabel: "Light",
        },
      ] as never,
      step: "review",
    });

    expect(
      screen.getByTestId("routines.review.adjustPanel.0"),
    ).toBeOnTheScreen();
  });

  it("SHOULD stack the review on the phone with a pencil button AND the create button", () => {
    const vm = setup("compact", { step: "review" });

    expect(screen.getByTestId("routines.review.adjust.0")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("routines.review.create"));

    expect(vm.onCreate).toHaveBeenCalled();
  });

  it("SHOULD go back to the choice", () => {
    const vm = setup("expanded", { step: "review" });

    fireEvent.press(screen.getAllByTestId("routines.new.back")[0]);

    expect(vm.onBack).toHaveBeenCalled();
  });
});
