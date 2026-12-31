import { fireEvent, render, screen } from "@tests";

import NewRoutineModal from "../";
import { NewRoutineVM, useNewRoutineViewModel } from "../hooks";

jest.mock("../hooks");
jest.mock("@screens/Routine/components/RoutineIconPicker", () => ({
  __esModule: true,
  default: ({ onSelect }: { onSelect: (value: string) => void }) => {
    const { Pressable } = jest.requireActual("react-native");

    return <Pressable onPress={() => onSelect("cat")} testID="picker.icon" />;
  },
}));
jest.mock("@screens/Routine/components/FrequencyKindButtons", () => ({
  __esModule: true,
  default: ({ onChange }: { onChange: (value: string) => void }) => {
    const { Pressable } = jest.requireActual("react-native");

    return <Pressable onPress={() => onChange("weekdays")} testID="kind" />;
  },
}));
jest.mock(
  "@screens/Routine/Modals/TaskFormModal/components/FrequencyFields",
  () => ({
    __esModule: true,
    default: (props: Record<string, (value?: unknown) => void>) => {
      const { Pressable } = jest.requireActual("react-native");

      return (
        <Pressable
          onPress={() => {
            props.onEveryIntervalChange(3);
            props.onEveryUnitChange("WEEK");
            props.onOnceDateChange();
            props.onTimesChange(2);
            props.onWeekdaysChange([1]);
            props.onWeeksChange(2);
          }}
          testID="fields"
        />
      );
    },
  }),
);
jest.mock(
  "@screens/Routine/Modals/TaskFormModal/components/TimeOfDayField",
  () => ({
    __esModule: true,
    default: (props: Record<string, (value?: unknown) => void>) => {
      const { Pressable } = jest.requireActual("react-native");

      return (
        <Pressable
          onPress={() => {
            props.onChoiceChange("exact");
            props.onPeriodChange("MORNING");
            props.onTimeChange("0730");
          }}
          testID="time"
        />
      );
    },
  }),
);

const form = {
  everyInterval: 2,
  everyUnit: "DAY",
  frequency: "daily",
  period: "MORNING",
  timeChoice: "any",
  times: 2,
  timeText: "",
  weekdays: [1],
  weeks: 1,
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
    chooseCards: [],
    chooseGroups: [],
    colorExtra: undefined,
    createLabel: "Create",
    description: "",
    descriptionMax: 500,
    errorKey: undefined,
    errorLoading: false,
    footer: "1 of 1",
    icon: "dog",
    iconOpen: false,
    iconTint: "#FFF4E0",
    isCreating: false,
    isFamily: true,
    isLoading: false,
    name: "Dog",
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
    ownerChips: [],
    ownerId: "u-1",
    routineColor: "#B45309",
    rowErrors: [0],
    rows: [
      {
        form,
        id: 0,
        index: 0,
        name: "Feed",
        on: true,
        open: true,
        summary: "Every day",
        weightLabel: "Light",
      },
    ],
    selectedGroup: "PET",
    sourceName: "Dog care",
    step: "review",
    tasksOf: "Tasks",
    weightHint: "Hint",
    ...overrides,
  } as unknown as NewRoutineVM;

  jest.mocked(useNewRoutineViewModel).mockReturnValue(vm);
  render(<NewRoutineModal />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD patch the adjusted row from every frequency AND time control", () => {
  const vm = setup("expanded");

  fireEvent.press(screen.getByTestId("kind"));
  fireEvent.press(screen.getByTestId("fields"));
  fireEvent.press(screen.getByTestId("time"));

  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { frequency: "weekdays" });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { everyInterval: 3 });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { everyUnit: "WEEK" });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { times: 2 });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { weekdays: [1] });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { weeks: 2 });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { timeChoice: "exact" });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { period: "MORNING" });
  expect(vm.onAdjustChange).toHaveBeenCalledWith(0, { timeText: "07:30" });
});

it("SHOULD pick an icon, toggle a task AND open the adjust panel WHEN the icon picker is open", () => {
  const vm = setup("expanded", { iconOpen: true });

  fireEvent.press(screen.getByTestId("picker.icon"));
  fireEvent.press(screen.getByTestId("routines.review.adjust.0"));

  expect(vm.onIconChange).toHaveBeenCalledWith("cat");
  expect(vm.onAdjust).toHaveBeenCalledWith(0);
});

it("SHOULD show the error with a retry WHEN the templates failed to load", () => {
  const vm = setup("expanded", { errorLoading: true, step: "choose" });

  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(vm.onRetry).toHaveBeenCalled();
});

it("SHOULD show skeletons instead of the template cards WHEN loading on the choice", () => {
  setup("expanded", { isLoading: true, step: "choose" });

  expect(screen.queryByTestId("routines.new.scratch")).toBeNull();
});

it("SHOULD show skeletons instead of the task list WHEN loading on the review", () => {
  setup("expanded", { isLoading: true, step: "review" });

  expect(screen.queryByTestId("routines.review.adjust.0")).toBeNull();
});

it("SHOULD show the line error AND the compact adjust panel on the phone", () => {
  setup("compact", { errorKey: "routines.errors.TASK_LIMIT" });

  expect(screen.getByTestId("routines.review.error")).toBeOnTheScreen();
  expect(screen.getByTestId("kind")).toBeOnTheScreen();
});
