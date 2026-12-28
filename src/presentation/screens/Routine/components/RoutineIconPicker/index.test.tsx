import { fireEvent, render, screen } from "@tests";

import useIconSearch from "@screens/Financial/Categories/modals/NewCategoryModal/hooks/useIconSearch";

import RoutineIconPicker from "./index";

jest.mock(
  "@screens/Financial/Categories/modals/NewCategoryModal/hooks/useIconSearch",
);

const icons = [
  { group: "HOME", labelEn: "Fridge", labelPt: "Geladeira", name: "fridge" },
  { group: "HOME", labelEn: "Sofa", labelPt: "Sofa", name: "sofa" },
];

function setup(status = "success", list = icons) {
  jest.mocked(useIconSearch).mockReturnValue({
    debouncedQuery: "",
    groups: [],
    icons: list,
    retry: jest.fn(),
    status,
  } as never);
}

it("SHOULD list the catalog icons AND mark the selected one", () => {
  setup();
  render(<RoutineIconPicker onSelect={jest.fn()} selected="sofa" />);

  expect(screen.getByTestId("routines.form.icon.fridge")).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.form.icon.sofa").props.accessibilityState
      .selected,
  ).toBe(true);
});

it("SHOULD select an icon AND search by the typed text", () => {
  setup();
  const onSelect = jest.fn();

  render(<RoutineIconPicker onSelect={onSelect} selected="sofa" />);
  fireEvent.press(screen.getByTestId("routines.form.icon.fridge"));
  fireEvent.changeText(screen.getByTestId("routines.form.icon-search"), "fri");

  expect(onSelect).toHaveBeenCalledWith("fridge");
  expect(useIconSearch).toHaveBeenLastCalledWith("fri", true);
});

it("SHOULD say so WHEN nothing matches", () => {
  setup("empty", []);
  render(<RoutineIconPicker onSelect={jest.fn()} selected="" />);

  expect(screen.getByText("routines.form.iconEmpty")).toBeOnTheScreen();
});
