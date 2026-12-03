import { screen } from "@testing-library/react-native";

import { render } from "@tests";

import StackedBar from "./index";

it("SHOULD draw one segment per share AND label the bar", () => {
  render(
    <StackedBar
      accessibilityLabel="Preview"
      segments={[
        { id: "a", share: 0.35, tint: "#111" },
        { id: "b", share: 1.5, tint: "#222" },
      ]}
      testID="stack"
    />,
  );

  expect(screen.getByLabelText("Preview")).toBeOnTheScreen();
  expect(screen.getByTestId("stack-a").props.style).toMatchObject({
    backgroundColor: "#111",
    width: "35%",
  });
  expect(screen.getByTestId("stack-b").props.style).toMatchObject({
    width: "100%",
  });
});
