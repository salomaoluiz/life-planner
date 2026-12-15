import { effectOf, overpaidBy } from "./settlementEffect";

const nets = [
  { key: "HOUSEHOLD", net: 183000 },
  { key: "GROUP:g1", net: -94000 },
  { key: "TRAVELER:t3", net: -89000 },
];

describe("effectOf", () => {
  it("SHOULD move +1830/-940 to +1330/-440 WHEN Ana and Pedro pay 500", () => {
    const lines = effectOf(nets, {
      amountBrl: 50000,
      from: "GROUP:g1",
      to: "HOUSEHOLD",
    });

    expect(lines).toEqual([
      { after: 133000, before: 183000, key: "HOUSEHOLD" },
      { after: -44000, before: -94000, key: "GROUP:g1" },
    ]);
  });

  it("SHOULD leave the other groups out", () => {
    const keys = effectOf(nets, {
      amountBrl: 1,
      from: "GROUP:g1",
      to: "HOUSEHOLD",
    }).map((line) => line.key);

    expect(keys).not.toContain("TRAVELER:t3");
  });

  it("SHOULD take the settlement being edited out before applying the new one", () => {
    const after = [
      { key: "HOUSEHOLD", net: 133000 },
      { key: "GROUP:g1", net: -44000 },
    ];
    const lines = effectOf(
      after,
      { amountBrl: 94000, from: "GROUP:g1", to: "HOUSEHOLD" },
      { amountBrl: 50000, from: "GROUP:g1", to: "HOUSEHOLD" },
    );

    expect(lines.find((line) => line.key === "GROUP:g1")?.after).toBe(0);
    expect(lines.find((line) => line.key === "HOUSEHOLD")?.after).toBe(89000);
  });
});

describe("overpaidBy", () => {
  it("SHOULD answer what goes beyond the debt", () => {
    expect(overpaidBy({ after: 6000, before: -94000, key: "g" })).toBe(6000);
  });

  it("SHOULD answer zero WHEN the debt is not exceeded or there is no line", () => {
    expect(overpaidBy({ after: 0, before: -94000, key: "g" })).toBe(0);
    expect(overpaidBy(undefined)).toBe(0);
  });
});
