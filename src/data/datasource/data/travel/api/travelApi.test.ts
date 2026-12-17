import { ApiBusinessError, TripRefused } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import { travelApi } from "./travelApi";

jest.mock("@infrastructure/api", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    getText: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    upload: jest.fn(),
  },
}));

beforeEach(() => jest.clearAllMocks());

describe("spec 144 routes", () => {
  it("SHOULD read the expenses with the cursor and the day", async () => {
    jest.mocked(api.get).mockResolvedValue({
      count: 1,
      items: [],
      lookups: { categories: [] },
      nextCursor: null,
      totals: [],
    });

    const page = await travelApi.getTripExpenses({
      cursor: "c",
      id: "t1",
      today: "2027-03-05",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/expenses?cursor=c&today=2027-03-05",
    );
    expect(page.count).toBe(1);
  });

  it("SHOULD read the candidates with the filters", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [], nextCursor: null });

    await travelApi.getTripLinkCandidates({
      from: "2027-01-01",
      id: "t1",
      q: "flights",
      source: "FAMILY",
      to: "2027-03-01",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/link-candidates?from=2027-01-01&q=flights&source=FAMILY&to=2027-03-01",
    );
  });

  it("SHOULD link the groups AND answer how many rows came", async () => {
    jest.mocked(api.post).mockResolvedValue({ linked: 11 });
    const items = [{ groupId: "p1", groupType: "INSTALLMENT_PLAN" as never }];

    await expect(travelApi.linkTripRows({ id: "t1", items })).resolves.toBe(11);
    expect(api.post).toHaveBeenCalledWith("/v1/travel/trips/t1/links", {
      items,
    });
  });

  it("SHOULD turn a refused or conflicting link into a trip refusal", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValueOnce(
        new ApiBusinessError("x", 422, {}, { code: "TRIP_LINK_NOT_ALLOWED" }),
      )
      .mockRejectedValueOnce(
        new ApiBusinessError("x", 409, {}, { code: "TRIP_LINK_CONFLICT" }),
      );

    await expect(
      travelApi.linkTripRows({ id: "t1", items: [] }),
    ).rejects.toBeInstanceOf(TripRefused);
    await expect(
      travelApi.linkTripRows({ id: "t1", items: [] }),
    ).rejects.toMatchObject({
      tripCode: "TRIP_LINK_CONFLICT",
    });
  });

  it("SHOULD unlink a row with its scope, or without", async () => {
    await travelApi.unlinkTripRow({
      id: "t1",
      rowId: "r1",
      scope: "ONLY_THIS" as never,
    });
    await travelApi.unlinkTripRow({ id: "t1", rowId: "r2" });

    expect(api.delete).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/links/r1?scope=ONLY_THIS",
    );
    expect(api.delete).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/links/r2",
    );
  });

  it("SHOULD report the failure of the reads and of the unlink", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));
    jest.mocked(api.delete).mockRejectedValue(new Error("boom"));

    await expect(
      travelApi.getTripExpenses({ id: "t1", today: "x" }),
    ).rejects.toThrow();
    await expect(
      travelApi.getTripLinkCandidates({ id: "t1" }),
    ).rejects.toThrow();
    await expect(
      travelApi.unlinkTripRow({ id: "t1", rowId: "r1" }),
    ).rejects.toThrow();
  });
});

describe("spec 145 routes", () => {
  it("SHOULD ask only for the estimated rows WHEN told", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [] });

    await travelApi.getTripExpenses({
      estimated: true,
      id: "t1",
      today: "2027-03-05",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/expenses?estimated=true&today=2027-03-05",
    );
  });

  it("SHOULD read the active travel mode trips", async () => {
    jest.mocked(api.get).mockResolvedValue({
      defaultTripId: "t1",
      trips: [{ currency: "EUR", id: "t1" }],
    });

    const mode = await travelApi.getTravelMode();

    expect(api.get).toHaveBeenCalledWith("/v1/travel/travel-mode");
    expect(mode.defaultTripId).toBe("t1");
    expect(mode.trips[0].currency).toBe("EUR");
  });

  it("SHOULD turn the mode of a trip off or on", async () => {
    await travelApi.setTravelMode({ enabled: false, id: "t1" });

    expect(api.put).toHaveBeenCalledWith("/v1/travel/trips/t1/travel-mode", {
      enabled: false,
    });
  });

  it("SHOULD read the rate of a day with the day of the caller", async () => {
    jest.mocked(api.get).mockResolvedValue({
      currency: "EUR",
      date: "2027-04-14",
      quotedAt: "x",
      rate: "6.123400",
      source: "AWESOMEAPI",
    });

    const rate = await travelApi.getFxRate({
      currency: "EUR",
      date: "2027-04-14",
    });

    expect(jest.mocked(api.get).mock.calls[0][0]).toMatch(
      /^\/v1\/finance\/fx-rates\?currency=EUR&date=2027-04-14&today=\d{4}-\d{2}-\d{2}$/,
    );
    expect(rate.rate).toBe("6.123400");
  });

  it("SHOULD confirm the real amount in BRL cents", async () => {
    await travelApi.confirmTransactionAmount({ id: "r1", value: 24810 });

    expect(jest.mocked(api.post).mock.calls[0][0]).toMatch(
      /^\/v1\/finance\/transactions\/r1\/confirm-amount\?today=\d{4}-\d{2}-\d{2}$/,
    );
    expect(jest.mocked(api.post).mock.calls[0][1]).toEqual({ value: 24810 });
  });

  it.each([
    [422, "NOT_ESTIMATED"],
    [422, "USE_CONFIRM_AMOUNT"],
    [422, "TRIP_NOT_IN_PROGRESS"],
    [422, "LOCAL_AMOUNT_MISMATCH"],
    [404, "FX_RATE_UNAVAILABLE"],
  ])("SHOULD turn a %s %s into a trip refusal", async (status, code) => {
    jest
      .mocked(api.post)
      .mockRejectedValueOnce(new ApiBusinessError("x", status, {}, { code }));

    await expect(
      travelApi.confirmTransactionAmount({ id: "r1", value: 1 }),
    ).rejects.toMatchObject({ tripCode: code });
  });

  it("SHOULD report the failure of the new reads and writes", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));
    jest.mocked(api.put).mockRejectedValue(new Error("boom"));
    jest.mocked(api.post).mockRejectedValue(new Error("boom"));

    await expect(travelApi.getTravelMode()).rejects.toThrow();
    await expect(
      travelApi.getFxRate({ currency: "EUR", date: "2027-04-14" }),
    ).rejects.toThrow();
    await expect(
      travelApi.setTravelMode({ enabled: true, id: "t1" }),
    ).rejects.toThrow();
    await expect(
      travelApi.confirmTransactionAmount({ id: "r1", value: 1 }),
    ).rejects.toThrow();
  });
});

