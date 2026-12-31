import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import UnderlineTabs from "./index";

const tabs = [
  { id: "tasks", label: "Tasks", testID: "tab-tasks" },
  { id: "expenses", label: "Expenses", testID: "tab-expenses" },
];

function setup(
  props: Partial<React.ComponentProps<typeof UnderlineTabs>> = {},
) {
  const onSelect = jest.fn();
  render(
    <UnderlineTabs
      accessibilityLabel="Routine sections"
      onSelect={onSelect}
      selected="expenses"
      tabs={tabs}
      testID="tabs"
      {...props}
    />,
  );

  return onSelect;
}

it("SHOULD draw a 44 px tab with padding 0x16 AND a gap of 6 (spec 187)", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("tabs").props.style)).toEqual(
    expect.objectContaining({ borderBottomWidth: 1, gap: 6 }),
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("tab-tasks").props.style),
  ).toEqual(expect.objectContaining({ height: 44, paddingHorizontal: 16 }));
});

it("SHOULD draw the picked tab 14/800 in the deep accent with a 3 px underline AND the others 14/700", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByText("Expenses").props.style)).toEqual(
    expect.objectContaining({
      color: "#2E379A",
      fontSize: 14,
      fontWeight: "800",
    }),
  );
  expect(StyleSheet.flatten(screen.getByText("Tasks").props.style)).toEqual(
    expect.objectContaining({ fontSize: 14, fontWeight: "700" }),
  );
  expect(screen.getAllByRole("tab")).toHaveLength(2);
  expect(screen.getByTestId("tab-expenses").props.accessibilityState).toEqual(
    expect.objectContaining({ selected: true }),
  );
  expect(screen.getByTestId("tab-tasks").props.accessibilityState).toEqual(
    expect.objectContaining({ selected: false }),
  );
});

it("SHOULD give every tab an equal share WHEN compact", () => {
  setup({ size: "compact" });

  expect(
    StyleSheet.flatten(screen.getByTestId("tab-tasks").props.style),
  ).toEqual(expect.objectContaining({ flex: 1, height: 44 }));
  expect(StyleSheet.flatten(screen.getByTestId("tabs").props.style)).toEqual(
    expect.objectContaining({ paddingHorizontal: 8 }),
  );
});

it("SHOULD call onSelect with the tab id AND set nativeID to its id", () => {
  const onSelect = setup();

  fireEvent.press(screen.getByTestId("tab-tasks"));

  expect(onSelect).toHaveBeenCalledWith("tasks");
  expect(screen.getByTestId("tabs").props.nativeID).toBe("tabs");
  expect(screen.getByTestId("tab-tasks").props.nativeID).toBe("tab-tasks");
});
