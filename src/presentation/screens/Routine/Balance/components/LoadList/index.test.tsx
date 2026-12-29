import { fireEvent, render, screen } from "@tests";

import {
  balanceFixture,
  ME,
} from "@screens/Routine/Balance/mocks/balance.fixtures";
import { toBalanceUI } from "@screens/Routine/Balance/models/BalanceUIModel";

import LoadList from "./";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;

function uiOf(overrides = {}) {
  return toBalanceUI(balanceFixture(overrides), {
    languageTag: "en-US",
    meId: ME,
    t,
  });
}

it("SHOULD list a row per member with the points, press one AND mark the chosen row", () => {
  const onSelect = jest.fn();

  render(
    <LoadList compact={false} memberId={ME} onSelect={onSelect} ui={uiOf()} />,
  );
  fireEvent.press(screen.getByTestId("routines.balance.member.user-pedro"));

  expect(onSelect).toHaveBeenCalledWith("user-pedro");
  expect(screen.getByText(/"points":21/)).toBeOnTheScreen();
  expect(
    screen.getByTestId("routines.balance.member.user-me").props
      .accessibilityState,
  ).toMatchObject({ selected: true });
});

it("SHOULD show the legend, the thin done bar AND the no-owner box on the web", () => {
  render(
    <LoadList compact={false} memberId={ME} onSelect={jest.fn()} ui={uiOf()} />,
  );

  expect(screen.getByText("routines.balance.planned")).toBeOnTheScreen();
  expect(screen.getByText("routines.balance.done")).toBeOnTheScreen();
  expect(screen.getByTestId("routines.balance.unassigned")).toBeOnTheScreen();
  expect(
    screen.getAllByText(/routines.balance.donePts/).length,
  ).toBeGreaterThan(0);
});

it("SHOULD show the average in the title, a text line AND the hint on the phone", () => {
  render(<LoadList compact memberId={ME} onSelect={jest.fn()} ui={uiOf()} />);

  expect(
    screen.getByText(/routines.balance.loadTitle · routines.balance.mean/),
  ).toBeOnTheScreen();
  expect(screen.getAllByText(/routines.balance.doneSoFar/).length).toBe(3);
  expect(screen.getByText("routines.balance.tapPerson")).toBeOnTheScreen();
});

it("SHOULD show only the done load on a past week AND only the planned one on a future week", () => {
  const past = uiOf({
    balance: null,
    week: { from: "2026-12-14", phase: "PAST", to: "2026-12-20" },
  });

  render(
    <LoadList compact={false} memberId={ME} onSelect={jest.fn()} ui={past} />,
  );
  expect(screen.queryByText("routines.balance.planned")).toBeNull();
  expect(screen.queryByTestId("routines.balance.unassigned")).toBeNull();
  screen.unmount();

  const future = uiOf({
    week: { from: "2026-12-28", phase: "FUTURE", to: "2027-01-03" },
  });

  render(
    <LoadList compact={false} memberId={ME} onSelect={jest.fn()} ui={future} />,
  );
  expect(screen.queryByText("routines.balance.done")).toBeNull();
  expect(screen.getByText("routines.balance.planned")).toBeOnTheScreen();
});

it("SHOULD show the done bar on the phone for a past week AND the count on a future week", () => {
  const past = uiOf({
    balance: null,
    week: { from: "2026-12-14", phase: "PAST", to: "2026-12-20" },
  });

  render(<LoadList compact memberId={ME} onSelect={jest.fn()} ui={past} />);
  expect(screen.getAllByText(/routines.balance.doneSoFar/).length).toBe(3);
  expect(screen.queryByTestId("routines.balance.unassigned")).toBeNull();
  screen.unmount();

  const future = uiOf({
    week: { from: "2026-12-28", phase: "FUTURE", to: "2027-01-03" },
  });

  render(<LoadList compact memberId={ME} onSelect={jest.fn()} ui={future} />);
  expect(screen.queryByText(/routines.balance.doneSoFar/)).toBeNull();
  expect(screen.getByTestId("routines.balance.member.user-me")).toBeTruthy();
});