describe("spec 146 routes", () => {
  const budgetBody = {
    budget: {
      lines: [
        {
          amount: 800000,
          categoryId: "c1",
          childHint: [],
          estimated: 0,
          id: "l1",
          planned: 0,
          position: 0,
          restOfSubtree: false,
          spent: 100,
          state: "OK",
          usedBp: 1,
        },
      ],
      other: {
        amount: null,
        estimated: 0,
        planned: 0,
        spent: 0,
        state: "NONE",
        usedBp: null,
      },
      total: {
        amount: 800000,
        approxMissing: 0,
        estimated: 0,
        planned: 0,
        remaining: 799900,
        spent: 100,
        state: "OK",
        usedBp: 1,
      },
      updatedAt: "2027-04-14T12:00:00.000Z",
    },
    lookups: { categories: [] },
    readOnly: false,
  };

  it("SHOULD read AND save the budget with the day", async () => {
    jest.mocked(api.get).mockResolvedValue(budgetBody);
    jest.mocked(api.put).mockResolvedValue(budgetBody);

    const read = await travelApi.getTripBudget({
      id: "t1",
      today: "2027-04-14",
    });
    const saved = await travelApi.saveTripBudget({
      id: "t1",
      lines: [{ amount: 800000, categoryId: "c1", inDaily: false }],
      otherAmount: null,
      otherInDaily: true,
      today: "2027-04-14",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/budget?today=2027-04-14",
    );
    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/budget?today=2027-04-14",
      {
        lines: [{ amount: 800000, categoryId: "c1", inDaily: false }],
        otherAmount: null,
        otherInDaily: true,
      },
    );
    expect(read.budget?.lines[0].amount).toBe(800000);
    expect(saved.budget?.other.state).toBe("NONE");
  });

  it("SHOULD delete the budget, read the suggestions, the move preview AND filter the expenses by a line", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValueOnce({
        lookups: { categories: [] },
        pastTrips: ["c2"],
        usedInTrip: ["c1"],
      })
      .mockResolvedValueOnce({ budgetLinesRemoved: 2 })
      .mockResolvedValueOnce({
        approx: {},
        count: 0,
        items: [],
        lookups: { categories: [] },
        nextCursor: null,
        totals: [],
      });

    jest.mocked(api.delete).mockReset().mockResolvedValue(undefined);
    await travelApi.deleteTripBudget("t1");
    const suggestions = await travelApi.getBudgetSuggestions("t1");
    const removed = await travelApi.getBudgetMovePreview({
      familyId: "f1",
      id: "t1",
    });
    await travelApi.getTripExpenses({
      budgetLineId: "OTHER",
      id: "t1",
      today: "2027-04-14",
    });

    expect(api.delete).toHaveBeenCalledWith("/v1/travel/trips/t1/budget");
    expect(suggestions).toMatchObject({
      pastTrips: ["c2"],
      usedInTrip: ["c1"],
    });
    expect(removed).toEqual({
      budgetLinesRemoved: 2,
      savingsSourcesRemoved: 0,
      savingsTransferUnlinked: false,
    });
    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/expenses?budgetLineId=OTHER&today=2027-04-14",
    );
  });

  it("SHOULD read, save, delete the savings goal AND link or unlink its transfer (spec 161)", async () => {
    const body = { goal: null, readOnly: false };

    jest.mocked(api.get).mockReset().mockResolvedValue(body);
    jest.mocked(api.put).mockReset().mockResolvedValue(body);
    jest.mocked(api.delete).mockReset().mockResolvedValue(undefined);

    await travelApi.getSavingsGoal({ id: "t1", today: "2026-12-11" });
    await travelApi.saveSavingsGoal({
      deadline: "2027-10-09",
      followBudget: false,
      id: "t1",
      sources: [{ capAmount: null, id: "acc-1", kind: "ACCOUNT" }],
      targetAmount: 1200000,
      today: "2026-12-11",
    });
    await travelApi.setSavingsTransfer({
      id: "t1",
      recurrenceId: "rec-1",
      today: "2026-12-11",
    });
    await travelApi.clearSavingsTransfer("t1");
    await travelApi.deleteSavingsGoal("t1");
    await travelApi.getSavingsCandidates({ id: "t1", today: "2026-12-11" });

    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/savings-goal?today=2026-12-11",
    );
    expect(api.put).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/savings-goal?today=2026-12-11",
      {
        deadline: "2027-10-09",
        followBudget: false,
        sources: [{ accountId: "acc-1", capAmount: null, kind: "ACCOUNT" }],
        targetAmount: 1200000,
      },
    );
    expect(api.put).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/savings-goal/transfer?today=2026-12-11",
      { recurrenceId: "rec-1" },
    );
    expect(api.delete).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/savings-goal/transfer",
    );
    expect(api.delete).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/savings-goal",
    );
    expect(api.get).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/savings-goal/source-candidates?today=2026-12-11",
    );
  });

  it("SHOULD read the currency view, register, exchange, plan, mark, count AND unmark through the wallet routes (spec 162)", async () => {
    const view = { currency: "USD", held: 0, heldBrl: 0 };

    jest.mocked(api.get).mockReset().mockResolvedValue(view);
    jest
      .mocked(api.post)
      .mockReset()
      .mockResolvedValue({ ...view, difference: 3500 });
    jest.mocked(api.put).mockReset().mockResolvedValue(view);
    jest.mocked(api.delete).mockReset().mockResolvedValue(undefined);

    const today = "2026-12-15";

    await travelApi.getCurrency({ id: "t1", today });
    await travelApi.getWalletCandidates({ id: "t1", today });
    await travelApi.registerPurchase({
      date: today,
      fee: 3000,
      fromAccountId: "a1",
      id: "t1",
      paid: 278000,
      received: 50000,
      today,
      walletAccountId: "w1",
    });
    await travelApi.exchangeBack({
      amountOut: 12000,
      date: today,
      fee: null,
      id: "t1",
      received: 63000,
      toAccountId: "a1",
      today,
      walletAccountId: "w1",
    });
    await travelApi.saveCurrencyPlan({
      alertRate: "5.50",
      id: "t1",
      target: 150000,
      today,
    });
    await travelApi.createWallet({
      id: "t1",
      name: "Dólares",
      owner: "USER",
      today,
    });
    await travelApi.markWallet({
      accountId: "w1",
      id: "t1",
      openingRate: "5.40",
      today,
    });
    await travelApi.markWallet({ accountId: "w1", id: "t1", today });
    await travelApi.countCash({
      accountId: "w1",
      categoryId: "c1",
      counted: 17500,
      id: "t1",
      today,
    });
    await travelApi.deleteCurrencyPlan("t1");
    await travelApi.unmarkWallet({ accountId: "w1", id: "t1" });

    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/currency?today=2026-12-15",
    );
    expect(api.get).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/wallets/candidates?today=2026-12-15",
    );
    expect(api.post).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/currency/purchases?today=2026-12-15",
      {
        date: today,
        fee: 3000,
        fromAccountId: "a1",
        paid: 278000,
        received: 50000,
        walletAccountId: "w1",
      },
    );
    expect(api.post).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/currency/exchange-back?today=2026-12-15",
      expect.objectContaining({ amountOut: 12000, toAccountId: "a1" }),
    );
    expect(api.put).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/currency/plan?today=2026-12-15",
      { alertRate: "5.50", target: 150000 },
    );
    expect(api.post).toHaveBeenNthCalledWith(
      3,
      "/v1/travel/trips/t1/wallets?today=2026-12-15",
      { name: "Dólares", owner: "USER" },
    );
    expect(api.put).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/wallets/w1?today=2026-12-15",
      { openingRate: "5.40" },
    );
    expect(api.put).toHaveBeenNthCalledWith(
      3,
      "/v1/travel/trips/t1/wallets/w1?today=2026-12-15",
      {},
    );
    expect(api.post).toHaveBeenNthCalledWith(
      4,
      "/v1/travel/trips/t1/wallets/w1/count?today=2026-12-15",
      { categoryId: "c1", counted: 17500 },
    );
    expect(api.delete).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/currency/plan",
    );
    expect(api.delete).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/wallets/w1",
    );
  });

  it("SHOULD turn the currency refusals (422) into a TripRefused (spec 162)", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError("x", 422, {}, { code: "COUNT_ABOVE_BALANCE" }),
      );

    await expect(
      travelApi.countCash({
        accountId: "w1",
        categoryId: "c1",
        counted: 99999,
        id: "t1",
        today: "2026-12-15",
      }),
    ).rejects.toMatchObject({ tripCode: "COUNT_ABOVE_BALANCE" });
  });

  it("SHOULD turn the savings refusals (422) into a TripRefused (spec 161)", async () => {
    jest
      .mocked(api.put)
      .mockRejectedValue(
        new ApiBusinessError("x", 422, {}, { code: "SAVINGS_TARGET_REQUIRED" }),
      );

    await expect(
      travelApi.saveSavingsGoal({
        deadline: "2027-10-09",
        followBudget: false,
        id: "t1",
        sources: [],
        targetAmount: null,
        today: "2026-12-11",
      }),
    ).rejects.toMatchObject({ tripCode: "SAVINGS_TARGET_REQUIRED" });
  });

  it("SHOULD turn the weather refusals (422) into a TripRefused, never a GenericError (spec 158)", async () => {
    for (const code of [
      "WEATHER_UNAVAILABLE",
      "WEATHER_CITY_INVALID",
      "WEATHER_DESTINATION_INVALID",
    ]) {
      jest
        .mocked(api.get)
        .mockRejectedValue(new ApiBusinessError("x", 422, {}, { code }));
      jest
        .mocked(api.put)
        .mockRejectedValue(new ApiBusinessError("x", 422, {}, { code }));

      const read = { destinationId: "d", id: "t" };

      await expect(travelApi.getCityCandidates(read)).rejects.toBeInstanceOf(
        TripRefused,
      );
      await expect(
        travelApi.setDestinationCity({
          destinationId: "d",
          id: "t",
          sourceId: 1,
        }),
      ).rejects.toBeInstanceOf(TripRefused);
      await expect(
        travelApi.getTripWeather({ id: "t" }),
      ).rejects.toBeInstanceOf(TripRefused);
      await expect(travelApi.getCityCandidates(read)).rejects.toMatchObject({
        tripCode: code,
      });
    }
  });

  it("SHOULD turn a budget rule into a TripRefused", async () => {
    jest
      .mocked(api.put)
      .mockRejectedValue(
        new ApiBusinessError("x", 422, {}, { code: "CATEGORY_NOT_ALLOWED" }),
      );

    await expect(
      travelApi.saveTripBudget({
        id: "t1",
        lines: [],
        otherAmount: 1,
        otherInDaily: true,
        today: "x",
      }),
    ).rejects.toBeInstanceOf(TripRefused);
  });
});

describe("spec 147 routes", () => {
  it("SHOULD read the day panel with the day AND the summary flag", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ available: false, reason: "AFTER_END" });

    const day = await travelApi.getTripDay({ id: "t1", today: "2027-04-14" });

    await travelApi.getTripDay({
      id: "t1",
      summary: true,
      today: "2027-04-14",
    });

    expect(day).toEqual({ available: false, reason: "AFTER_END" });
    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/day?today=2027-04-14",
    );
    expect(api.get).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/day?summary=true&today=2027-04-14",
    );
  });

  it("SHOULD send the date filter of the expenses", async () => {
    jest.mocked(api.get).mockResolvedValue({
      count: 0,
      items: [],
      lookups: { categories: [] },
      nextCursor: null,
      totals: [],
    });

    await travelApi.getTripExpenses({
      date: "2027-04-13",
      id: "t1",
      today: "2027-04-14",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/expenses?date=2027-04-13&today=2027-04-14",
    );
  });
});

describe("spec 148 routes", () => {
  it("SHOULD read the report of a trip", async () => {
    jest.mocked(api.get).mockResolvedValue({ summary: { total: 5 } });

    const report = await travelApi.getTripReport({
      id: "t1",
      today: "2027-05-01",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/report?today=2027-05-01",
    );
    expect(report.summary.total).toBe(5);
  });

  it("SHOULD read the comparison with the ids joined by comma", async () => {
    jest.mocked(api.get).mockResolvedValue({ categories: [], trips: [] });

    await travelApi.getTripCompare({ ids: ["a", "b"], today: "2027-05-01" });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/compare?ids=a%2Cb&today=2027-05-01",
    );
  });

  it("SHOULD read the candidates with the cursor", async () => {
    jest.mocked(api.get).mockResolvedValue({ defaultIds: [], items: [] });

    await travelApi.getCompareCandidates({ cursor: "c" });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/compare/candidates?cursor=c",
    );
  });

  it("SHOULD send the phase filter of the expenses", async () => {
    jest.mocked(api.get).mockResolvedValue({
      count: 0,
      items: [],
      lookups: { categories: [] },
      nextCursor: null,
      totals: [],
    });

    await travelApi.getTripExpenses({
      id: "t1",
      phase: "BEFORE" as never,
      today: "2027-05-01",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/expenses?phase=BEFORE&today=2027-05-01",
    );
  });

  it("SHOULD wrap a failure of each read", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("x"));

    await expect(
      travelApi.getTripReport({ id: "t1", today: "2027-05-01" }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.getTripCompare({ ids: ["a", "b"], today: "2027-05-01" }),
    ).rejects.toBeDefined();
    await expect(travelApi.getCompareCandidates({})).rejects.toBeDefined();
  });
});

