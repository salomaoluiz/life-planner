import { StyleSheet, Text } from "react-native";

import { render, screen } from "@tests";

import MaintenanceRow from "./index";

function setup(
  props: Partial<React.ComponentProps<typeof MaintenanceRow>> = {},
) {
  render(
    <MaintenanceRow
      actions={<Text>actions</Text>}
      badge={<Text>badge</Text>}
      last={<Text>last</Text>}
      meta="every 3 months"
      next={<Text>next</Text>}
      testID="row"
      tile={<Text>tile</Text>}
      title="Clean the filter"
      {...props}
    />,
  );
}

it("SHOULD draw the wide row as a grid with gap 16 AND padding 14x18 (spec 185)", () => {
  setup();

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({
      columnGap: 16,
      flexDirection: "row",
      paddingHorizontal: 18,
      paddingVertical: 14,
    }),
  );
  expect(screen.getByText("Clean the filter")).toBeTruthy();
  expect(screen.getByText("every 3 months")).toBeTruthy();
});

it("SHOULD give the cells the 2.2, 1.3, 1.3 columns AND the 180 px actions", () => {
  setup();

  expect(
    StyleSheet.flatten(screen.getByTestId("row-last").props.style).flex,
  ).toBe(1.3);
  expect(
    StyleSheet.flatten(screen.getByTestId("row-next").props.style).flex,
  ).toBe(1.3);
  expect(
    StyleSheet.flatten(screen.getByTestId("row-actions").props.style).width,
  ).toBe(180);
  expect(
    StyleSheet.flatten(screen.getByTestId("row-identity").props.style).flex,
  ).toBe(2.2);
});

it("SHOULD draw the phone card with radius 16 AND padding 12x14", () => {
  setup({ compact: true, dotColor: "#C2410C" });

  expect(StyleSheet.flatten(screen.getByTestId("row").props.style)).toEqual(
    expect.objectContaining({
      borderRadius: 16,
      gap: 8,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
});

it("SHOULD draw the phone card without the dot AND the meta WHEN they are not given", () => {
  setup({ compact: true, dotColor: undefined, meta: undefined });

  expect(screen.getByText("Clean the filter")).toBeTruthy();
  expect(screen.queryByText("every 3 months")).toBeNull();
});

it("SHOULD draw the phone card with the meta line WHEN it is given", () => {
  setup({ compact: true });

  expect(screen.getByText("every 3 months")).toBeTruthy();
});

it("SHOULD draw the wide row without the meta AND the test ids WHEN they are not given", () => {
  setup({ meta: undefined, testID: undefined });

  expect(screen.queryByText("every 3 months")).toBeNull();
  expect(screen.queryByTestId("row-last")).toBeNull();
  expect(screen.getByText("last")).toBeTruthy();
});

it("SHOULD draw the stock slot under the title on both layouts AND nothing WHEN it has none (spec 186)", () => {
  setup({ stock: <Text>chips</Text> });
  expect(screen.getByText("chips")).toBeOnTheScreen();
  screen.unmount();

  setup({ compact: true, stock: <Text>chips</Text> });
  expect(screen.getByText("chips")).toBeOnTheScreen();
  screen.unmount();

  setup();
  expect(screen.queryByText("chips")).toBeNull();
});
