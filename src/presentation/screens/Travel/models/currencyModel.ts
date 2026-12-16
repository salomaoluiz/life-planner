import { CurrencyView } from "@domain/entities/travel/TripCurrencyEntities";

const ZERO_DECIMAL = ["CLP", "JPY"];
const CENTS = 100;
const BP_PER_PERCENT = 100;

export interface PurchasePreview {
  // The plan after the purchase: what is left to buy and the monthly amount (minor units).
  leftAfter: null | number;
  perMonthAfter: null | number;
  // BRL per unit of this purchase with the fee, null until something was received.
  rate: null | number;
  // The averages after this purchase (BRL per unit).
  tripAfter: null | number;
  tripBefore: null | number;
  // "N% below / above today's rate" of this purchase, in percent with one decimal.
  versusToday: null | number;
  walletAfter: null | number;
  walletBefore: null | number;
}

function averageOf(basis: { brl: number; foreign: number }, currency: string) {
  return basis.foreign > 0
    ? basis.brl / CENTS / (basis.foreign / factorOf(currency))
    : null;
}

// Cost basis of the wallets (all of them, or one): the BRL spent and the foreign amount received, opening included.
function basisOf(view: CurrencyView, accountId?: string) {
  const factor = factorOf(view.currency);
  let brl = 0;
  let foreign = 0;

  for (const wallet of view.wallets) {
    if (accountId !== undefined && wallet.accountId !== accountId) {
      continue;
    }
    if (wallet.openingBalance > 0 && wallet.openingRate) {
      brl +=
        (wallet.openingBalance / factor) * Number(wallet.openingRate) * CENTS;
      foreign += wallet.openingBalance;
    }
  }
  for (const purchase of view.purchases) {
    if (
      purchase.received !== null &&
      (accountId === undefined || purchase.toAccountId === accountId)
    ) {
      brl += purchase.paid + purchase.fee;
      foreign += purchase.received;
    }
  }

  return { brl, foreign };
}

// The bar of the plan tile: the share bought of the plan (never past 100).
function boughtPercent(plan: { bought: number; target: number }): number {
  return plan.target <= 0
    ? 0
    : Math.min(100, Math.round((plan.bought / plan.target) * 100));
}

// Minor units per whole unit of the currency (JPY and CLP have no decimals).
function factorOf(currency: string): number {
  return ZERO_DECIMAL.includes(currency) ? 1 : CENTS;
}

// A rate string (6 places) from what the user typed, "5,5" or "5.50"; null when it is not a positive number.
function parseRate(text: string): null | string {
  const value = Number(text.replace(",", ".").trim());

  return Number.isFinite(value) && value > 0 ? value.toFixed(6) : null;
}

// Spec 162 FR 25: the preview is computed on the client with the numbers of the last read; the server recomputes.
function previewPurchase(
  view: CurrencyView,
  input: {
    fee: number;
    paid: number;
    received: number;
    walletAccountId?: string;
  },
  monthsLeft: number,
): PurchasePreview {
  const rate = rateOf(input.paid, input.fee, input.received, view.currency);
  const cost = input.paid + input.fee;
  const tripBasis = basisOf(view);
  const walletBasis = basisOf(view, input.walletAccountId);
  const todayRate = view.todayRate ? Number(view.todayRate) : null;
  const factor = factorOf(view.currency);
  const left = view.plan
    ? Math.max(0, view.plan.left - Math.max(0, input.received))
    : null;

  return {
    leftAfter: left,
    perMonthAfter:
      left === null
        ? null
        : Math.ceil(left / Math.max(1, monthsLeft) / factor) * factor,
    rate,
    tripAfter: averageOf(
      {
        brl: tripBasis.brl + cost,
        foreign: tripBasis.foreign + input.received,
      },
      view.currency,
    ),
    tripBefore: averageOf(tripBasis, view.currency),
    versusToday:
      rate !== null && todayRate
        ? Math.round(((rate - todayRate) / todayRate) * 1000) / 10
        : null,
    walletAfter: averageOf(
      {
        brl: walletBasis.brl + cost,
        foreign: walletBasis.foreign + input.received,
      },
      view.currency,
    ),
    walletBefore: averageOf(walletBasis, view.currency),
  };
}

// BRL per whole unit for a purchase: (paid + fee) / received, both in minor units (BRL cents, foreign minor units).
function rateOf(
  paid: number,
  fee: number,
  received: number,
  currency: string,
): null | number {
  if (received <= 0) {
    return null;
  }

  return (paid + fee) / CENTS / (received / factorOf(currency));
}

// The chip "today R$ 5.71 · you bought 2% below": basis points of the trip average against today's rate.
function versusTodayOf(diffBp: null | number) {
  if (diffBp === null) {
    return null;
  }

  return {
    below: diffBp <= 0,
    percent: Math.abs(Math.round((diffBp / BP_PER_PERCENT) * 10) / 10),
  };
}

export {
  boughtPercent,
  factorOf,
  parseRate,
  previewPurchase,
  rateOf,
  versusTodayOf,
};
