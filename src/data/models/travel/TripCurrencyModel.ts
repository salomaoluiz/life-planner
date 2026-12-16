import {
  CountResult,
  CurrencyPlan,
  CurrencyPurchase,
  CurrencyView,
  CurrencyWallet,
  WalletCandidate,
} from "@domain/entities/travel/TripCurrencyEntities";

type Json = Record<string, unknown>;

// Spec 162 section 7: money in minor units of the stated currency, rates as decimal strings.
class TripCurrencyModel {
  static toCandidates(data: Json): WalletCandidate[] {
    return ((data.accounts as Json[]) ?? []).map((item) => ({
      balance: Number(item.balance),
      id: item.id as string,
      name: item.name as string,
      owner: item.owner === "FAMILY" ? "FAMILY" : "USER",
      receivedTripPurchase: item.receivedTripPurchase === true,
      type: item.type as string,
    }));
  }

  static toCount(data: Json): CountResult {
    const view = data.view as Json | undefined;

    return {
      difference: Number(data.difference ?? 0),
      transactionId: nullableText(data.transactionId),
      view: view ? TripCurrencyModel.toView(view) : null,
    };
  }

  static toPlan(data: Json): CurrencyPlan {
    return {
      alertRate: nullableText(data.alertRate),
      bought: Number(data.bought),
      finished: data.finished === true,
      left: Number(data.left),
      monthsLeft: Number(data.monthsLeft),
      perMonth: Number(data.perMonth),
      target: Number(data.target),
    };
  }

  static toPurchase(data: Json): CurrencyPurchase {
    return {
      date: data.date as string,
      fee: Number(data.fee ?? 0),
      fromAccountName: nullableText(data.fromAccountName),
      paid: Number(data.paid),
      rate: nullableText(data.rate),
      received: nullableNumber(data.received),
      toAccountId: data.toAccountId as string,
      transferId: data.transferId as string,
      waitingAmount: data.waitingAmount === true,
    };
  }

  static toView(data: Json): CurrencyView {
    const plan = data.plan as Json | null;
    const leftover = data.leftover as Json | null;
    const exchange = data.exchangeResult as Json | null;

    return {
      average: nullableText(data.average),
      currency: data.currency as string,
      diffBp: nullableNumber(data.diffBp),
      exchangeResult: exchange
        ? { brl: Number(exchange.brl), exchanges: Number(exchange.exchanges) }
        : null,
      held: Number(data.held),
      heldBrl: Number(data.heldBrl),
      leftover: leftover
        ? { amount: Number(leftover.amount), brl: Number(leftover.brl) }
        : null,
      plan: plan ? TripCurrencyModel.toPlan(plan) : null,
      purchases: ((data.purchases as Json[]) ?? []).map((item) =>
        TripCurrencyModel.toPurchase(item),
      ),
      readOnly: data.readOnly === true,
      todayRate: nullableText(data.todayRate),
      todayRateDate: nullableText(data.todayRateDate),
      unmarkedTripTransfers: Number(data.unmarkedTripTransfers ?? 0),
      wallets: ((data.wallets as Json[]) ?? []).map((item) =>
        TripCurrencyModel.toWallet(item),
      ),
    };
  }

  static toWallet(data: Json): CurrencyWallet {
    return {
      accountId: data.accountId as string,
      archived: data.archived === true,
      average: nullableText(data.average),
      balance: Number(data.balance),
      name: data.name as string,
      openingBalance: Number(data.openingBalance ?? 0),
      openingRate: nullableText(data.openingRate),
      openingRateManual: data.openingRateManual === true,
      owner: data.owner === "FAMILY" ? "FAMILY" : "USER",
      ownerName: nullableText(data.ownerName),
      purchaseCount: Number(data.purchaseCount ?? 0),
      type: data.type as string,
    };
  }
}
function nullableNumber(value: unknown): null | number {
  return value == null ? null : Number(value);
}

function nullableText(value: unknown): null | string {
  return value == null ? null : String(value);
}

export default TripCurrencyModel;
