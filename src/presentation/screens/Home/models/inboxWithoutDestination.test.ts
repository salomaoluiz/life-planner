import InboxItemDTO from "@application/dto/financial/InboxItemDTO";

import inboxWithoutDestination from "./inboxWithoutDestination";

function item(patch: Partial<InboxItemDTO>): InboxItemDTO {
  return {
    accountId: null,
    amount: 4200,
    creditCardId: null,
    currency: "BRL",
    kind: "EXPENSE",
    ...patch,
  } as InboxItemDTO;
}

describe("inboxWithoutDestination (spec 166 FR 13)", () => {
  it("SHOULD count only the BRL items without account or card, with their net", () => {
    expect(
      inboxWithoutDestination([
        item({}),
        item({ amount: 1000, kind: "INCOME" }),
        item({ accountId: "account-1" }),
        item({ creditCardId: "card-1" }),
        item({ currency: "USD" }),
      ]),
    ).toEqual({ amountCents: -3200, count: 2 });
  });

  it("SHOULD be empty without items", () => {
    expect(inboxWithoutDestination([])).toEqual({ amountCents: 0, count: 0 });
  });
});
