import { render, screen } from "@tests";

import GoalBars from "./index";

const bars = [
  { key: "a", reached: true, spoken: "A: 8", value: 8 },
  { key: "b", reached: false, spoken: "B: 4", value: 4 },
  { key: "c", reached: false, spoken: "C: skipped" },
];

function setup(average?: number) {
  render(
    <GoalBars
      accessibilityLabel="Bar chart"
      average={average}
      bars={bars}
      goal={8}
      height={100}
      tableLabel="Values"
      testID="chart"
    />,
  );
}

it("SHOULD draw a bar for the days with a value AND none for the skipped one", () => {
  setup();

  expect(screen.getByTestId("chart-bar-a")).toBeOnTheScreen();
  expect(screen.getByTestId("chart-bar-b")).toBeOnTheScreen();
  expect(screen.queryByTestId("chart-bar-c")).toBeNull();
});

it("SHOULD scale the bars to the goal line", () => {
  setup();

  expect(screen.getByTestId("chart-bar-a").props.style.height).toBe(100);
  expect(screen.getByTestId("chart-bar-b").props.style.height).toBe(50);
});

it("SHOULD draw the average line only when there is one", () => {
  setup();
  expect(screen.queryByTestId("chart-average")).toBeNull();
  screen.unmount();

  setup(7.1);
  expect(screen.getByTestId("chart-average")).toBeOnTheScreen();
});

it("SHOULD be one labelled image with a spoken row per day", () => {
  setup();

  expect(screen.getByLabelText("Bar chart")).toBeOnTheScreen();
  expect(screen.getByText("C: skipped")).toBeOnTheScreen();
});
