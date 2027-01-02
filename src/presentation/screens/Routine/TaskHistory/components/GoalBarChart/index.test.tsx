import { render, screen } from "@tests";

import routineTestIds from "@screens/Routine/testIds";

import GoalBarChart from "./index";

const ids = routineTestIds.history;
const series = {
  average: 7.1,
  currentGoal: 8,
  days: [
    { date: "2026-12-22", goal: 8, total: 8 },
    { date: "2026-12-23", goal: 8, skipped: true as const },
    { date: "2026-12-24", goal: 8, total: 5 },
  ],
};

function setup(overrides: Partial<typeof series> = {}, compact = false) {
  render(
    <GoalBarChart
      compact={compact}
      series={{ ...series, ...overrides }}
      unit={{ unit: "GLASSES" }}
    />,
  );
}

it("SHOULD draw a bar for the closed days AND none for the skipped one", () => {
  setup();

  expect(screen.getByTestId(ids.goalChart)).toBeOnTheScreen();
  expect(
    screen.getByTestId(`${ids.goalChart}.bars-bar-2026-12-22`),
  ).toBeOnTheScreen();
  expect(
    screen.queryByTestId(`${ids.goalChart}.bars-bar-2026-12-23`),
  ).toBeNull();
});

it("SHOULD say the goal AND the average in the header AND the accessible label", () => {
  setup();

  expect(
    screen.getByText(/routines\.goal\.average .*"average":"7\.1"/),
  ).toBeOnTheScreen();
  expect(
    screen.getByLabelText(/routines\.goal\.chartLabel .*"goal":"8"/),
  ).toBeOnTheScreen();
});

it("SHOULD hide the average text AND the line WHEN there is none", () => {
  setup({ average: undefined });

  expect(screen.queryByText(/routines\.goal\.average/)).toBeNull();
  expect(screen.queryByTestId(`${ids.goalChart}.bars-average`)).toBeNull();
  expect(screen.getByText(/routines\.goal\.modalSubtitle/)).toBeOnTheScreen();
});
