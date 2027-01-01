import { render, screen } from "@tests";

import RecurrenceDeleteSheet from "./index";

function setup(managed: boolean) {
  render(
    <RecurrenceDeleteSheet
      currency="BRL"
      isAllConfirmOpen={false}
      isDeleting={false}
      managed={managed}
      onAllCancel={jest.fn()}
      onAllConfirm={jest.fn()}
      onClose={jest.fn()}
      onDelete={jest.fn()}
      onPaidCancel={jest.fn()}
      onPaidConfirm={jest.fn()}
      onScopeChange={jest.fn()}
      scope="ONLY_THIS"
      visible
    />,
  );
}

it("SHOULD offer the three scopes for an ordinary series", () => {
  setup(false);

  expect(
    screen.getByText("financial.recurrence.scope.thisAndNext"),
  ).toBeOnTheScreen();
  expect(screen.getByText("financial.recurrence.scope.all")).toBeOnTheScreen();
});

it("SHOULD offer only Only this one for a series a routine task drives (spec 188)", () => {
  setup(true);

  expect(
    screen.getByText("financial.recurrence.scope.onlyThis"),
  ).toBeOnTheScreen();
  expect(
    screen.queryByText("financial.recurrence.scope.thisAndNext"),
  ).toBeNull();
  expect(screen.queryByText("financial.recurrence.scope.all")).toBeNull();
});
