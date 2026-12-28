import { fireEvent, render, screen } from "@tests";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { InboxRowUIModel } from "@screens/Home/models/InboxUIModel";

import UpcomingRow from "./index";

function rowOf(overrides: Partial<InboxItemDTO>) {
  return new InboxRowUIModel(
    {
      accountId: "account-1",
      amount: 393610,
      currency: "BRL",
      date: new Date(2027, 0, 10).toISOString(),
      description: "Apartment · installment 15 of 360",
      id: "FINANCING:fin-1:2027-01",
      kind: "EXPENSE",
      ownerId: "owner-1",
      source: "FINANCING",
      sourceText: null,
      tokenName: null,
      upcoming: true,
      ...overrides,
    } as InboxItemDTO,
    [
      {
        id: "account-1",
        name: "Checking",
      } as never,
      { id: "account-2", name: "Savings" } as never,
    ],
    "en-US",
  );
}

describe("UpcomingRow (spec 172 FR 16)", () => {
  it.each([
    ["FINANCING", "financial.inbox.upcoming.pill.financing"],
    ["GOAL", "financial.inbox.upcoming.pill.goal"],
    ["REINVESTMENT", "financial.inbox.upcoming.pill.reinvestment"],
  ])("SHOULD show the %s pill", (source, pill) => {
    render(
      <UpcomingRow
        onPress={jest.fn()}
        row={rowOf({ source: source as never, toAccountId: "account-2" })}
      />,
    );

    expect(screen.getByText(pill)).toBeOnTheScreen();
  });

  it("SHOULD open the origin on press, with no menu", () => {
    const onPress = jest.fn();
    const row = rowOf({});

    render(<UpcomingRow onPress={onPress} row={row} />);
    fireEvent.press(
      screen.getByTestId(
        "financial.transactions.upcomingRow.FINANCING:fin-1:2027-01",
      ),
    );

    expect(onPress).toHaveBeenCalledWith(row.value);
    expect(
      screen.queryByTestId(
        "financial.transactions.upcomingRow.FINANCING:fin-1:2027-01-menu",
      ),
    ).toBeNull();
  });

  it("SHOULD show the account route of a goal transfer", () => {
    render(
      <UpcomingRow
        onPress={jest.fn()}
        row={rowOf({ source: "GOAL", toAccountId: "account-2" })}
      />,
    );

    expect(screen.getByText("Checking → Savings")).toBeOnTheScreen();
  });
});
