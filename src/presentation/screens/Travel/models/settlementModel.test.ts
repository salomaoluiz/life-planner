import { TripSettlement } from "@domain/entities/travel/TripSettlementEntities";
import { SplitGroup } from "@domain/entities/travel/TripSplitEntities";

import {
  chipsOf,
  financeDirection,
  financeModesFor,
  isOpen,
  isSmallDebt,
  labelOfKey,
} from "./settlementModel";

function group(overrides: Partial<SplitGroup> = {}): SplitGroup {
  return {
    key: "GROUP:g",
    name: "Ana e Pedro",
    net: -94000,
    paid: 0,
    paidOut: 0,
    received: 0,
    settled: false,
    share: 0,
    splitNet: -94000,
    travelerIds: ["a", "p"],
    ...overrides,
  };
}
function settlement(overrides: Partial<TripSettlement> = {}): TripSettlement {
  return {
    amount: 50000,
    amountBrl: 50000,
    canEdit: true,
    currency: "BRL",
    date: "2027-03-22",
    financeMode: "NONE",
    from: "GROUP:g",
    fromTravelerIds: [],
    fxRate: null,
    fxRateSource: null,
    id: "s-1",
    internal: false,
    kind: "PAYMENT",
    note: null,
    to: "HOUSEHOLD",
    toTravelerIds: [],
    transaction: null,
    ...overrides,
  };
}

describe("chipsOf", () => {
  it("SHOULD say where the money went", () => {
    expect(chipsOf(settlement({ financeMode: "CREATE" }))).toEqual(["finance"]);
    expect(chipsOf(settlement({ financeMode: "LINK" }))).toEqual(["linked"]);
    expect(chipsOf(settlement())).toEqual(["tripOnly"]);
  });

  it("SHOULD flag waived AND internal settlements", () => {
    expect(chipsOf(settlement({ internal: true, kind: "WAIVED" }))).toEqual([
      "waived",
      "internal",
    ]);
  });
});

describe("labelOfKey", () => {
  function nameOf(id: string): string {
    return id;
  }

  it("SHOULD name the group, the household AND an unknown key", () => {
    expect(labelOfKey("GROUP:g", [group()], nameOf, "Us")).toBe("Ana e Pedro");
    expect(
      labelOfKey(
        "HOUSEHOLD",
        [group({ key: "HOUSEHOLD", name: null })],
        nameOf,
        "Us",
      ),
    ).toBe("Us");
    expect(labelOfKey(null, [group()], nameOf, "Us")).toBe("");
  });
});

describe("finance", () => {
  it("SHOULD tell the direction of the household side", () => {
    expect(financeDirection("GROUP:g", "HOUSEHOLD")).toBe("IN");
    expect(financeDirection("HOUSEHOLD", "TRAVELER:b")).toBe("OUT");
    expect(financeDirection("GROUP:g", "TRAVELER:b")).toBe("none");
  });

  it("SHOULD offer Finances only when the household is a side AND it is not waived", () => {
    expect(financeModesFor("GROUP:g", "HOUSEHOLD", false)).toEqual([
      "CREATE",
      "LINK",
      "NONE",
    ]);
    expect(financeModesFor("GROUP:g", "HOUSEHOLD", true)).toEqual(["NONE"]);
    expect(financeModesFor("GROUP:g", "TRAVELER:b", false)).toEqual(["NONE"]);
  });
});

describe("debts", () => {
  it("SHOULD find a debt under R$ 1", () => {
    expect(isSmallDebt(group({ net: -40 }))).toBe(true);
    expect(isSmallDebt(group({ net: -100 }))).toBe(false);
    expect(isSmallDebt(group({ net: 40 }))).toBe(false);
  });

  it("SHOULD tell an open group", () => {
    expect(isOpen(group())).toBe(true);
    expect(isOpen(group({ net: 0 }))).toBe(false);
  });
});