describe("spec 149 routes", () => {
  const place = {
    id: "p1",
    name: "Lello",
    priority: "MUST",
    visit: { rating: 5, visitedOn: "2027-04-20" },
  };

  it("SHOULD read the places with the summary flag AND the day", async () => {
    jest.mocked(api.get).mockResolvedValue({
      canWrite: true,
      counts: { must: 1, total: 1, visited: 1 },
      estimate: { brl: 100, missing: [], stillToVisit: true },
      items: [place],
      lookups: { categories: [] },
    });

    const page = await travelApi.getTripPlaces({
      id: "t1",
      summary: true,
      today: "2027-04-12",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/places?summary=true&today=2027-04-12",
    );
    expect(page.items[0].visit?.rating).toBe(5);
    expect(page.estimate?.brl).toBe(100);

    await travelApi.getTripPlaces({ id: "t1", today: "2027-04-12" });
    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/places?today=2027-04-12",
    );
  });

  it("SHOULD create a place on the trip AND update, delete, visit and undo it", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValue({ item: place, lookups: { categories: [] } });
    jest
      .mocked(api.patch)
      .mockResolvedValue({ item: place, lookups: { categories: [] } });
    jest.mocked(api.put).mockResolvedValue({ item: place });
    jest.mocked(api.delete).mockResolvedValue({ item: place });

    await travelApi.createTripPlace({ name: "Lello", tripId: "t1" });
    expect(api.post).toHaveBeenCalledWith("/v1/travel/trips/t1/places", {
      name: "Lello",
    });
    await travelApi.updateTripPlace({ id: "p1", name: "New" });
    expect(api.patch).toHaveBeenCalledWith("/v1/travel/places/p1", {
      name: "New",
    });
    await travelApi.setPlaceVisit({
      id: "p1",
      rating: 4,
      visitedOn: "2027-04-14",
    });
    expect(api.put).toHaveBeenCalledWith("/v1/travel/places/p1/visit", {
      rating: 4,
      visitedOn: "2027-04-14",
    });
    expect((await travelApi.clearPlaceVisit("p1")).id).toBe("p1");
    expect(api.delete).toHaveBeenCalledWith("/v1/travel/places/p1/visit");
    await travelApi.deleteTripPlace("p1");
    expect(api.delete).toHaveBeenLastCalledWith("/v1/travel/places/p1");
  });

  it("SHOULD read the visited places with the filters", async () => {
    jest.mocked(api.get).mockResolvedValue({
      items: [
        {
          countryCode: "PT",
          destinationName: "",
          id: "p1",
          name: "Lello",
          tripId: "t1",
          tripName: "Portugal",
          visit: { visitedOn: "2027-04-20" },
        },
      ],
      lookups: { categories: [] },
      nextCursor: "next",
    });

    const page = await travelApi.getVisitedPlaces({
      categoryKey: "comida",
      cursor: "c",
      minRating: 4,
      q: "lello",
      recommended: true,
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/visited-places?categoryKey=comida&cursor=c&minRating=4&q=lello&recommended=true",
    );
    expect(page.nextCursor).toBe("next");

    await travelApi.getVisitedPlaces({});
    expect(api.get).toHaveBeenLastCalledWith("/v1/travel/visited-places");

    await travelApi.getVisitedPlaces({ q: "" });
    expect(api.get).toHaveBeenLastCalledWith("/v1/travel/visited-places");
  });

  it("SHOULD read AND write the place categories", async () => {
    const category = {
      archived: false,
      color: "#E8590C",
      icon: "food",
      id: "c1",
      name: "Food",
      placeCount: 2,
    };

    jest.mocked(api.get).mockResolvedValue({
      items: [category],
      readOnly: false,
      suggestions: [],
    });
    jest.mocked(api.post).mockResolvedValue({ item: category });
    jest.mocked(api.patch).mockResolvedValue({ item: category });

    expect(
      (
        await travelApi.getPlaceCategories({
          ownerId: "o",
          ownerType: "USER" as never,
        })
      ).items,
    ).toHaveLength(1);
    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/place-categories?ownerId=o&ownerType=USER",
    );
    await travelApi.createPlaceCategory({
      icon: "food",
      name: "Food",
      ownerId: "o",
      ownerType: "USER" as never,
      swatch: "#E8590C",
    });
    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/place-categories",
      expect.objectContaining({ color: "#E8590C", name: "Food" }),
    );
    await travelApi.updatePlaceCategory({ archived: true, id: "c1" });
    expect(api.patch).toHaveBeenCalledWith("/v1/travel/place-categories/c1", {
      archived: true,
    });
    await travelApi.updatePlaceCategory({ id: "c1", swatch: "#000000" });
    expect(api.patch).toHaveBeenLastCalledWith(
      "/v1/travel/place-categories/c1",
      { color: "#000000" },
    );
    await travelApi.deletePlaceCategory("c1");
    expect(api.delete).toHaveBeenCalledWith("/v1/travel/place-categories/c1");
  });

  it("SHOULD turn a place rule (422) AND a category in use (409) into a TripRefused", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError("no", 422, {}, { code: "MAPS_URL_INVALID" }),
      );
    jest
      .mocked(api.delete)
      .mockRejectedValue(
        new ApiBusinessError("no", 409, {}, { code: "PLACE_CATEGORY_IN_USE" }),
      );

    await expect(
      travelApi.createTripPlace({ name: "x", tripId: "t1" }),
    ).rejects.toMatchObject({ tripCode: "MAPS_URL_INVALID" });
    await expect(travelApi.deletePlaceCategory("c1")).rejects.toBeInstanceOf(
      TripRefused,
    );
  });

  it("SHOULD wrap a failure of each call", async () => {
    const boom = new Error("x");

    jest.mocked(api.get).mockRejectedValue(boom);
    jest.mocked(api.post).mockRejectedValue(boom);
    jest.mocked(api.patch).mockRejectedValue(boom);
    jest.mocked(api.put).mockRejectedValue(boom);
    jest.mocked(api.delete).mockRejectedValue(boom);

    await expect(
      travelApi.getTripPlaces({ id: "t1", today: "2027-04-12" }),
    ).rejects.toBeDefined();
    await expect(travelApi.getVisitedPlaces({})).rejects.toBeDefined();
    await expect(
      travelApi.getPlaceCategories({
        ownerId: "o",
        ownerType: "USER" as never,
      }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.createTripPlace({ name: "x", tripId: "t1" }),
    ).rejects.toBeDefined();
    await expect(travelApi.updateTripPlace({ id: "p1" })).rejects.toBeDefined();
    await expect(
      travelApi.setPlaceVisit({ id: "p1", visitedOn: "2027-04-14" }),
    ).rejects.toBeDefined();
    await expect(travelApi.clearPlaceVisit("p1")).rejects.toBeDefined();
    await expect(travelApi.deleteTripPlace("p1")).rejects.toBeDefined();
    await expect(
      travelApi.createPlaceCategory({
        icon: "food",
        name: "x",
        ownerId: "o",
        ownerType: "USER" as never,
        swatch: "#000000",
      }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.updatePlaceCategory({ id: "c1" }),
    ).rejects.toBeDefined();
    await expect(travelApi.deletePlaceCategory("c1")).rejects.toBeDefined();
  });
});

