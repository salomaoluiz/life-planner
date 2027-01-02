import { fireEvent, render, screen } from "@tests";

import * as theme from "@presentation/theme";

import PointsSettingsModal from "./";
import { PointsSettingsVM, usePointsSettingsViewModel } from "./hooks";

jest.mock("./hooks");

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

function setup(overrides: Partial<PointsSettingsVM> = {}) {
  const vm = {
    busy: false,
    enabled: true,
    errorText: undefined,
    familyId: "f-1",
    hint: "Off by default.",
    label: "Points and rewards · Silva",
    onClose: jest.fn(),
    onToggle: jest.fn(),
    readOnly: false,
    status: "On since 01 dec",
    ...overrides,
  } as unknown as PointsSettingsVM;

  jest.mocked(usePointsSettingsViewModel).mockReturnValue(vm);
  render(<PointsSettingsModal />);

  return vm;
}

it("SHOULD show the family switch AND the explanation, and close", () => {
  const vm = setup();

  fireEvent.press(screen.getByTestId("routines.points.settingsModal.close"));

  expect(
    screen.getByTestId("routines.points.settings.switch.f-1"),
  ).toBeOnTheScreen();
  expect(screen.getByText("Off by default.")).toBeOnTheScreen();
  expect(vm.onClose).toHaveBeenCalled();
});

it("SHOULD show the refusal of a write", () => {
  setup({ errorText: "Points are turned off." });

  expect(
    screen.getByTestId("routines.points.settingsModal.error"),
  ).toBeOnTheScreen();
});
