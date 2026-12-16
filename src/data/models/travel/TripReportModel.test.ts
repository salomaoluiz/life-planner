import TripReportModel from "./TripReportModel";

const report = {
  budget: {
    lines: [
      {
        actual: 864000,
        budgeted: 900000,
        categoryId: "c1",
        difference: -36000,
        lineId: "l1",
        state: "WARNING",
      },
    ],
    other: { actual: 159000, budgeted: null, difference: null, state: "NONE" },
    total: 3000000,
    usedBp: 9477,
  },
  categories: [
    {
      amount: 1036000,
      bp: 3644,
      categoryId: "root",
      children: [{ amount: 864000, categoryId: "c1" }],
    },
    { amount: 26000, bp: 91, categoryId: null, children: [] },
  ],
  currencies: [
    { brl: 1788000, currency: "BRL", original: 1788000, rate: null },
    { brl: 1055000, currency: "EUR", original: 172300, rate: "6.1230" },
  ],
  days: [{ amount: 98000, date: "2027-04-12" }],
  lookups: {
    categories: [
      {
        color: "#111",
        icon: "x",
        id: "root",
        name: "Transport",
        parentId: null,
      },
    ],
    users: [{ id: "u1", name: "Ana" }],
  },
  partial: false,
  payers: [{ amount: 2131000, bp: 7495, kind: "FAMILY", userId: null }],
  phases: {
    after: 26000,
    before: 1662000,
    during: 1155000,
    duringPerDay: 77000,
  },
  summary: {
    approxMissing: 2,
    averageSoFar: null,
    days: 15,
    estimated: 124000,
    perDay: 189533,
    perPerson: 710750,
    perPersonPerDay: 47383,
    plannedStillToCome: 0,
    total: 2843000,
  },
  trip: {
    currency: "EUR",
    endDate: "2027-04-26",
    id: "t1",
    name: "Portugal",
    startDate: "2027-04-12",
    status: "DONE",
    travelerCount: 4,
  },
};

describe("TripReportModel.toReport", () => {
  it("SHOULD map every block of the report", () => {
    const result = TripReportModel.toReport(report);

    expect(result.summary).toMatchObject({
      approxMissing: 2,
      averageSoFar: null,
      perPersonPerDay: 47383,
      total: 2843000,
    });
    expect(result.budget?.lines[0]).toMatchObject({
      difference: -36000,
      state: "WARNING",
    });
    expect(result.budget?.other).toMatchObject({
      budgeted: null,
      state: "NONE",
    });
    expect(result.categories[1].categoryId).toBeNull();
    expect(result.categories[0].children).toEqual([
      { amount: 864000, categoryId: "c1" },
    ]);
    expect(result.currencies[1].rate).toBe("6.1230");
    expect(result.exchangeResult).toBeNull();
    expect(result.phases.duringPerDay).toBe(77000);
    expect(result.payers[0].kind).toBe("FAMILY");
    expect(result.lookups.users).toEqual([{ id: "u1", name: "Ana" }]);
    expect(result.trip.travelerCount).toBe(4);
  });

  it("SHOULD map a report without budget AND with empty blocks", () => {
    const result = TripReportModel.toReport({ budget: null });

    expect(result.budget).toBeNull();
    expect(result.categories).toEqual([]);
    expect(result.summary.total).toBe(0);
    expect(result.partial).toBe(false);
  });
});

describe("TripReportModel.toCompare", () => {
  it("SHOULD map the trips, the category rows AND the marks", () => {
    const result = TripReportModel.toCompare({
      categories: [
        {
          amounts: { a: 10, b: 5 },
          key: "transport",
          marks: { highest: "a", lowest: "b" },
          name: "Transport",
          perDay: { a: 2, b: 1 },
        },
        {
          amounts: { a: 1, b: 1 },
          key: "",
          marks: null,
          name: null,
          perDay: {},
        },
      ],
      marks: { budgetUsedBp: null, total: { highest: "a", lowest: "b" } },
      trips: [
        {
          budgetUsedBp: null,
          days: 5,
          id: "a",
          name: "A",
          partial: true,
          perDay: 2,
          perPerson: 3,
          perPersonPerDay: 1,
          status: "IN_PROGRESS",
          total: 10,
          travelers: 2,
        },
      ],
    });

    expect(result.trips[0]).toMatchObject({
      budgetUsedBp: null,
      partial: true,
    });
    expect(result.categories[0].marks).toEqual({ highest: "a", lowest: "b" });
    expect(result.categories[1].name).toBeNull();
    expect(result.marks.total).toEqual({ highest: "a", lowest: "b" });
    expect(result.marks.budgetUsedBp).toBeNull();
  });
});

describe("TripReportModel.toCandidates", () => {
  it("SHOULD map the page AND the default ids", () => {
    expect(
      TripReportModel.toCandidates({
        defaultIds: ["a"],
        items: [
          {
            endDate: "2027-04-26",
            id: "a",
            name: "A",
            startDate: "2027-04-12",
            status: "DONE",
          },
        ],
        nextCursor: "c",
      }),
    ).toEqual({
      defaultIds: ["a"],
      items: [
        {
          endDate: "2027-04-26",
          id: "a",
          name: "A",
          startDate: "2027-04-12",
          status: "DONE",
        },
      ],
      nextCursor: "c",
    });
    expect(TripReportModel.toCandidates({}).nextCursor).toBeNull();
  });
});