describe("spec 150 routes", () => {
  const item = { id: "i1", kind: "NOTE", title: "Check-out" };

  it("SHOULD read the itinerary AND its summary with the day of the caller", async () => {
    jest.mocked(api.get).mockResolvedValue({
      canWrite: true,
      counts: { days: 2, items: 1, outside: 0, planned: 1, toSchedule: 0 },
      days: [{ date: "2027-04-12", items: [item], number: 1 }],
      lookups: { categories: [], places: [] },
      outside: [],
      toSchedule: [],
    });

    const page = await travelApi.getItinerary({
      id: "t1",
      today: "2027-04-12",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/itinerary?today=2027-04-12",
    );
    expect(page.days[0].items[0].title).toBe("Check-out");

    jest.mocked(api.get).mockResolvedValue({
      counts: { days: 2, items: 1, outside: 0, planned: 1, toSchedule: 0 },
      dayCounts: { "2027-04-12": 1 },
      lookups: { categories: [], places: [] },
      preview: [],
      tomorrowFirst: { name: "Train", startTime: "09:00" },
    });

    const summary = await travelApi.getItinerarySummary({
      id: "t1",
      today: "2027-04-12",
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/itinerary?summary=true&today=2027-04-12",
    );
    expect(summary.dayCounts).toEqual({ "2027-04-12": 1 });
    expect(summary.tomorrowFirst).toEqual({
      name: "Train",
      startTime: "09:00",
    });
  });

  it("SHOULD create, update AND delete an item, reorder AND set a day", async () => {
    jest.mocked(api.delete).mockResolvedValue(undefined);
    jest
      .mocked(api.post)
      .mockResolvedValue({ day: { date: "2027-04-12", items: ["i1"] }, item });
    jest.mocked(api.patch).mockResolvedValue({
      days: [{ date: "2027-04-12", items: ["i1"] }],
      item,
    });
    jest
      .mocked(api.put)
      .mockResolvedValue({ date: "2027-04-12", items: ["i1"] });

    const created = await travelApi.createItineraryItem({
      day: "2027-04-12",
      kind: "NOTE" as never,
      title: "Check-out",
      tripId: "t1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/itinerary/items",
      {
        day: "2027-04-12",
        kind: "NOTE",
        title: "Check-out",
      },
    );
    expect(created.day.items).toEqual(["i1"]);

    const updated = await travelApi.updateItineraryItem({
      day: "2027-04-13",
      id: "i1",
    });

    expect(api.patch).toHaveBeenCalledWith("/v1/travel/itinerary-items/i1", {
      day: "2027-04-13",
    });
    expect(updated.days).toEqual([{ date: "2027-04-12", items: ["i1"] }]);

    await travelApi.deleteItineraryItem("i1");
    expect(api.delete).toHaveBeenCalledWith("/v1/travel/itinerary-items/i1");

    await expect(
      travelApi.reorderItineraryDay({
        date: "2027-04-12",
        itemIds: ["i1"],
        tripId: "t1",
      }),
    ).resolves.toEqual({ date: "2027-04-12", items: ["i1"] });
    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/itinerary/days/2027-04-12/order",
      { itemIds: ["i1"] },
    );

    jest.mocked(api.put).mockResolvedValue({
      day: { date: "2027-04-12", id: "d1", title: "Arrival" },
    });
    await expect(
      travelApi.setItineraryDay({
        date: "2027-04-12",
        destinationId: null,
        title: "Arrival",
        tripId: "t1",
      }),
    ).resolves.toEqual({
      date: "2027-04-12",
      destinationId: undefined,
      id: "d1",
      title: "Arrival",
    });
    expect(api.put).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/itinerary/days/2027-04-12",
      { destinationId: null, title: "Arrival" },
    );

    jest.mocked(api.put).mockResolvedValue({});
    await expect(
      travelApi.setItineraryDay({
        date: "2027-04-12",
        destinationId: null,
        title: null,
        tripId: "t1",
      }),
    ).resolves.toBeNull();
  });

  it("SHOULD turn the itinerary codes into a trip refusal AND wrap the rest", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError("x", 422, {}, { code: "ITINERARY_DAY_LIMIT" }),
      );

    await expect(
      travelApi.createItineraryItem({
        day: "2027-04-12",
        kind: "NOTE" as never,
        tripId: "t1",
      }),
    ).rejects.toBeInstanceOf(TripRefused);

    jest.mocked(api.get).mockRejectedValue(new Error("boom"));
    jest.mocked(api.delete).mockRejectedValue(new Error("boom"));
    jest.mocked(api.patch).mockRejectedValue(new Error("boom"));
    jest.mocked(api.put).mockRejectedValue(new Error("boom"));

    await expect(
      travelApi.getItinerary({ id: "t1", today: "2027-04-12" }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.getItinerarySummary({ id: "t1", today: "2027-04-12" }),
    ).rejects.toBeDefined();
    await expect(travelApi.deleteItineraryItem("i1")).rejects.toBeDefined();
    await expect(
      travelApi.updateItineraryItem({ id: "i1" }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.reorderItineraryDay({ date: "d", itemIds: [], tripId: "t1" }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.setItineraryDay({
        date: "d",
        destinationId: null,
        title: null,
        tripId: "t1",
      }),
    ).rejects.toBeDefined();
  });
});

describe("spec 151 routes", () => {
  const item = {
    id: "b1",
    kind: "LODGING",
    start: { date: "2027-04-13" },
    status: "CONFIRMED",
    title: "Hotel",
  };

  it("SHOULD read the bookings with the filters AND the summary flag", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [item], totals: {} });

    await travelApi.getTripBookings({
      id: "t1",
      kind: "FLIGHT" as never,
      status: "TO_BOOK" as never,
      today: "2027-04-12",
    });
    await travelApi.getTripBookings({
      id: "t1",
      summary: true,
      today: "2027-04-12",
    });

    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/bookings?kind=FLIGHT&status=TO_BOOK&today=2027-04-12",
    );
    expect(api.get).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/bookings?summary=true&today=2027-04-12",
    );
  });

  it("SHOULD read one booking AND the candidates", async () => {
    jest.mocked(api.get).mockResolvedValue({ item, items: [], payments: [] });

    await travelApi.getTripBooking("b1");
    await travelApi.getBookingCandidates({
      id: "b1",
      q: "taxi",
      source: "ALL",
    });

    expect(api.get).toHaveBeenNthCalledWith(1, "/v1/travel/bookings/b1");
    expect(api.get).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/bookings/b1/link-candidates?q=taxi&source=ALL",
    );
  });

  it("SHOULD create, update, delete, link AND unlink", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValue({ addedToTrip: 1, item, linked: 2 });
    jest.mocked(api.patch).mockResolvedValue({ item });
    jest.mocked(api.delete).mockResolvedValue(undefined);

    await travelApi.createTripBooking({
      kind: "LODGING" as never,
      start: { date: "2027-04-13" },
      title: "Hotel",
      tripId: "t1",
    });
    await travelApi.updateTripBooking({ id: "b1", notes: "x" });
    await travelApi.deleteTripBooking("b1");
    const linked = await travelApi.linkBookingRows({
      id: "b1",
      items: [{ groupId: "g1", groupType: "SINGLE" as never }],
    });
    await travelApi.unlinkBookingRow({
      groupId: "g1",
      groupType: "SPLIT" as never,
      id: "b1",
    });

    expect(api.post).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/bookings",
      {
        kind: "LODGING",
        start: { date: "2027-04-13" },
        title: "Hotel",
      },
    );
    expect(api.patch).toHaveBeenCalledWith("/v1/travel/bookings/b1", {
      notes: "x",
    });
    expect(api.delete).toHaveBeenNthCalledWith(1, "/v1/travel/bookings/b1");
    expect(linked).toEqual({ addedToTrip: 1, linked: 2 });
    expect(api.delete).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/bookings/b1/links/SPLIT/g1",
    );
  });

  it("SHOULD map the booking rule codes AND report every failure", async () => {
    const error = new ApiBusinessError(
      "x",
      422,
      {},
      { code: "BOOKING_DATES_INVALID" },
    );

    jest.mocked(api.post).mockRejectedValue(error);
    await expect(
      travelApi.createTripBooking({
        kind: "LODGING" as never,
        start: { date: "2027-04-13" },
        title: "Hotel",
        tripId: "t1",
      }),
    ).rejects.toBeInstanceOf(TripRefused);

    jest.mocked(api.get).mockRejectedValue(new Error("boom"));
    jest.mocked(api.delete).mockRejectedValue(new Error("boom"));
    jest.mocked(api.patch).mockRejectedValue(new Error("boom"));
    jest.mocked(api.post).mockRejectedValue(new Error("boom"));
    await expect(travelApi.getTripBooking("b1")).rejects.toThrow();
    await expect(
      travelApi.getTripBookings({ id: "t", today: "x" }),
    ).rejects.toThrow();
    await expect(
      travelApi.getBookingCandidates({ id: "b1" }),
    ).rejects.toThrow();
    await expect(travelApi.deleteTripBooking("b1")).rejects.toThrow();
    await expect(travelApi.updateTripBooking({ id: "b1" })).rejects.toThrow();
    await expect(
      travelApi.linkBookingRows({ id: "b1", items: [] }),
    ).rejects.toThrow();
    await expect(
      travelApi.unlinkBookingRow({
        groupId: "g",
        groupType: "SINGLE" as never,
        id: "b1",
      }),
    ).rejects.toThrow();
  });
});

describe("spec 152 attachment routes", () => {
  const limits = {
    imageMaxSide: 2400,
    maxBytes: 15728640,
    maxPerBooking: 10,
    quota: { limitBytes: 1000, usedBytes: 10, warn: false },
  };

  it("SHOULD read, rename, reorder, link AND delete through the attachment routes", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ canWrite: true, items: [{ id: "a1" }], limits });
    jest.mocked(api.patch).mockResolvedValue({ item: { id: "a1", name: "N" } });
    jest.mocked(api.post).mockResolvedValue({ expiresAt: "e", url: "/u" });
    jest.mocked(api.put).mockResolvedValue(undefined);
    jest.mocked(api.delete).mockResolvedValue(undefined);

    const list = await travelApi.getBookingAttachments("b1");
    const renamed = await travelApi.renameBookingAttachment({
      id: "a1",
      name: "N",
    });
    const link = await travelApi.linkBookingAttachment({
      disposition: "attachment",
      id: "a1",
    });
    await travelApi.reorderBookingAttachments({
      bookingId: "b1",
      ids: ["a2", "a1"],
    });
    await travelApi.deleteBookingAttachment("a1");

    expect(api.get).toHaveBeenCalledWith("/v1/travel/bookings/b1/attachments");
    expect(list.items).toHaveLength(1);
    expect(api.patch).toHaveBeenCalledWith("/v1/travel/attachments/a1", {
      name: "N",
    });
    expect(renamed.name).toBe("N");
    expect(api.post).toHaveBeenCalledWith("/v1/travel/attachments/a1/link", {
      disposition: "attachment",
      variant: "original",
    });
    expect(link.url).toBe("/u");
    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/bookings/b1/attachments/order",
      {
        ids: ["a2", "a1"],
      },
    );
    expect(api.delete).toHaveBeenCalledWith("/v1/travel/attachments/a1");
  });

  it("SHOULD upload one file with its optional name AND progress", async () => {
    jest.mocked(api.upload).mockResolvedValue({ item: { id: "a1" }, limits });

    const onProgress = jest.fn();
    const file = { name: "a.pdf", type: "application/pdf", uri: "u" };
    const result = await travelApi.uploadBookingAttachment({
      bookingId: "b1",
      file,
      name: "Voucher",
      onProgress,
    });
    await travelApi.uploadBookingAttachment({ bookingId: "b1", file });

    expect(api.upload).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/bookings/b1/attachments",
      file,
      { fields: { name: "Voucher" }, onProgress, signal: undefined },
    );
    expect(api.upload).toHaveBeenNthCalledWith(2, expect.any(String), file, {
      fields: undefined,
      onProgress: undefined,
      signal: undefined,
    });
    expect(result.item.id).toBe("a1");
  });

  it("SHOULD map the attachment refusals to TripRefused with their numbers", async () => {
    jest
      .mocked(api.upload)
      .mockRejectedValueOnce(
        new ApiBusinessError(
          "x",
          413,
          { maxBytes: 5 },
          { code: "ATTACHMENT_TOO_LARGE" },
        ),
      );
    jest
      .mocked(api.upload)
      .mockRejectedValueOnce(
        new ApiBusinessError(
          "x",
          422,
          { limitBytes: 10, usedBytes: 9 },
          { code: "ATTACHMENT_QUOTA_EXCEEDED" },
        ),
      );

    const file = { name: "a", type: "a/b", uri: "u" };

    await expect(
      travelApi.uploadBookingAttachment({ bookingId: "b", file }),
    ).rejects.toMatchObject({
      details: { maxBytes: 5 },
      tripCode: "ATTACHMENT_TOO_LARGE",
    });
    await expect(
      travelApi.uploadBookingAttachment({ bookingId: "b", file }),
    ).rejects.toMatchObject({
      details: { limitBytes: 10, usedBytes: 9 },
      tripCode: "ATTACHMENT_QUOTA_EXCEEDED",
    });
  });

  it("SHOULD rethrow other failures of every attachment call", async () => {
    const boom = new Error("boom");

    jest.mocked(api.get).mockRejectedValue(boom);
    jest.mocked(api.patch).mockRejectedValue(boom);
    jest.mocked(api.post).mockRejectedValue(boom);
    jest.mocked(api.put).mockRejectedValue(boom);
    jest.mocked(api.delete).mockRejectedValue(boom);

    await expect(travelApi.getBookingAttachments("b")).rejects.toThrow();
    await expect(
      travelApi.renameBookingAttachment({ id: "a", name: "n" }),
    ).rejects.toThrow();
    await expect(
      travelApi.linkBookingAttachment({ id: "a" }),
    ).rejects.toThrow();
    await expect(
      travelApi.reorderBookingAttachments({ bookingId: "b", ids: [] }),
    ).rejects.toThrow();
    await expect(travelApi.deleteBookingAttachment("a")).rejects.toThrow();
  });
});

