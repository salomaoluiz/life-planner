import { fireEvent, render, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import SectionHeader from "./index";

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

beforeEach(() => {
  jest.clearAllMocks();
  setBreakpoint("compact");
});

it("SHOULD show the module as the overline and the section as the title, or a custom title", () => {
  render(<SectionHeader section="trips" />);

  expect(screen.getByText("navigation.tabs.travel")).toBeOnTheScreen();
  expect(screen.getByText("travel.sections.trips")).toBeOnTheScreen();
  screen.unmount();

  render(<SectionHeader section="trips" subtitle="3 trips" title="Portugal" />);
  expect(screen.getByText("Portugal")).toBeOnTheScreen();
  expect(screen.getByText("3 trips")).toBeOnTheScreen();
});

it.each(["compact", "medium"] as const)(
  "SHOULD open the section picker WHEN the title is pressed on %s",
  (breakpoint) => {
    setBreakpoint(breakpoint);
    render(<SectionHeader section="trips" />);

    fireEvent.press(
      screen.getByTestId("travel.layout.section-picker-title-button"),
    );

    expect(modalNavigation.openModal).toHaveBeenCalledWith("section_picker");
  },
);

it("SHOULD keep a plain title WHEN the side menu is the picker (expanded)", () => {
  setBreakpoint("expanded");
  render(<SectionHeader section="trips" />);

  fireEvent.press(screen.getByText("travel.sections.trips"));

  expect(modalNavigation.openModal).not.toHaveBeenCalled();
});
