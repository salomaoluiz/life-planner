import TripSavingsModel from "./TripSavingsModel";

const goal = {
  alreadyPaid: 380000,
  deadline: "2027-10-09",
  followBudget: true,
  id: "g1",
  left: 880000,
  monthsLeft: 11,
  percentBp: 4133,
  perMonth: 80000,
  previousMonth: { needed: 80000, saved: 30000 },
  readOnly: false,
  result: null,
  saved: 240000,
  sources: [
    {
      accountId: "acc-1",
      accountType: "SAVINGS",
      archived: false,
      cap: null,
      counted: 160000,
      currency: "BRL",
      id: "s1",
      kind: "ACCOUNT",
      name: "Trip piggy bank",
      rateMissing: false,
      value: 160000,
    },
    {
      archived: true,
      assetClass: "FIXED_INCOME",
      assetId: "ast-1",
      cap: 5000,
      counted: 5000,
      id: "s2",
      kind: "ASSET",
      name: "Trip CDB",
      value: 80000,
      valueKind: "NET_ESTIMATE",
    },
  ],
  state: "BEHIND",
  target: 1500000,
  targetSource: "BUDGET",
  thisMonth: 45000,
  transfer: {
    amount: 60000,
    belowNeed: true,
    dayOfMonth: 5,
    endDate: "2027-10-05",
    fromAccountName: "Checking",
    nextTransferId: "tr-1",
    recurrenceId: "rec-1",
    toAccountName: "Trip piggy bank",
  },
};

describe("TripSavingsModel", () => {
  it("SHOULD map a goal with its sources, the previous month and the transfer", () => {
    const result = TripSavingsModel.toResult({
      goal,
      readOnly: false,
      transferUnlinked: true,
    });

    expect(result.transferUnlinked).toBe(true);
    expect(result.goal).toMatchObject({
      alreadyPaid: 380000,
      followBudget: true,
      monthsLeft: 11,
      perMonth: 80000,
      previousMonth: { needed: 80000, saved: 30000 },
      state: "BEHIND",
      targetSource: "BUDGET",
      thisMonth: 45000,
      transfer: {
        belowNeed: true,
        nextTransferId: "tr-1",
        toAccountName: "Trip piggy bank",
      },
    });
    expect(result.goal?.sources[0]).toMatchObject({
      accountId: "acc-1",
      kind: "ACCOUNT",
      rateMissing: false,
    });
    expect(result.goal?.sources[1]).toMatchObject({
      archived: true,
      cap: 5000,
      kind: "ASSET",
      valueKind: "NET_ESTIMATE",
    });
  });

  it("SHOULD map a missing goal AND the nulls of a finished one", () => {
    expect(TripSavingsModel.toResult({ goal: null, readOnly: true })).toEqual({
      goal: null,
      readOnly: true,
      transferUnlinked: false,
    });

    const finished = TripSavingsModel.toGoal({
      ...goal,
      monthsLeft: null,
      perMonth: null,
      previousMonth: null,
      result: {
        alreadyPaid: 910000,
        at: "2027-10-09",
        percentBp: 9467,
        saved: 510000,
        total: 1420000,
      },
      sources: [],
      state: "FINISHED",
      targetSource: "FIXED",
      thisMonth: null,
      transfer: {
        ...goal.transfer,
        belowNeed: null,
        endDate: null,
        nextTransferId: null,
      },
    });

    expect(finished).toMatchObject({
      monthsLeft: null,
      perMonth: null,
      result: { percentBp: 9467, total: 1420000 },
      targetSource: "FIXED",
      thisMonth: null,
      transfer: { belowNeed: null, endDate: null, nextTransferId: null },
    });
  });

  it("SHOULD map the candidates", () => {
    expect(
      TripSavingsModel.toCandidates({
        accounts: [
          {
            balance: 160000,
            currency: "BRL",
            id: "a",
            name: "Piggy",
            type: "SAVINGS",
          },
        ],
        assets: [
          { assetClass: "FIXED_INCOME", id: "i", name: "CDB", value: 80000 },
        ],
      }),
    ).toEqual({
      accounts: [
        {
          balance: 160000,
          currency: "BRL",
          id: "a",
          name: "Piggy",
          type: "SAVINGS",
        },
      ],
      assets: [
        { assetClass: "FIXED_INCOME", id: "i", name: "CDB", value: 80000 },
      ],
    });
    expect(TripSavingsModel.toCandidates({})).toEqual({
      accounts: [],
      assets: [],
    });
  });

  it("SHOULD build the save body: the id by kind AND no target when it follows the budget", () => {
    const sources = [
      { capAmount: null, id: "acc-1", kind: "ACCOUNT" as const },
      { capAmount: 100000, id: "ast-1", kind: "ASSET" as const },
    ];

    expect(
      TripSavingsModel.toSaveBody({
        deadline: "2027-10-09",
        followBudget: true,
        sources,
        targetAmount: 999,
      }),
    ).toEqual({
      deadline: "2027-10-09",
      followBudget: true,
      sources: [
        { accountId: "acc-1", capAmount: null, kind: "ACCOUNT" },
        { assetId: "ast-1", capAmount: 100000, kind: "ASSET" },
      ],
      targetAmount: null,
    });
    expect(
      TripSavingsModel.toSaveBody({
        deadline: "2027-10-09",
        followBudget: false,
        sources: [],
        targetAmount: 1200000,
      }),
    ).toMatchObject({ targetAmount: 1200000 });
  });
});