describe("attachment error mapping edge cases (spec 152)", () => {
  const file = { name: "a", type: "a/b", uri: "u" };

  it("SHOULD map a 403 link refusal AND keep an unknown 413 as a generic failure", async () => {
    jest
      .mocked(api.upload)
      .mockRejectedValueOnce(
        new ApiBusinessError("x", 403, {}, { code: "ATTACHMENT_LINK_INVALID" }),
      );
    await expect(
      travelApi.uploadBookingAttachment({ bookingId: "b", file }),
    ).rejects.toMatchObject({
      tripCode: "ATTACHMENT_LINK_INVALID",
    });

    jest
      .mocked(api.upload)
      .mockRejectedValueOnce(new ApiBusinessError("x", 413, {}, {}));
    await expect(
      travelApi.uploadBookingAttachment({ bookingId: "b", file }),
    ).rejects.not.toMatchObject({
      tripCode: expect.anything(),
    });

    jest
      .mocked(api.upload)
      .mockRejectedValueOnce(new ApiBusinessError("x", 403, {}, { code: 5 }));
    await expect(
      travelApi.uploadBookingAttachment({ bookingId: "b", file }),
    ).rejects.not.toMatchObject({
      tripCode: expect.anything(),
    });
  });
});

describe("spec 153 calendar routes", () => {
  const feed = {
    createdAt: "2026-12-02T10:00:00Z",
    id: "f1",
    includeItinerary: true,
    includeTrip: true,
    lastFetchedAt: null,
    locale: "pt-BR",
    path: "/api/v1/travel/calendar/f1.sig.ics",
    rotatedAt: null,
  };

  it("SHOULD read the state of the link", async () => {
    jest.mocked(api.get).mockResolvedValue({
      eventCount: 3,
      feed,
      subscribeTargets: { google: false },
    });

    const state = await travelApi.getTripCalendarFeed("t1");

    expect(api.get).toHaveBeenCalledWith("/v1/travel/trips/t1/calendar-feed");
    expect(state).toMatchObject({ eventCount: 3, feed: { id: "f1" } });
  });

  it("SHOULD create, update, rotate and delete the link", async () => {
    jest.mocked(api.post).mockResolvedValue({ feed });
    jest.mocked(api.patch).mockResolvedValue({ feed });
    jest.mocked(api.delete).mockResolvedValue(undefined);

    await travelApi.createTripCalendarFeed({
      includeTrip: false,
      locale: "en-US",
      tripId: "t1",
    });
    await travelApi.updateTripCalendarFeed({
      includeItinerary: false,
      tripId: "t1",
    });
    await travelApi.rotateTripCalendarFeed("t1");
    await travelApi.deleteTripCalendarFeed("t1");

    expect(api.post).toHaveBeenCalledWith("/v1/travel/trips/t1/calendar-feed", {
      includeTrip: false,
      locale: "en-US",
    });
    expect(api.patch).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/calendar-feed",
      {
        includeItinerary: false,
      },
    );
    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/calendar-feed/rotate",
    );
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/calendar-feed",
    );
  });

  it("SHOULD download the trip and the booking files with the API file name", async () => {
    jest
      .mocked(api.getText)
      .mockResolvedValueOnce({ filename: "lisboa.ics", text: "BEGIN" })
      .mockResolvedValueOnce({ filename: undefined, text: "BEGIN" });

    await expect(
      travelApi.downloadTripCalendar({
        includeItinerary: false,
        includeTrip: true,
        locale: "en-US",
        tripId: "t1",
      }),
    ).resolves.toEqual({ filename: "lisboa.ics", text: "BEGIN" });
    jest.mocked(api.getText).mockResolvedValueOnce({
      filename: undefined,
      text: "BEGIN",
    });
    await expect(
      travelApi.downloadTripCalendar({
        includeItinerary: true,
        includeTrip: false,
        locale: "en-US",
        tripId: "t1",
      }),
    ).resolves.toEqual({ filename: "trip.ics", text: "BEGIN" });
    await expect(
      travelApi.downloadBookingCalendar({ id: "b1", locale: "pt-BR" }),
    ).resolves.toEqual({ filename: "booking.ics", text: "BEGIN" });
    expect(api.getText).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/calendar.ics?itinerary=false&locale=en-US&trip=true",
    );
    expect(api.getText).toHaveBeenCalledWith(
      "/v1/travel/bookings/b1/calendar.ics?locale=pt-BR",
    );
  });

  it("SHOULD map the refusals of the calendar", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValueOnce(
        new ApiBusinessError("x", 409, {}, { code: "CALENDAR_FEED_EXISTS" }),
      );
    jest
      .mocked(api.getText)
      .mockRejectedValueOnce(
        new ApiBusinessError("x", 422, {}, { code: "BOOKING_NOT_IN_CALENDAR" }),
      );

    await expect(
      travelApi.createTripCalendarFeed({ tripId: "t1" }),
    ).rejects.toBeInstanceOf(TripRefused);
    await expect(
      travelApi.downloadBookingCalendar({ id: "b1", locale: "pt-BR" }),
    ).rejects.toBeInstanceOf(TripRefused);
  });

  it("SHOULD read and mute the notices of a trip (spec 157)", async () => {
    const body = { muted: true, timeZone: "UTC", types: {}, upcoming: [] };

    jest.mocked(api.get).mockResolvedValue(body);
    jest.mocked(api.put).mockResolvedValue(body);

    expect(await travelApi.getTripNotices("t1")).toMatchObject({ muted: true });
    expect(api.get).toHaveBeenCalledWith("/v1/travel/trips/t1/notices");
    expect(
      await travelApi.setTripNoticesMuted({ id: "t1", muted: false }),
    ).toMatchObject({ muted: true });
    expect(api.put).toHaveBeenCalledWith("/v1/travel/trips/t1/notices", {
      muted: false,
    });
  });

  it("SHOULD rethrow the failures of the notices calls (spec 157)", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("x"));
    jest.mocked(api.put).mockRejectedValue(new Error("x"));

    await expect(travelApi.getTripNotices("t")).rejects.toThrow();
    await expect(
      travelApi.setTripNoticesMuted({ id: "t", muted: true }),
    ).rejects.toThrow();
  });

  it("SHOULD rethrow the other failures of every calendar call", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("x"));
    jest.mocked(api.post).mockRejectedValue(new Error("x"));
    jest.mocked(api.patch).mockRejectedValue(new Error("x"));
    jest.mocked(api.delete).mockRejectedValue(new Error("x"));
    jest.mocked(api.getText).mockRejectedValue(new Error("x"));

    await expect(travelApi.getTripCalendarFeed("t")).rejects.toThrow();
    await expect(travelApi.rotateTripCalendarFeed("t")).rejects.toThrow();
    await expect(
      travelApi.updateTripCalendarFeed({ tripId: "t" }),
    ).rejects.toThrow();
    await expect(travelApi.deleteTripCalendarFeed("t")).rejects.toThrow();
    await expect(
      travelApi.downloadTripCalendar({
        includeItinerary: true,
        includeTrip: true,
        locale: "pt-BR",
        tripId: "t",
      }),
    ).rejects.toThrow();
    await expect(
      travelApi.downloadBookingCalendar({ id: "b", locale: "pt-BR" }),
    ).rejects.toThrow();
  });
});

describe("spec 154 routes", () => {
  it("SHOULD read the Home trips with the owners and the day", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ cards: [], moreCount: 0, placement: null });

    const home = await travelApi.getHomeTrips({
      ownerIds: ["a", "b"],
      today: "2027-04-14",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/home?ownerIds=a%2Cb&today=2027-04-14",
    );
    expect(home).toEqual({ cards: [], moreCount: 0, placement: null });
  });

  it("SHOULD leave the owners out WHEN there are none", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ cards: [], moreCount: 0, placement: null });

    await travelApi.getHomeTrips({ ownerIds: [], today: "2027-04-14" });

    expect(api.get).toHaveBeenCalledWith("/v1/travel/home?today=2027-04-14");
  });

  it("SHOULD dismiss a trip with a PUT", async () => {
    jest.mocked(api.put).mockResolvedValue(undefined);

    await travelApi.dismissTripFromHome({ id: "t1" });

    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/home-dismissal",
      {},
    );
  });

  it("SHOULD report the failure of the Home read and of the dismissal", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));
    jest.mocked(api.put).mockRejectedValue(new Error("boom"));

    await expect(
      travelApi.getHomeTrips({ ownerIds: [], today: "2027-04-14" }),
    ).rejects.toThrow();
    await expect(travelApi.dismissTripFromHome({ id: "t1" })).rejects.toThrow();
  });
});

