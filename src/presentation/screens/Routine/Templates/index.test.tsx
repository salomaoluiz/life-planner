import { fireEvent, render, screen } from "@tests";

import { RoutineTemplates } from "@domain/entities/routine/RoutineTemplateEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { TranslationKeys } from "@presentation/i18n/types";

import Templates from "./";
import TemplatesList from "./components/TemplatesList";
import { TemplatesVM, useTemplatesViewModel } from "./hooks";
import { buildTemplatesModel } from "./models/TemplatesUIModel";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

function t(key: TranslationKeys, params?: Record<string, unknown>) {
  return params ? `${key} ${JSON.stringify(params)}` : key;
}
const task = {
  frequency: { interval: 1, kind: "INTERVAL" as const, unit: "DAY" as const },
  maintenance: null,
  name: "Feed",
  notes: null,
  room: null,
  scheduleMode: "CALENDAR" as const,
  time: { kind: "ANY" as const },
  weight: 2,
};
const data: RoutineTemplates = {
  groups: [
    { key: "HOME", name: "House" },
    { key: "PET", name: "Pet" },
  ],
  items: [
    {
      canWrite: true,
      color: "#4F5BD5",
      description: null,
      icon: "dumbbell",
      id: "t-1",
      name: "My ABC",
      owner: { id: "u-1", name: "", type: OwnerType.USER },
      taskCount: 2,
      taskPreview: ["A", "B"],
    },
  ],
  presets: [
    {
      color: "#B45309",
      description: "",
      group: "PET",
      icon: "dog",
      key: "PET_DOG",
      name: "Dog care",
      tasks: [task],
    },
  ],
};

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<TemplatesVM> = {},
) {
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue(breakpoint);
  const vm = {
    actionError: undefined,
    deleting: null,
    errorKey: undefined,
    filter: "ALL",
    isDeleting: false,
    isLoading: false,
    menuFor: null,
    menuItems: jest.fn().mockReturnValue([]),
    model: buildTemplatesModel(data, "ALL", t),
    onBack: jest.fn(),
    onDeleteCancel: jest.fn(),
    onDeleteConfirm: jest.fn(),
    onFilter: jest.fn(),
    onMenu: jest.fn(),
    onMenuClose: jest.fn(),
    onNew: jest.fn(),
    onRetry: jest.fn(),
    onUse: jest.fn(),
    ...overrides,
  } as unknown as TemplatesVM;

  jest.mocked(useTemplatesViewModel).mockReturnValue(vm);
  render(<Templates />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("Wide", () => {
  it("SHOULD show the chips, the preset card, the user card with its menu AND the dashed card", () => {
    const vm = setup("expanded");

    expect(screen.getByTestId("routines.templates.screen")).toBeTruthy();
    expect(screen.getByTestId("routines.templates.chips")).toBeTruthy();
    expect(screen.getByTestId("routines.templates.chip.PET")).toBeTruthy();
    expect(screen.getByTestId("routines.templates.use.PET_DOG")).toBeTruthy();
    expect(screen.getByTestId("routines.templates.menu.t-1")).toBeTruthy();
    expect(screen.getByTestId("routines.templates.saveCard")).toBeTruthy();

    fireEvent.press(screen.getByTestId("routines.templates.chip.PET"));
    fireEvent.press(screen.getByTestId("routines.templates.use.PET_DOG"));
    fireEvent.press(screen.getByTestId("routines.templates.menu.t-1"));
    fireEvent.press(screen.getByTestId("routines.templates.new"));

    expect(vm.onFilter).toHaveBeenCalledWith("PET");
    expect(vm.onUse).toHaveBeenCalledWith(
      expect.objectContaining({ id: "PET_DOG" }),
    );
    expect(vm.onMenu).toHaveBeenCalledWith("t-1");
    expect(vm.onNew).toHaveBeenCalled();
  });

  it("SHOULD show six skeleton cards while loading", () => {
    setup("expanded", { isLoading: true, model: undefined });

    expect(screen.getByTestId("routines.templates.loading")).toBeTruthy();
  });

  it("SHOULD show the error with a retry", () => {
    const vm = setup("expanded", {
      errorKey: "routines.templates.error",
      model: undefined,
    });

    expect(screen.getByTestId("routines.templates.error")).toBeTruthy();

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(vm.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show the delete confirmation with the template name", () => {
    setup("expanded", { deleting: { id: "t-1", name: "My ABC" } });

    expect(
      screen.getByTestId("routines.templates.deleteConfirm-confirm"),
    ).toBeTruthy();
  });
});

describe("Compact", () => {
  it("SHOULD show the back button, the chips, the user row AND the preset as a whole-card target", () => {
    const vm = setup("compact");

    expect(screen.getByTestId("routines.templates.back")).toBeTruthy();
    expect(screen.queryByTestId("routines.templates.new")).toBeNull();

    fireEvent.press(screen.getByTestId("routines.templates.use.PET_DOG"));

    expect(vm.onUse).toHaveBeenCalled();
    expect(screen.getByTestId("routines.templates.menu.t-1")).toBeTruthy();
  });
});

describe("More states", () => {
  it("SHOULD filter from a chip on the phone", () => {
    const vm = setup("compact");

    fireEvent.press(screen.getByTestId("routines.templates.chip.PET"));
    fireEvent.press(screen.getByTestId("routines.templates.back"));

    expect(vm.onFilter).toHaveBeenCalledWith("PET");
    expect(vm.onBack).toHaveBeenCalled();
  });

  it("SHOULD hide the chips AND show the loading WHEN there is no model on the phone", () => {
    setup("compact", { isLoading: true, model: undefined });

    expect(screen.queryByTestId("routines.templates.chips")).toBeNull();
    expect(screen.getByTestId("routines.templates.loading")).toBeTruthy();
  });

  it("SHOULD show the empty save card WHEN the user has no template AND the action error WHEN a delete failed", () => {
    setup("expanded", {
      actionError: "routines.errors.ROUTINE_ARCHIVED",
      deleting: { id: "t-1", name: "My ABC" },
      model: buildTemplatesModel({ ...data, items: [] }, "ALL", t),
    });

    expect(screen.getByTestId("routines.templates.mineEmpty")).toBeTruthy();
    expect(screen.getByText("routines.errors.ROUTINE_ARCHIVED")).toBeTruthy();
  });

  it("SHOULD open the review WHEN the user template is used", () => {
    const vm = setup("expanded", { menuFor: "t-1" });
    const [mine] = buildTemplatesModel(data, "ALL", t).mine;

    fireEvent.press(
      screen.getByTestId(`routines.templates.use.${mine.testKey}`),
    );

    expect(vm.onUse).toHaveBeenCalledWith(
      expect.objectContaining({ id: "t-1" }),
    );
  });

  it("SHOULD render nothing WHEN the list has no model", () => {
    const vm = {
      model: undefined,
    } as unknown as TemplatesVM;

    render(<TemplatesList layout="compact" vm={vm} />);

    expect(screen.toJSON()).toBeNull();
  });
});
