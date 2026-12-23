import { fireEvent, screen } from "@tests";

import { onChange, setup } from "./mocks/index.mocks";

it("SHOULD show the path of the current value with its ancestors muted", () => {
  setup();
  expect(screen.getByTestId("field-value").props.children).toBe("Market");
  expect(screen.getByTestId("field-ancestors").props.children).toBe("Food › ");
});

it("SHOULD always chip the current value even when it is not most used and drop the field", () => {
  setup({ mostUsedIds: ["home"] });
  expect(screen.queryByTestId("field-field")).toBeNull();
  expect(screen.getByTestId("field-market")).toBeTruthy();
  expect(screen.getByTestId("field-home")).toBeTruthy();
});

it("SHOULD select from a chip", () => {
  setup({ mostUsedIds: ["home"] });
  fireEvent.press(screen.getByTestId("field-home"));
  expect(onChange).toHaveBeenCalledWith("home");
});

it("SHOULD open the picker from More and from the field", () => {
  setup({ mostUsedIds: ["home"] });
  fireEvent.press(screen.getByTestId("field-__more__"));
  expect(screen.getByTestId("field-picker-search")).toBeTruthy();
});

it("SHOULD badge an archived current value and keep it out of the picker", () => {
  setup({ mostUsedIds: ["home"], value: "old" });
  expect(screen.getByTestId("field-archived")).toBeTruthy();
  fireEvent.press(screen.getByTestId("field-field"));
  expect(screen.queryByTestId("field-picker-option-old")).toBeNull();
});

it("SHOULD show the none label when an optional field is empty", () => {
  setup({ value: undefined });
  expect(screen.getByTestId("field-value").props.children).toBe("No category");
});

it("SHOULD show removable chips in multiple mode", () => {
  const onMulti = jest.fn();

  setup({ mode: "multiple", onChange: onMulti, value: ["home"] });
  fireEvent.press(screen.getByTestId("field-chip-home-remove"));
  expect(onMulti).toHaveBeenCalledWith([]);
});

it("SHOULD open the picker with the initial search AND close it after creating (spec 171)", () => {
  const onCreate = jest.fn();

  setup({
    closeOnCreate: true,
    initialQuery: "Zzz",
    mostUsedIds: ["home"],
    onCreate,
  });
  fireEvent.press(screen.getByTestId("field-__more__"));
  expect(screen.getByTestId("field-picker-search").props.value).toBe("Zzz");
  fireEvent.press(screen.getByText("Create Zzz"));
  expect(onCreate).toHaveBeenCalledWith("Zzz");
  expect(screen.queryByTestId("field-picker-search")).toBeNull();
});