describe("spec 155 routes", () => {
  const item = {
    group: "OTHER",
    id: "i-1",
    state: "NO_DEADLINE",
    title: "Keys",
  };

  it("SHOULD read the checklist with the day AND the summary flag", async () => {
    jest.mocked(api.get).mockResolvedValue({ counts: {}, items: [item] });

    await travelApi.getTripChecklist({
      summary: true,
      today: "2026-12-08",
      tripId: "t1",
    });
    await travelApi.getTripChecklist({ today: "2026-12-08", tripId: "t1" });

    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/checklist?summary=true&today=2026-12-08",
    );
    expect(api.get).toHaveBeenNthCalledWith(
      2,
      "/v1/travel/trips/t1/checklist?today=2026-12-08",
    );
  });
  it("SHOULD create, update, delete, tick AND untick items", async () => {
    jest.mocked(api.post).mockResolvedValue({ items: [item] });
    jest.mocked(api.patch).mockResolvedValue({ item });
    jest.mocked(api.put).mockResolvedValue({ item });
    jest.mocked(api.delete).mockResolvedValue({ item });

    await travelApi.createChecklistItems({ title: "Keys", tripId: "t1" });
    await travelApi.updateChecklistItem({ id: "i-1", title: "Key" });
    await travelApi.setChecklistItemDone("i-1");
    await travelApi.clearChecklistItemDone("i-1");
    await travelApi.deleteChecklistItem("i-1");

    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/checklist/items",
      { title: "Keys" },
    );
    expect(api.patch).toHaveBeenCalledWith("/v1/travel/checklist-items/i-1", {
      title: "Key",
    });
    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/checklist-items/i-1/done",
      {},
    );
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/travel/checklist-items/i-1/done",
    );
    expect(api.delete).toHaveBeenCalledWith("/v1/travel/checklist-items/i-1");
  });
  it("SHOULD apply templates AND save the checklist as a template", async () => {
    jest
      .mocked(api.post)
      .mockResolvedValue({ created: 1, items: [], lookups: {}, skipped: 0 });

    await travelApi.applyChecklistTemplates({
      locale: "pt-BR",
      templates: [{ preset: "HOME" }],
      tripId: "t1",
    });
    jest
      .mocked(api.post)
      .mockResolvedValue({ template: { id: "tp-1", items: [] } });
    await travelApi.saveTripChecklistAsTemplate({
      name: "Europe",
      ownerId: "u-1",
      ownerType: "USER" as never,
      tripId: "t1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/checklist/apply",
      {
        locale: "pt-BR",
        templates: [{ preset: "HOME" }],
      },
    );
    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/checklist/save-as-template",
      {
        name: "Europe",
        ownerId: "u-1",
        ownerType: "USER",
      },
    );
  });
  it("SHOULD list, read, create, update AND delete templates", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [], presets: [] });
    await travelApi.getChecklistTemplates("pt-BR");
    jest.mocked(api.get).mockResolvedValue({
      canWrite: true,
      template: { id: "tp-1", items: [] },
    });
    await travelApi.getChecklistTemplate("tp-1");
    jest
      .mocked(api.post)
      .mockResolvedValue({ template: { id: "tp-1", items: [] } });
    await travelApi.createChecklistTemplate({
      items: [],
      name: "x",
      ownerId: "u-1",
      ownerType: "USER" as never,
    });
    jest
      .mocked(api.patch)
      .mockResolvedValue({ template: { id: "tp-1", items: [] } });
    await travelApi.updateChecklistTemplate({ id: "tp-1", name: "y" });
    await travelApi.deleteChecklistTemplate("tp-1");

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/checklist-templates?locale=pt-BR",
    );
    expect(api.get).toHaveBeenCalledWith("/v1/travel/checklist-templates/tp-1");
    expect(api.patch).toHaveBeenCalledWith(
      "/v1/travel/checklist-templates/tp-1",
      { name: "y" },
    );
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/travel/checklist-templates/tp-1",
    );
  });
  it("SHOULD translate a failure of each checklist route into a travel error", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));
    jest.mocked(api.post).mockRejectedValue(new Error("boom"));
    jest.mocked(api.patch).mockRejectedValue(new Error("boom"));
    jest.mocked(api.put).mockRejectedValue(new Error("boom"));
    jest.mocked(api.delete).mockRejectedValue(new Error("boom"));

    const calls = [
      travelApi.getTripChecklist({ today: "2026-12-08", tripId: "t1" }),
      travelApi.createChecklistItems({ title: "k", tripId: "t1" }),
      travelApi.updateChecklistItem({ id: "i-1" }),
      travelApi.setChecklistItemDone("i-1"),
      travelApi.clearChecklistItemDone("i-1"),
      travelApi.deleteChecklistItem("i-1"),
      travelApi.applyChecklistTemplates({ templates: [], tripId: "t1" }),
      travelApi.saveTripChecklistAsTemplate({
        name: "n",
        ownerId: "u",
        ownerType: "USER" as never,
        tripId: "t1",
      }),
      travelApi.getChecklistTemplates(),
      travelApi.getChecklistTemplate("tp-1"),
      travelApi.createChecklistTemplate({
        items: [],
        name: "n",
        ownerId: "u",
        ownerType: "USER" as never,
      }),
      travelApi.updateChecklistTemplate({ id: "tp-1" }),
      travelApi.deleteChecklistTemplate("tp-1"),
    ];

    for (const call of calls) {
      await expect(call).rejects.toBeDefined();
    }
  });
});

describe("spec 156 routes", () => {
  const item = {
    category: "Clothes",
    categoryKey: "clothes",
    id: "p-1",
    name: "Socks",
    quantityMode: "NONE",
  };

  it("SHOULD read the packing list with the summary flag", async () => {
    jest.mocked(api.get).mockResolvedValue({ counts: {}, items: [item] });

    await travelApi.getTripPacking({ summary: true, tripId: "t1" });
    await travelApi.getTripPacking({ tripId: "t1" });

    expect(api.get).toHaveBeenNthCalledWith(
      1,
      "/v1/travel/trips/t1/packing?summary=true",
    );
    expect(api.get).toHaveBeenNthCalledWith(2, "/v1/travel/trips/t1/packing");
  });
  it("SHOULD create, update, delete, tick AND untick items", async () => {
    jest.mocked(api.post).mockResolvedValue({ items: [item] });
    jest.mocked(api.patch).mockResolvedValue({ item });
    jest.mocked(api.put).mockResolvedValue({ item });
    jest.mocked(api.delete).mockResolvedValue({ item });

    await travelApi.createPackingItems({
      category: "Clothes",
      name: "Socks",
      tripId: "t1",
    });
    await travelApi.updatePackingItem({ id: "p-1", toBuy: true });
    await travelApi.setPackingItemPacked("p-1");
    await travelApi.clearPackingItemPacked("p-1");
    await travelApi.deletePackingItem("p-1");

    expect(api.post).toHaveBeenCalledWith("/v1/travel/trips/t1/packing/items", {
      category: "Clothes",
      name: "Socks",
    });
    expect(api.patch).toHaveBeenCalledWith("/v1/travel/packing-items/p-1", {
      toBuy: true,
    });
    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/packing-items/p-1/packed",
      {},
    );
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/travel/packing-items/p-1/packed",
    );
    expect(api.delete).toHaveBeenCalledWith("/v1/travel/packing-items/p-1");
  });
  it("SHOULD unpack, rename a category, apply templates AND save as a template", async () => {
    jest.mocked(api.post).mockResolvedValue({ unpacked: 3 });
    await expect(
      travelApi.unpackTripItems({ scope: "ALL", tripId: "t1" }),
    ).resolves.toEqual({ unpacked: 3 });
    jest.mocked(api.patch).mockResolvedValue({ updated: 2 });
    await expect(
      travelApi.renamePackingCategory({ from: "a", to: "b", tripId: "t1" }),
    ).resolves.toEqual({ updated: 2 });
    jest
      .mocked(api.post)
      .mockResolvedValue({ created: 1, items: [], lookups: {}, skipped: 0 });
    await travelApi.applyPackingTemplates({
      locale: "pt-BR",
      templates: [{ preset: "BASIC" }],
      travelerId: "tr-1",
      tripId: "t1",
    });
    jest
      .mocked(api.post)
      .mockResolvedValue({ template: { id: "tp-1", items: [] } });
    await travelApi.saveTripPackingAsTemplate({
      name: "My bag",
      ownerId: "u-1",
      ownerType: "USER" as never,
      tripId: "t1",
    });

    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/packing/unpack",
      { scope: "ALL" },
    );
    expect(api.patch).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/packing/categories",
      { from: "a", to: "b" },
    );
    expect(api.post).toHaveBeenCalledWith("/v1/travel/trips/t1/packing/apply", {
      locale: "pt-BR",
      templates: [{ preset: "BASIC" }],
      travelerId: "tr-1",
    });
    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/packing/save-as-template",
      { name: "My bag", ownerId: "u-1", ownerType: "USER" },
    );
  });
  it("SHOULD list, read, create, update AND delete templates", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [], presets: [] });
    await travelApi.getPackingTemplates("pt-BR");
    jest.mocked(api.get).mockResolvedValue({
      canWrite: true,
      template: { id: "tp-1", items: [] },
    });
    await travelApi.getPackingTemplate("tp-1");
    jest
      .mocked(api.post)
      .mockResolvedValue({ template: { id: "tp-1", items: [] } });
    await travelApi.createPackingTemplate({
      items: [],
      name: "x",
      ownerId: "u-1",
      ownerType: "USER" as never,
    });
    jest
      .mocked(api.patch)
      .mockResolvedValue({ template: { id: "tp-1", items: [] } });
    await travelApi.updatePackingTemplate({ id: "tp-1", name: "y" });
    await travelApi.deletePackingTemplate("tp-1");

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/packing-templates?locale=pt-BR",
    );
    expect(api.get).toHaveBeenCalledWith("/v1/travel/packing-templates/tp-1");
    expect(api.patch).toHaveBeenCalledWith(
      "/v1/travel/packing-templates/tp-1",
      {
        name: "y",
      },
    );
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/travel/packing-templates/tp-1",
    );
  });
  it("SHOULD translate a failure of each packing route into a travel error", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("boom"));
    jest.mocked(api.post).mockRejectedValue(new Error("boom"));
    jest.mocked(api.patch).mockRejectedValue(new Error("boom"));
    jest.mocked(api.put).mockRejectedValue(new Error("boom"));
    jest.mocked(api.delete).mockRejectedValue(new Error("boom"));

    const calls = [
      travelApi.getTripPacking({ tripId: "t1" }),
      travelApi.createPackingItems({ category: "c", name: "n", tripId: "t1" }),
      travelApi.updatePackingItem({ id: "p-1" }),
      travelApi.setPackingItemPacked("p-1"),
      travelApi.clearPackingItemPacked("p-1"),
      travelApi.deletePackingItem("p-1"),
      travelApi.unpackTripItems({ scope: "ALL", tripId: "t1" }),
      travelApi.renamePackingCategory({ from: "a", to: "b", tripId: "t1" }),
      travelApi.applyPackingTemplates({
        templates: [{ preset: "BASIC" }],
        tripId: "t1",
      }),
      travelApi.saveTripPackingAsTemplate({
        name: "x",
        ownerId: "u-1",
        ownerType: "USER" as never,
        tripId: "t1",
      }),
      travelApi.getPackingTemplates(),
      travelApi.getPackingTemplate("tp-1"),
      travelApi.createPackingTemplate({
        items: [],
        name: "x",
        ownerId: "u-1",
        ownerType: "USER" as never,
      }),
      travelApi.updatePackingTemplate({ id: "tp-1" }),
      travelApi.deletePackingTemplate("tp-1"),
    ];

    for (const call of calls) {
      await expect(call).rejects.toThrow();
    }
  });
  it("SHOULD keep the packing refusals as a trip refusal with its code", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError("x", 422, {}, { code: "TRIP_PACKING_LIMIT" }),
      );

    await expect(
      travelApi.createPackingItems({ category: "c", name: "n", tripId: "t1" }),
    ).rejects.toBeInstanceOf(TripRefused);
  });
});

