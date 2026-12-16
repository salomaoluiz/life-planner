export interface CountResult {
  difference: number;
  transactionId: null | string;
  view: CurrencyView | null;
}

// Spec 162: planned currency exchange and trip wallets. Money is in minor units of the trip currency (`paid`, `heldBrl`
// and `brl` in BRL cents), rates are decimal strings with 6 places.
export interface CurrencyPlan {
  alertRate: null | string;
  bought: number;
  finished: boolean;
  left: number;
  monthsLeft: number;
  perMonth: number;
  target: number;
}

export interface CurrencyPurchase {
  date: string;
  fee: number;
  fromAccountName: null | string;
  paid: number;
  rate: null | string;
  received: null | number;
  toAccountId: string;
  transferId: string;
  waitingAmount: boolean;
}

export interface CurrencyView {
  average: null | string;
  currency: string;
  diffBp: null | number;
  exchangeResult: ExchangeResult | null;
  held: number;
  heldBrl: number;
  leftover: Leftover | null;
  plan: CurrencyPlan | null;
  purchases: CurrencyPurchase[];
  readOnly: boolean;
  todayRate: null | string;
  todayRateDate: null | string;
  unmarkedTripTransfers: number;
  wallets: CurrencyWallet[];
}

export interface CurrencyWallet {
  accountId: string;
  archived: boolean;
  average: null | string;
  balance: number;
  name: string;
  openingBalance: number;
  openingRate: null | string;
  openingRateManual: boolean;
  owner: "FAMILY" | "USER";
  ownerName: null | string;
  purchaseCount: number;
  type: string;
}

export interface ExchangeResult {
  brl: number;
  exchanges: number;
}

export interface Leftover {
  amount: number;
  brl: number;
}

export interface WalletCandidate {
  balance: number;
  id: string;
  name: string;
  owner: "FAMILY" | "USER";
  receivedTripPurchase: boolean;
  type: string;
}
