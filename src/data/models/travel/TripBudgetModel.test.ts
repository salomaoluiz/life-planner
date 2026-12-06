import TripBudgetModel from "./TripBudgetModel";

describe("TripBudgetModel", () => {
  it("SHOULD map a missing budget to null AND keep the readOnly flag", () => {
    expect(
      TripBudgetModel.toResult({
        budget: null,
        lookups: { categories: [] },
        readOnly: true,
      }),
    ).toEqual({ budget: null, categories: [], readOnly: true });
  });

  it("SHOULD map the destination figure AND an Others amount that is not set", () => {
    const result = TripBudgetModel.toTripBudget({
      lines: [],
      other: {
        amount: 100,
        estimated: 0,
        planned: 0,
        spent: 5,
        state: "OK",
        usedBp: 500,
      },
      total: {
        amount: 100,
        approxMissing: 1,
        destinationRemaining: {
          amount: 77700,
          currency: "EUR",
          rate: "6.1234",
          rateDate: "2027-04-14",
        },
        estimated: 0,
        planned: 0,
        remaining: 95,
        spent: 5,
        state: "OK",
        usedBp: 500,
      },
      updatedAt: "2027-04-14T12:00:00.000Z",
    });

    expect(result.other.amount).toBe(100);
    expect(result.total.destinationRemaining?.currency).toBe("EUR");
    expect(result.total.approxMissing).toBe(1);
  });

  it("SHOULD build the save body with the lines in order AND a null Others", () => {
    expect(
      TripBudgetModel.toSaveBody(
        [
          { amount: 2, categoryId: "b", inDaily: false },
          { amount: 1, categoryId: "a", inDaily: true },
        ],
        null,
        false,
      ),
    ).toEqual({
      lines: [
        { amount: 2, categoryId: "b", inDaily: false },
        { amount: 1, categoryId: "a", inDaily: true },
      ],
      otherAmount: null,
      otherInDaily: false,
    });
  });

  it("SHOULD map the categories with the archived flag", () => {
    expect(
      TripBudgetModel.toCategory({
        archived: true,
        color: "#111111",
        icon: "bed",
        id: "c",
        name: "Hotels",
      }),
    ).toEqual({
      archived: true,
      color: "#111111",
      icon: "bed",
      id: "c",
      name: "Hotels",
    });
  });
});
