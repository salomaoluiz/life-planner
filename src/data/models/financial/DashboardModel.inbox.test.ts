import DashboardModel from "./DashboardModel";

describe("DashboardModel with open items (spec 166 FR 8, 14)", () => {
  it("SHOULD read the inbox block of the summary", () => {
    const summary = DashboardModel.summaryFromJSON({
      balance: { current: 1, previous: 0, projectedEnd: null },
      currencies: [],
      currency: "BRL",
      expense: { previous: 0, projected: 4000, realized: 100 },
      inbox: { count: 3, expense: 4000, income: 0, withoutDestination: -1500 },
      income: { previous: 0, projected: 0, realized: 0 },
    });

    expect(summary.inbox).toEqual({
      count: 3,
      expense: 4000,
      income: 0,
      withoutDestination: -1500,
    });
    expect(
      DashboardModel.summaryFromJSON({ currency: "BRL" }).inbox,
    ).toBeUndefined();
  });

  it("SHOULD keep the category bucket without category (null id, inbox true)", () => {
    const totals = DashboardModel.totalsFromJSON({
      groupBy: "CATEGORY",
      items: [
        {
          categoryId: null,
          count: 2,
          hasChildren: false,
          inbox: true,
          name: "",
          projected: 4200,
          realized: 0,
          self: false,
        },
        {
          archived: false,
          categoryId: "food",
          count: 1,
          hasChildren: false,
          name: "Food",
          projected: 0,
          realized: 300,
          self: false,
        },
      ],
      total: 4500,
    });

    expect(totals).toMatchObject({
      items: [
        { categoryId: null, inbox: true, projected: 4200 },
        { categoryId: "food", inbox: undefined },
      ],
    });
  });
});
