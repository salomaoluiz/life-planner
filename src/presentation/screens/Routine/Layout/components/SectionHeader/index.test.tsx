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
  render(<SectionHeader section="routines" />);

  expect(screen.getByText("navigation.tabs.routines")).toBeOnTheScreen();
  expect(screen.getByText("routines.sections.routines")).toBeOnTheScreen();
  screen.unmount();

  render(<SectionHeader section="routines" subtitle="3" title="House" />);
  expect(screen.getByText("House")).toBeOnTheScreen();
  expect(screen.getByText("3")).toBeOnTheScreen();
});

it.each(["compact", "medium"] as const)(
  "SHOULD open the section picker WHEN the title is pressed on %s",
  (breakpoint) => {
    setBreakpoint(breakpoint);
    render(<SectionHeader section="routines" />);

    fireEvent.press(
      screen.getByTestId("routines.layout.section-picker-title-button"),
    );

    expect(modalNavigation.openModal).toHaveBeenCalledWith("section_picker");
  },
);

it("SHOULD keep a plain title WHEN the side menu is the picker (expanded)", () => {
  setBreakpoint("expanded");
  render(<SectionHeader section="routines" />);

  fireEvent.press(screen.getByText("routines.sections.routines"));

  expect(modalNavigation.openModal).not.toHaveBeenCalled();
});

it("SHOULD fall back to the Routines title WHEN the section is unknown", () => {
  render(<SectionHeader section={"other" as never} />);

  expect(screen.getByText("routines.sections.routines")).toBeOnTheScreen();
});
