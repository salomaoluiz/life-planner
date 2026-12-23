import { render, screen } from "@tests";

import {
  balanceFixture,
  ME,
} from "@screens/Routine/Balance/mocks/balance.fixtures";
import { toBalanceUI } from "@screens/Routine/Balance/models/BalanceUIModel";

import MemberTasksSheet from "./";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;
const ui = toBalanceUI(balanceFixture(), { languageTag: "en-US", meId: ME, t });

it("SHOULD stay closed without a person", () => {
  render(<MemberTasksSheet onClose={jest.fn()} />);

  expect(screen.queryByText(/routines.balance.tasksOf/)).toBeNull();
});

it("SHOULD list the tasks of the person as stacked rows", () => {
  render(<MemberTasksSheet onClose={jest.fn()} person={ui.people[0]} />);

  expect(
    screen.getAllByText(/routines.balance.tasksOf/).length,
  ).toBeGreaterThan(0);
  expect(screen.getByText("Clean the bathroom")).toBeOnTheScreen();
});

it("SHOULD say a person has no task", () => {
  render(<MemberTasksSheet onClose={jest.fn()} person={ui.people[1]} />);

  expect(screen.getByText("routines.card.noTasks")).toBeOnTheScreen();
});
