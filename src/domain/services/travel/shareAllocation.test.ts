import { allocate, distribution } from "./shareAllocation";

function people(ids: string[]) {
  return ids.map((travelerId, position) => ({ position, travelerId }));
}

describe("allocate", () => {
  it("SHOULD split R$ 100.00 by 3 with the extra cent on the payer's group", () => {
    expect(
      allocate({
        amount: 10000,
        mode: "EQUAL",
        payerGroupTravelerIds: ["a"],
        people: people(["a", "b", "c"]),
      }).map((row) => row.part),
    ).toEqual([3334, 3333, 3333]);
  });

  it("SHOULD follow weights AND keep the sum", () => {
    const result = allocate({
      amount: 10000,
      mode: "WEIGHTS",
      payerGroupTravelerIds: [],
      people: [
        { position: 0, travelerId: "a", weight: 1 },
        { position: 1, travelerId: "b", weight: 1 },
        { position: 2, travelerId: "c", weight: 0.5 },
      ],
    });

    expect(result.map((row) => row.part)).toEqual([4000, 4000, 2000]);
  });

  it("SHOULD use typed amounts that close AND weights when they do not", () => {
    const typed = [
      { amount: 7000, position: 0, travelerId: "a" },
      { amount: 3000, position: 1, travelerId: "b" },
    ];

    expect(
      allocate({
        amount: 10000,
        mode: "AMOUNTS",
        payerGroupTravelerIds: [],
        people: typed,
      }).map((row) => row.part),
    ).toEqual([7000, 3000]);
    expect(
      allocate({
        amount: 20000,
        mode: "AMOUNTS",
        payerGroupTravelerIds: [],
        people: typed,
      }).map((row) => row.part),
    ).toEqual([14000, 6000]);
  });

  it("SHOULD split a negative amount AND answer nothing for nobody or zero weights", () => {
    expect(
      allocate({
        amount: -10000,
        mode: "EQUAL",
        payerGroupTravelerIds: [],
        people: people(["a", "b", "c"]),
      }).map((row) => row.part),
    ).toEqual([-3334, -3333, -3333]);
    expect(
      allocate({
        amount: 100,
        mode: "EQUAL",
        payerGroupTravelerIds: [],
        people: [],
      }),
    ).toEqual([]);
    expect(
      allocate({
        amount: 100,
        mode: "AMOUNTS",
        payerGroupTravelerIds: [],
        people: [{ amount: 0, position: 0, travelerId: "a" }],
      }),
    ).toEqual([{ part: 0, travelerId: "a" }]);
  });
});

describe("distribution", () => {
  it("SHOULD report done, left and over for the amounts mode", () => {
    expect(distribution(10000, "AMOUNTS", [{ amount: 10000 }])).toEqual({
      done: 10000,
      left: 0,
      state: "ok",
    });
    expect(distribution(10000, "AMOUNTS", [{ amount: 6000 }])).toEqual({
      done: 6000,
      left: 4000,
      state: "left",
    });
    expect(distribution(10000, "AMOUNTS", [{ amount: 12000 }])).toEqual({
      done: 12000,
      left: -2000,
      state: "over",
    });
  });

  it("SHOULD always distribute everything in the equal and weights modes", () => {
    expect(distribution(10000, "EQUAL", [])).toEqual({
      done: 10000,
      left: 0,
      state: "ok",
    });
    expect(distribution(10000, "WEIGHTS", [])).toEqual({
      done: 10000,
      left: 0,
      state: "ok",
    });
  });
});
