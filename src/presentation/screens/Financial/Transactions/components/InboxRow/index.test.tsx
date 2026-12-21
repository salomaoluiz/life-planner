import { fireEvent, render, screen } from "@tests";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import { InboxRowUIModel } from "@screens/Home/models/InboxUIModel";

import InboxRow from "./index";

const row = new InboxRowUIModel(
  {
    accountId: "account-1",
    amount: 2340,
    currency: "BRL",
    date: new Date(2026, 11, 20).toISOString(),
    description: "Padaria",
    id: "item-1",
    kind: "EXPENSE",
    ownerId: "owner-1",
    sourceText: null,
    tokenName: "iPhone",
  } as InboxItemDTO,
  [],
  "en-US",
);
const testID = "financial.transactions.inboxRow.item-1";

describe("InboxRow (spec 166 FR 15, 18)", () => {
  it("SHOULD render the item with its pill AND the menu button", () => {
    render(
      <InboxRow onDiscard={jest.fn()} onRecord={jest.fn()} row={row} wide />,
    );

    expect(screen.getByTestId(testID)).toBeOnTheScreen();
    expect(screen.getByTestId(`${testID}-pill`)).toBeOnTheScreen();
    expect(screen.getByTestId(`${testID}-menu`)).toBeOnTheScreen();
  });

  it("SHOULD record AND discard from the compact sheet", () => {
    const onRecord = jest.fn();
    const onDiscard = jest.fn();

    render(
      <InboxRow
        onDiscard={onDiscard}
        onRecord={onRecord}
        row={row}
        wide={false}
      />,
    );

    fireEvent.press(screen.getByTestId(testID));
    fireEvent.press(screen.getByTestId(`${testID}-record`));

    expect(onRecord).toHaveBeenCalledWith(row.value);

    fireEvent.press(screen.getByTestId(testID));
    fireEvent.press(screen.getByTestId(`${testID}-discard`));

    expect(onDiscard).toHaveBeenCalledWith(row.value);
  });

  it("SHOULD show no action for an archived family (read only)", () => {
    render(
      <InboxRow
        onDiscard={jest.fn()}
        onRecord={jest.fn()}
        readOnly
        row={row}
        wide
      />,
    );

    expect(screen.queryByTestId(`${testID}-menu`)).toBeNull();
  });
});
