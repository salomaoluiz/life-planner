import { StyleSheet } from "react-native";

import { render, screen } from "@tests";

import StockStateBadge from "./index";

function style() {
  return StyleSheet.flatten(screen.getByTestId("badge").props.style);
}

it("SHOULD draw the 24 px low badge with radius 12, padding 9 AND the amber pair (spec 186)", () => {
  render(<StockStateBadge label="Low stock" state="LOW" testID="badge" />);

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FEF0C7",
      borderRadius: 12,
      height: 24,
      paddingHorizontal: 9,
    }),
  );
  expect(StyleSheet.flatten(screen.getByText("Low stock").props.style)).toEqual(
    expect.objectContaining({
      color: "#7A2E0E",
      fontSize: 12,
      fontWeight: "800",
    }),
  );
});

it("SHOULD draw the 22 px out badge with radius 11, padding 8 AND 11/800 WHEN compact", () => {
  render(
    <StockStateBadge
      label="Out of stock"
      size="compact"
      state="OUT"
      testID="badge"
    />,
  );

  expect(style()).toEqual(
    expect.objectContaining({
      backgroundColor: "#FEE4E2",
      borderRadius: 11,
      height: 22,
      paddingHorizontal: 8,
    }),
  );
  expect(
    StyleSheet.flatten(screen.getByText("Out of stock").props.style),
  ).toEqual(
    expect.objectContaining({
      color: "#7A271A",
      fontSize: 11,
      fontWeight: "800",
    }),
  );
});

it("SHOULD render nothing for a healthy item UNLESS showOk is set", () => {
  const view = render(
    <StockStateBadge label="In stock" state="OK" testID="badge" />,
  );

  expect(screen.queryByTestId("badge")).toBeNull();
  view.unmount();

  render(<StockStateBadge label="In stock" showOk state="OK" testID="badge" />);

  expect(style()).toEqual(
    expect.objectContaining({ backgroundColor: "#E5F6EA" }),
  );
  expect(screen.getByTestId("badge").props.accessibilityLabel).toBe("In stock");
  expect(screen.getByTestId("badge").props.nativeID).toBe("badge");
});