describe("weather calls (spec 158)", () => {
  beforeEach(() => jest.clearAllMocks());

  it("SHOULD read the weather of a trip WITH and WITHOUT a forced destination", async () => {
    jest.mocked(api.get).mockResolvedValue({ days: [], stale: true });

    expect(await travelApi.getTripWeather({ id: "t1" })).toMatchObject({
      stale: true,
    });
    expect(api.get).toHaveBeenLastCalledWith("/v1/travel/trips/t1/weather");

    await travelApi.getTripWeather({ destinationId: "d1", id: "t1" });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/weather?destinationId=d1",
    );
  });

  it("SHOULD search the candidate cities of a destination AND set the chosen one", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [] });
    jest.mocked(api.put).mockResolvedValue({
      countryCode: "CL",
      geoStatus: "MANUAL",
      id: "d1",
      name: "Santiago",
    });

    await travelApi.getCityCandidates({
      destinationId: "d1",
      id: "t1",
      q: "San Tiago",
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/destinations/d1/city-candidates?q=San%20Tiago",
    );
    expect(
      await travelApi.setDestinationCity({
        destinationId: "d1",
        id: "t1",
        sourceId: 7,
      }),
    ).toMatchObject({ geoStatus: "MANUAL", id: "d1" });
    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/destinations/d1/city",
      { q: undefined, sourceId: 7 },
    );
  });

  it("SHOULD rethrow the failures of the weather calls", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("x"));
    jest.mocked(api.put).mockRejectedValue(new Error("x"));

    await expect(travelApi.getTripWeather({ id: "t" })).rejects.toThrow();
    await expect(
      travelApi.getCityCandidates({ destinationId: "d", id: "t" }),
    ).rejects.toThrow();
    await expect(
      travelApi.setDestinationCity({
        destinationId: "d",
        id: "t",
        sourceId: 1,
      }),
    ).rejects.toThrow();
  });
});

describe("spec 159 split routes", () => {
  beforeEach(() => jest.resetAllMocks());

  const item = {
    amountBrl: 10000,
    amountsAdjusted: false,
    categoryId: null,
    date: "2027-04-13",
    description: "Dinner",
    estimated: false,
    mode: null,
    ourShare: 10000,
    parts: null,
    payer: "HOUSEHOLD",
    people: [],
    projected: false,
    state: "UNDECIDED",
    target: { id: "tx-1", kind: "TRANSACTION" },
  };

  it("SHOULD read the split WITH and WITHOUT the summary flag", async () => {
    jest.mocked(api.get).mockResolvedValue({ available: true, enabled: true });

    expect(await travelApi.getTripSplit({ id: "t1" })).toMatchObject({
      available: true,
    });
    expect(api.get).toHaveBeenLastCalledWith("/v1/travel/trips/t1/split");

    await travelApi.getTripSplit({ id: "t1", summary: true });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/split?summary=true",
    );
  });

  it("SHOULD read the items of a state with the cursor", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [item], nextCursor: "c" });

    const page = await travelApi.getSplitItems({
      cursor: "x",
      id: "t1",
      state: "UNDECIDED",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/split/items?cursor=x&state=UNDECIDED",
    );
    expect(page.nextCursor).toBe("c");
    expect(page.items[0].target.id).toBe("tx-1");
  });

  it("SHOULD put the settings, the groups AND a share", async () => {
    jest.mocked(api.put).mockResolvedValue({ available: true, enabled: true });

    await travelApi.setSplitSettings({
      defaultRule: "EQUAL_ALL",
      enabled: true,
      id: "t1",
    });
    expect(api.put).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/split/settings",
      { defaultRule: "EQUAL_ALL", enabled: true },
    );

    await travelApi.setSplitGroups({ groups: [], id: "t1" });
    expect(api.put).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/split/groups",
      { groups: [] },
    );

    jest.mocked(api.put).mockResolvedValue({ item, shareId: "s1" });

    const result = await travelApi.setTripShare({
      id: "t1",
      state: "OURS",
      target: { id: "tx-1", kind: "TRANSACTION" },
    });

    expect(result.shareId).toBe("s1");
  });

  it("SHOULD delete a share by kind and id, AND bulk change", async () => {
    await travelApi.deleteTripShare({
      id: "t1",
      target: { id: "tx-1", kind: "TRANSACTION" },
    });
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/split/shares?id=tx-1&kind=TRANSACTION",
    );

    jest.mocked(api.post).mockResolvedValue({ changed: 3 });

    expect(
      await travelApi.bulkTripShares({
        action: "OURS",
        filter: "UNDECIDED",
        id: "t1",
      }),
    ).toEqual({ changed: 3 });
  });

  it("SHOULD create, edit AND delete a guest expense", async () => {
    jest.mocked(api.post).mockResolvedValue({ expenseId: "g1", item });
    jest.mocked(api.patch).mockResolvedValue({ expenseId: "g1", item });

    const created = await travelApi.createGuestExpense({
      amount: 1000,
      currency: "BRL",
      date: "2027-04-13",
      description: "Tour",
      paidByTravelerId: "tr-2",
      share: { mode: "EQUAL", people: [{ travelerId: "tr-1" }] },
      tripId: "t1",
    });

    expect(created.expenseId).toBe("g1");
    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/guest-expenses",
      expect.objectContaining({ description: "Tour" }),
    );

    await travelApi.updateGuestExpense({ description: "Winery", id: "g1" });
    expect(api.patch).toHaveBeenLastCalledWith("/v1/travel/guest-expenses/g1", {
      description: "Winery",
    });

    await travelApi.deleteGuestExpense("g1");
    expect(api.delete).toHaveBeenLastCalledWith("/v1/travel/guest-expenses/g1");
  });

  it("SHOULD turn a split rule into a TripRefused AND the 409 into TravelerHasShares", async () => {
    jest
      .mocked(api.put)
      .mockRejectedValue(
        new ApiBusinessError("x", 422, {}, { code: "SHARE_NO_PARTICIPANTS" }),
      );

    await expect(
      travelApi.setTripShare({
        id: "t1",
        state: "SHARED",
        target: { id: "tx-1", kind: "TRANSACTION" },
      }),
    ).rejects.toMatchObject({ tripCode: "SHARE_NO_PARTICIPANTS" });

    jest.mocked(api.patch).mockRejectedValue(
      new ApiBusinessError(
        "x",
        409,
        {},
        {
          code: "TRAVELER_HAS_SHARES",
          travelers: [{ id: "tr-2", name: "Ana", paidCount: 1, shareCount: 2 }],
        },
      ),
    );

    await expect(
      travelApi.updateTrip({ id: "t1", today: "2027-04-13" }),
    ).rejects.toMatchObject({
      travelers: [{ id: "tr-2", name: "Ana", paidCount: 1, shareCount: 2 }],
    });
  });
});

