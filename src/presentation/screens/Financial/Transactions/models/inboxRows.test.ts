import InboxItemDTO from "@application/dto/financial/InboxItemDTO";

import visibleInboxItems from "./inboxRows";
import { EMPTY_FILTERS } from "./transactionFilters";

function item(patch: Partial<InboxItemDTO>): InboxItemDTO {
  return {
    accountId: "account-1",
    categoryId: null,
    creditCardId: null,
    description: "Padaria",
    id: "1",
    kind: "EXPENSE",
    ownerId: "owner-1",
    sourceText: null,
    ...patch,
  } as InboxItemDTO;
}

const base = {
  archivedOwnerIds: new Set<string>(["archived"]),
  ownerFilter: "ALL",
  typeFilter: "ALL" as const,
};

describe("visibleInboxItems (spec 166 FR 15-16)", () => {
  it("SHOULD follow the owner scope AND leave archived families out of All", () => {
    const items = [item({}), item({ id: "2", ownerId: "archived" })];

    expect(visibleInboxItems(items, base).map((row) => row.id)).toEqual(["1"]);
    expect(
      visibleInboxItems(items, { ...base, ownerFilter: "archived" }).map(
        (row) => row.id,
      ),
    ).toEqual(["2"]);
  });

  it("SHOULD follow the type filter", () => {
    const items = [item({}), item({ id: "2", kind: "INCOME" })];

    expect(
      visibleInboxItems(items, { ...base, typeFilter: "INCOME" }).map(
        (row) => row.id,
      ),
    ).toEqual(["2"]);
  });

  it("SHOULD match the account filter, hide for paid, tags, trips and transfers (AC 9)", () => {
    const items = [item({}), item({ accountId: "other", id: "2" })];
    const filters = { ...EMPTY_FILTERS, accountIds: ["account-1"] };

    expect(
      visibleInboxItems(items, { ...base, filters }).map((row) => row.id),
    ).toEqual(["1"]);
    expect(
      visibleInboxItems(items, {
        ...base,
        filters: { ...EMPTY_FILTERS, situation: "PAID" },
      }),
    ).toEqual([]);
    expect(
      visibleInboxItems(items, {
        ...base,
        filters: { ...EMPTY_FILTERS, tagIds: ["tag"] },
      }),
    ).toEqual([]);
    expect(
      visibleInboxItems(items, {
        ...base,
        filters: { ...EMPTY_FILTERS, transfersOnly: true },
      }),
    ).toEqual([]);
    expect(
      visibleInboxItems(items, {
        ...base,
        filters: { ...EMPTY_FILTERS, situation: "UNPAID" },
      }),
    ).toHaveLength(2);
  });

  it("SHOULD keep an upcoming goal transfer for transfers only AND follow either of its accounts (spec 172)", () => {
    const transfer = item({
      id: "t1",
      kind: "TRANSFER",
      toAccountId: "account-2",
      upcoming: true,
    });

    expect(
      visibleInboxItems([item({}), transfer], {
        ...base,
        filters: { ...EMPTY_FILTERS, transfersOnly: true },
      }).map((row) => row.id),
    ).toEqual(["t1"]);
    expect(
      visibleInboxItems([item({}), transfer], {
        ...base,
        filters: { ...EMPTY_FILTERS, accountIds: ["account-2"] },
      }).map((row) => row.id),
    ).toEqual(["t1"]);
  });

  it("SHOULD hide the upcoming rows when the include switch is off, keeping the open ones (spec 172)", () => {
    const items = [item({}), item({ id: "u1", upcoming: true })];

    expect(
      visibleInboxItems(items, { ...base, includeUpcoming: false }).map(
        (row) => row.id,
      ),
    ).toEqual(["1"]);
    expect(visibleInboxItems(items, base)).toHaveLength(2);
  });

  it("SHOULD match a category only by an item that has one AND the text ignoring accents", () => {
    const items = [
      item({ categoryId: "food" }),
      item({ id: "2" }),
      item({ description: "Pão", id: "3", sourceText: "Cartão Azul" }),
    ];

    expect(
      visibleInboxItems(items, {
        ...base,
        filters: { ...EMPTY_FILTERS, categoryIds: ["food"] },
      }).map((row) => row.id),
    ).toEqual(["1"]);
    expect(
      visibleInboxItems(items, {
        ...base,
        filters: { ...EMPTY_FILTERS, search: "CARTAO" },
      }).map((row) => row.id),
    ).toEqual(["3"]);
  });

  it("SHOULD split by origin", () => {
    const items = [item({}), item({ creditCardId: "card", id: "2" })];

    expect(
      visibleInboxItems(items, {
        ...base,
        filters: { ...EMPTY_FILTERS, origin: "CARD" },
      }).map((row) => row.id),
    ).toEqual(["2"]);
  });
});
