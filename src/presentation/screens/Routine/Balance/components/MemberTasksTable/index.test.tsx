import { render, screen } from "@tests";

import {
  balanceFixture,
  ME,
} from "@screens/Routine/Balance/mocks/balance.fixtures";
import { toBalanceUI } from "@screens/Routine/Balance/models/BalanceUIModel";

import MemberTasksTable from "./";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;
const ui = toBalanceUI(balanceFixture(), { languageTag: "en-US", meId: ME, t });

it("SHOULD show nothing without a person", () => {
  render(<MemberTasksTable />);

  expect(screen.queryByText(/routines.balance.tasksOf/)).toBeNull();
});

it("SHOULD show the columns AND a row per task of the person", () => {
  render(<MemberTasksTable person={ui.people[0]} />);

  expect(screen.getByText("routines.balance.table.task")).toBeOnTheScreen();
  expect(screen.getByText("routines.balance.table.points")).toBeOnTheScreen();
  expect(screen.getByText("Clean the bathroom")).toBeOnTheScreen();
  expect(screen.getByText("Wash the kitchen")).toBeOnTheScreen();
  expect(screen.getAllByText("routines.balance.via.ASSIGNEE")).toHaveLength(2);
});

it("SHOULD say a person has no task", () => {
  render(<MemberTasksTable person={ui.people[1]} />);

  expect(screen.getByText("routines.card.noTasks")).toBeOnTheScreen();
});