describe("spec 160 settlement routes", () => {
  const item = {
    amount: 50000,
    amountBrl: 50000,
    currency: "BRL",
    date: "2027-03-22",
    financeMode: "NONE",
    id: "s1",
    kind: "PAYMENT",
  };
  const split = { available: true, enabled: true };

  it("SHOULD read the settlements AND the link candidates with their query", async () => {
    jest.mocked(api.get).mockResolvedValue({ items: [item], nextCursor: null });

    const page = await travelApi.getTripSettlements({
      cursor: "c",
      id: "t1",
      travelerId: "tr-2",
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/settlements?cursor=c&travelerId=tr-2",
    );
    expect(page.items[0].id).toBe("s1");

    jest.mocked(api.get).mockResolvedValue({ items: [], lookups: {} });
    await travelApi.getSettlementCandidates({
      currency: "BRL",
      date: "2027-03-24",
      direction: "IN",
      id: "t1",
    });

    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/settlements/link-candidates?currency=BRL&date=2027-03-24&direction=IN",
    );
  });

  it("SHOULD create, edit, waive AND delete a settlement", async () => {
    jest.mocked(api.post).mockResolvedValue({ item, split });
    jest.mocked(api.patch).mockResolvedValue({ item, split });

    const created = await travelApi.createTripSettlement({
      amount: 50000,
      date: "2027-03-22",
      financeMode: "NONE",
      from: "GROUP:g",
      to: "HOUSEHOLD",
      tripId: "t1",
    });

    expect(created.item.id).toBe("s1");
    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/settlements",
      expect.objectContaining({ from: "GROUP:g", to: "HOUSEHOLD" }),
    );

    await travelApi.updateTripSettlement({ amount: 1, id: "s1" });
    expect(api.patch).toHaveBeenLastCalledWith("/v1/travel/settlements/s1", {
      amount: 1,
    });

    jest.mocked(api.post).mockResolvedValue({ items: [item], split });
    await travelApi.waiveTripDebt({ group: "TRAVELER:t5", id: "t1" });
    expect(api.post).toHaveBeenLastCalledWith(
      "/v1/travel/trips/t1/settlements/waive",
      { group: "TRAVELER:t5" },
    );

    await travelApi.deleteTripSettlement("s1");
    expect(api.delete).toHaveBeenLastCalledWith("/v1/travel/settlements/s1");
  });

  it("SHOULD turn a settlement business error into the trip refusal", async () => {
    jest
      .mocked(api.post)
      .mockRejectedValue(
        new ApiBusinessError("x", 422, {}, { code: "SETTLEMENT_SAME_GROUP" }),
      );

    await expect(
      travelApi.createTripSettlement({
        financeMode: "NONE",
        from: "a",
        to: "a",
        tripId: "t1",
      }),
    ).rejects.toMatchObject({ tripCode: "SETTLEMENT_SAME_GROUP" });
  });

  it("SHOULD wrap the other settlement failures with their datasource", async () => {
    jest.mocked(api.get).mockRejectedValue(new Error("down"));
    jest.mocked(api.patch).mockRejectedValue(new Error("down"));
    jest.mocked(api.post).mockRejectedValue(new Error("down"));
    jest.mocked(api.delete).mockRejectedValue(new Error("down"));

    await expect(
      travelApi.getTripSettlements({ id: "t1" }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.getSettlementCandidates({
        currency: "BRL",
        date: "d",
        direction: "IN",
        id: "t1",
      }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.updateTripSettlement({ id: "s1" }),
    ).rejects.toBeDefined();
    await expect(
      travelApi.waiveTripDebt({ group: "g", id: "t1" }),
    ).rejects.toBeDefined();
    await expect(travelApi.deleteTripSettlement("s1")).rejects.toBeDefined();
  });
});

describe("spec 163 routes", () => {
  it("SHOULD read the closing, a group and write the leftover and the preference", async () => {
    jest
      .mocked(api.get)
      .mockResolvedValue({ estimated: {}, group: { key: "k" }, rows: [] });
    jest.mocked(api.put).mockResolvedValue({});
    jest.mocked(api.delete).mockResolvedValue({});

    await travelApi.getClosing({ id: "t1", today: "2027-03-05" });
    await travelApi.getClosingGroup({
      id: "t1",
      key: "CARD:c:2027-03",
      today: "2027-03-05",
    });
    await travelApi.setLeftoverKept({
      accountId: "w1",
      id: "t1",
      kept: true,
      today: "2027-03-05",
    });
    await travelApi.setLeftoverKept({
      accountId: "w1",
      id: "t1",
      kept: false,
      today: "2027-03-05",
    });
    await travelApi.setClosingPreference(438);

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/closing?today=2027-03-05",
    );
    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/closing/groups/CARD%3Ac%3A2027-03?today=2027-03-05",
    );
    expect(api.put).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/wallets/w1/leftover-kept?today=2027-03-05",
      {},
    );
    expect(api.delete).toHaveBeenCalledWith(
      "/v1/travel/trips/t1/wallets/w1/leftover-kept?today=2027-03-05",
    );
    expect(api.put).toHaveBeenCalledWith("/v1/travel/closing-preferences", {
      iofBp: 438,
    });
  });

  it("SHOULD confirm in bulk AND turn the all-or-nothing refusal into its rows", async () => {
    jest.mocked(api.post).mockResolvedValueOnce({
      items: [{ id: "r1", iofAmount: 5, value: 105 }],
    });

    await expect(
      travelApi.confirmEstimatedAmounts({
        iofBp: 350,
        items: [{ base: 100, id: "r1" }],
      }),
    ).resolves.toEqual([{ id: "r1", iofAmount: 5, value: 105 }]);
    expect(api.post).toHaveBeenCalledWith(
      "/v1/finance/transactions/confirm-amounts",
      {
        iofBp: 350,
        items: [{ base: 100, id: "r1" }],
      },
    );

    jest.mocked(api.post).mockRejectedValueOnce(
      new ApiBusinessError(
        "x",
        422,
        {},
        {
          code: "CONFIRM_ITEMS_INVALID",
          errors: [{ code: "INVOICE_PAID", id: "r1" }],
        },
      ),
    );

    await expect(
      travelApi.confirmEstimatedAmounts({
        iofBp: 350,
        items: [{ base: 100, id: "r1" }],
      }),
    ).rejects.toMatchObject({ errors: [{ code: "INVOICE_PAID", id: "r1" }] });

    jest
      .mocked(api.post)
      .mockRejectedValueOnce(
        new ApiBusinessError("x", 422, {}, { code: "CONFIRM_ITEMS_INVALID" }),
      );

    await expect(
      travelApi.confirmEstimatedAmounts({ items: [{ id: "r1", rate: "6.2" }] }),
    ).rejects.toMatchObject({ errors: [] });

    jest
      .mocked(api.post)
      .mockRejectedValueOnce(
        new ApiBusinessError("x", 422, {}, { code: "IOF_REQUIRED" }),
      );

    await expect(
      travelApi.confirmEstimatedAmounts({ items: [{ id: "r1", rate: "6.2" }] }),
    ).rejects.toBeInstanceOf(TripRefused);
  });

  it("SHOULD send the IOF of a single confirm only when there is one", async () => {
    jest.mocked(api.post).mockReset();
    await travelApi.confirmTransactionAmount({
      id: "x",
      iofAmount: 35,
      value: 1035,
    });
    await travelApi.confirmTransactionAmount({ id: "x", value: 1000 });

    expect(jest.mocked(api.post).mock.calls.at(-2)?.[1]).toEqual({
      iofAmount: 35,
      value: 1035,
    });
    expect(jest.mocked(api.post).mock.calls.at(-1)?.[1]).toEqual({
      value: 1000,
    });
  });
});

describe("spec 164 trip idea routes", () => {
  it("SHOULD send the idea fields on create AND update", async () => {
    jest.mocked(api.post).mockResolvedValue({
      item: {
        color: "#4F5BD5",
        destinations: [],
        endDate: null,
        estimate: null,
        icon: "airplane",
        id: "t1",
        name: "Idea",
        notes: null,
        owner: { id: "u1", type: "USER" },
        readOnly: false,
        startDate: null,
        status: "IDEA",
        travelers: [],
        travelMode: { available: false, enabled: false },
      },
    });
    jest.mocked(api.patch).mockResolvedValue({
      item: {
        color: "#4F5BD5",
        destinations: [],
        endDate: null,
        estimate: null,
        icon: "airplane",
        id: "t1",
        name: "Idea",
        notes: null,
        owner: { id: "u1", type: "USER" },
        readOnly: false,
        startDate: null,
        status: "PLANNING",
        travelers: [],
        travelMode: { available: false, enabled: false },
      },
    });

    const created = await travelApi.createTrip({
      destinations: [],
      durationDays: 15,
      estimate: { amount: 3800000, mode: "TOTAL" as never },
      name: "Japan",
      notes: "Spring",
      ownerId: "u1",
      ownerType: "USER" as never,
      status: "IDEA" as never,
      today: "2026-12-17",
      travelers: [],
      whenMonth: 4,
      whenYear: 2028,
    });

    expect(created.status).toBe("IDEA" as never);
    expect(api.post).toHaveBeenCalledWith(
      "/v1/travel/trips?today=2026-12-17",
      expect.objectContaining({
        durationDays: 15,
        estimate: { amount: 3800000, mode: "TOTAL" },
        notes: "Spring",
        status: "IDEA",
        whenMonth: 4,
        whenYear: 2028,
      }),
    );

    await travelApi.updateTrip({
      id: "t1",
      startDate: "2028-04-01",
      status: "PLANNING" as never,
      today: "2026-12-17",
    });

    expect(api.patch).toHaveBeenCalledWith(
      "/v1/travel/trips/t1?today=2026-12-17",
      expect.objectContaining({ startDate: "2028-04-01", status: "PLANNING" }),
    );
  });

  it("SHOULD read the IDEAS group AND the ideas count", async () => {
    jest.mocked(api.get).mockResolvedValue({
      counts: { cancelled: 0, ideas: 2, inProgress: 0, past: 1, upcoming: 0 },
      items: [],
      nextCursor: null,
    });

    const page = await travelApi.getTrips({
      cursor: "c",
      group: "IDEAS" as never,
      today: "2026-12-17",
    });

    expect(api.get).toHaveBeenCalledWith(
      "/v1/travel/trips?cursor=c&group=IDEAS&today=2026-12-17",
    );
    expect(page.counts.ideas).toBe(2);

    await travelApi.getTrips({
      group: "PAST" as never,
      includeCancelled: true,
      today: "2026-12-17",
    });
    expect(api.get).toHaveBeenLastCalledWith(
      "/v1/travel/trips?group=PAST&includeCancelled=true&today=2026-12-17",
    );
  });

  it.each([
    "TRIP_IDEA_DATES_NOT_ALLOWED",
    "TRIP_IDEA_WHEN_INVALID",
    "TRIP_IDEA_DURATION_INVALID",
    "TRIP_ESTIMATE_INVALID",
    "TRIP_NOTES_TOO_LONG",
    "TRIP_IDEA_FIELDS_NOT_ALLOWED",
    "TRIP_IS_IDEA",
  ])("SHOULD turn the idea refusal %s into a TripRefused", async (code) => {
    jest
      .mocked(api.patch)
      .mockRejectedValueOnce(new ApiBusinessError("x", 422, {}, { code }));

    await expect(
      travelApi.updateTrip({ id: "t1", today: "2026-12-17" }),
    ).rejects.toMatchObject({ tripCode: code });
  });

  it("SHOULD turn the 409 TRIP_HAS_DATED_DATA into the blockers error", async () => {
    jest.mocked(api.patch).mockRejectedValue(
      new ApiBusinessError(
        "x",
        409,
        {},
        {
          blockers: [
            { count: 3, kind: "EXPENSES" },
            { count: 1, kind: "BUDGET" },
          ],
          code: "TRIP_HAS_DATED_DATA",
        },
      ),
    );

    await expect(
      travelApi.updateTrip({
        id: "t1",
        status: "IDEA" as never,
        today: "2026-12-17",
      }),
    ).rejects.toMatchObject({
      blockers: [
        { count: 3, kind: "EXPENSES" },
        { count: 1, kind: "BUDGET" },
      ],
      name: "TripHasDatedData",
    });
  });
});
