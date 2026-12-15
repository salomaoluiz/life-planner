import {
  SplitItem,
  TripSplit,
} from "@domain/entities/travel/TripSplitEntities";

import {
  actionOf,
  allZero,
  chipKind,
  groupName,
  initialOf,
  netTone,
  owesVerbKey,
  peopleNames,
  splitMode,
} from "./splitModel";

function nameOf(id: string): string {
  return ({ a: "Ana", p: "Pedro" } as Record<string, string>)[id] ?? id;
}
const solo = {
  key: "TRAVELER:b",
  name: null,
  net: -890,
  paid: 120,
  paidOut: 0,
  received: 0,
  settled: false,
  share: 1010,
  splitNet: -890,
  travelerIds: ["b"],
};

function item(overrides: Partial<SplitItem> = {}): SplitItem {
  return {
    amountBrl: 1,
    amountsAdjusted: false,
    categoryId: null,
    date: "2027-03-14",
    description: "x",
    estimated: false,
    mode: null,
    ourShare: 1,
    parts: null,
    payer: "HOUSEHOLD",
    people: [],
    projected: false,
    state: "UNDECIDED",
    target: { id: "t", kind: "TRANSACTION" },
    ...overrides,
  };
}

describe("splitModel", () => {
  it("SHOULD tell receive, owe AND zero", () => {
    expect(netTone(10)).toBe("receive");
    expect(netTone(-10)).toBe("owe");
    expect(netTone(0)).toBe("zero");
  });

  it("SHOULD name the household, a stored group AND a solo guest", () => {
    expect(
      groupName({ ...solo, key: "HOUSEHOLD", name: null }, nameOf, "Us"),
    ).toBe("Us");
    expect(
      groupName(
        {
          ...solo,
          key: "GROUP:g",
          name: "Ana e Pedro",
          travelerIds: ["a", "p"],
        },
        nameOf,
        "Us",
      ),
    ).toBe("Ana e Pedro");
    expect(groupName({ ...solo, travelerIds: ["a"] }, nameOf, "Us")).toBe(
      "Ana",
    );
    expect(peopleNames({ ...solo, travelerIds: ["a", "p"] }, nameOf)).toBe(
      "Ana, Pedro",
    );
  });

  it("SHOULD use the plural verb for a group of two or more", () => {
    expect(owesVerbKey({ ...solo, travelerIds: ["a", "p"] })).toBe("net.owes");
    expect(owesVerbKey(solo)).toBe("net.owe");
    expect(initialOf(" ana")).toBe("A");
  });

  it("SHOULD read the mode of the section AND the all-zero case", () => {
    function split(over: Partial<TripSplit>): TripSplit {
      return {
        available: true,
        enabled: true,
        groups: [],
        missingRate: [],
        people: [],
        ...over,
      };
    }

    expect(splitMode(undefined)).toBe("hidden");
    expect(splitMode(split({ available: false }))).toBe("hidden");
    expect(splitMode(split({ enabled: false }))).toBe("off");
    expect(splitMode(split({}))).toBe("on");
    expect(allZero(split({ groups: [{ ...solo, net: 0 }] }))).toBe(true);
    expect(allZero(split({ groups: [solo] }))).toBe(false);
  });

  it("SHOULD pick the chip AND the row action of an item", () => {
    expect(chipKind(item())).toBe("undecided");
    expect(chipKind(item({ state: "SHARED" }))).toBe("shared");
    expect(chipKind(item({ state: "OURS" }))).toBe("ours");
    expect(chipKind(item({ target: { id: "g", kind: "GUEST_EXPENSE" } }))).toBe(
      "guest",
    );
    expect(actionOf(item())).toBe("split");
    expect(actionOf(item({ state: "OURS" }))).toBe("edit");
  });
});
