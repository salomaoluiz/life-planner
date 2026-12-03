import { screen } from "@testing-library/react-native";

import { render } from "@tests";

import TargetBar from "./index";

it("SHOULD draw the filled share AND the target marker", () => {
  render(
    <TargetBar
      accessibilityLabel="FII"
      color="#F29A4A"
      target={0.3}
      testID="bar"
      value={0.24}
    />,
  );

  expect(screen.getByTestId("bar-fill").props.style).toMatchObject({
    backgroundColor: "#F29A4A",
    width: "24%",
  });
  expect(screen.getByTestId("bar-mark").props.style).toMatchObject({
    left: "30%",
  });
  expect(screen.getByLabelText("FII").props.accessibilityValue).toMatchObject({
    now: 24,
  });
});

it("SHOULD clamp values outside 0..1 AND ignore non numbers", () => {
  render(
    <TargetBar
      accessibilityLabel="x"
      color="#000"
      target={2}
      testID="bar"
      value={Number.NaN}
    />,
  );

  expect(screen.getByTestId("bar-fill").props.style).toMatchObject({
    width: "0%",
  });
  expect(screen.getByTestId("bar-mark").props.style).toMatchObject({
    left: "100%",
  });
});
