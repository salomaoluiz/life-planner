import TripCurrencyModel from "./TripCurrencyModel";

const wallet = {
  accountId: "w1",
  archived: false,
  average: "5.620000",
  balance: 50000,
  name: "Dólares",
  openingBalance: 0,
  openingRate: null,
  openingRateManual: false,
  owner: "USER",
  ownerName: null,
  purchaseCount: 1,
  type: "CASH",
};
const view = {
  average: "5.593333",
  currency: "USD",
  diffBp: -204,
  exchangeResult: { brl: -4100, exchanges: 1 },
  held: 90000,
  heldBrl: 503400,
  leftover: { amount: 12000, brl: 67100 },
  plan: {
    alertRate: "5.500000",
    bought: 90000,
    finished: false,
    left: 60000,
    monthsLeft: 5,
    perMonth: 12000,
    target: 150000,
  },
  purchases: [
    {
      date: "2026-10-15",
      fee: 0,
      fromAccountName: "Checking",
      paid: 281000,
      rate: "5.620000",
      received: 50000,
      toAccountId: "w1",
      transferId: "t1",
      waitingAmount: false,
    },
  ],
  readOnly: false,
  todayRate: "5.710000",
  todayRateDate: "2026-12-15",
  unmarkedTripTransfers: 0,
  wallets: [wallet],
};

describe("TripCurrencyModel", () => {
  it("SHOULD map the view with the plan, the wallets, the purchases, the leftover and the result", () => {
    expect(TripCurrencyModel.toView(view)).toEqual(view);
  });

  it("SHOULD map a view with nothing yet to nulls and empty lists", () => {
    expect(
      TripCurrencyModel.toView({
        average: null,
        currency: "USD",
        diffBp: null,
        exchangeResult: null,
        held: 0,
        heldBrl: 0,
        leftover: null,
        plan: null,
        readOnly: true,
        todayRate: null,
        todayRateDate: null,
      }),
    ).toMatchObject({
      average: null,
      plan: null,
      purchases: [],
      readOnly: true,
      todayRate: null,
      unmarkedTripTransfers: 0,
      wallets: [],
    });
  });

  it("SHOULD keep a purchase that waits for the amount", () => {
    expect(
      TripCurrencyModel.toPurchase({
        ...view.purchases[0],
        rate: null,
        received: null,
        waitingAmount: true,
      }),
    ).toMatchObject({ rate: null, received: null, waitingAmount: true });
  });

  it("SHOULD map the candidates AND the count result", () => {
    expect(
      TripCurrencyModel.toCandidates({
        accounts: [
          {
            balance: 100,
            id: "a1",
            name: "Cash",
            owner: "FAMILY",
            receivedTripPurchase: true,
            type: "CASH",
          },
        ],
      }),
    ).toEqual([
      {
        balance: 100,
        id: "a1",
        name: "Cash",
        owner: "FAMILY",
        receivedTripPurchase: true,
        type: "CASH",
      },
    ]);
    expect(TripCurrencyModel.toCandidates({})).toEqual([]);
    expect(TripCurrencyModel.toCount({ difference: 0 })).toEqual({
      difference: 0,
      transactionId: null,
      view: null,
    });
    expect(
      TripCurrencyModel.toCount({
        difference: 3500,
        transactionId: "x1",
        view,
      }),
    ).toMatchObject({
      difference: 3500,
      transactionId: "x1",
      view: { currency: "USD" },
    });
  });

  it("SHOULD default the optional fields of a wallet, a purchase AND a plan", () => {
    expect(
      TripCurrencyModel.toWallet({
        accountId: "w1",
        balance: 1,
        name: "x",
        owner: "FAMILY",
        ownerName: "Casa",
        type: "CASH",
      }),
    ).toMatchObject({
      archived: false,
      average: null,
      openingBalance: 0,
      owner: "FAMILY",
      ownerName: "Casa",
      purchaseCount: 0,
    });
    expect(
      TripCurrencyModel.toPurchase({
        date: "2026-10-15",
        paid: 1,
        toAccountId: "w1",
        transferId: "t",
      }),
    ).toMatchObject({
      fee: 0,
      fromAccountName: null,
      rate: null,
      received: null,
    });
    expect(
      TripCurrencyModel.toPlan({
        bought: 1,
        left: 1,
        monthsLeft: 1,
        perMonth: 1,
        target: 2,
      }),
    ).toMatchObject({ alertRate: null, finished: false });
    expect(
      TripCurrencyModel.toCandidates({
        accounts: [{ balance: 1, id: "a", name: "n", type: "CASH" }],
      })[0],
    ).toMatchObject({
      owner: "USER",
      receivedTripPurchase: false,
    });
  });
});
