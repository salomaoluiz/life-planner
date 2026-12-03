import {
  CurrencyCode,
  DEFAULT_CURRENCY,
} from "@domain/entities/financial/Currency";
import {
  InvestmentAssetClass,
  InvestmentQuoteMarket,
  QUOTED_CLASS_MARKET,
  TICKER_REQUIRED_CLASSES,
} from "@domain/entities/investment/enums";
import {
  InvestmentAsset,
  InvestmentTickerSuggestion,
} from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import {
  CreateInvestmentAssetParams,
  UpdateInvestmentAssetParams,
} from "@domain/repositories/investment";
import { TranslationKeys } from "@presentation/i18n/types";
import { parseDecimal, ZERO } from "@utils/decimal";

// Spec 111: the two classes of the B3 market, the only ones a ticker can move between.
const B3_CLASSES = [
  InvestmentAssetClass.BR_STOCK,
  InvestmentAssetClass.BR_REIT,
];
const MAX_NAME = 100;
const MAX_TICKER = 20;
const TICKER_TEXT = /^[A-Z0-9.-]*$/;

type AssetFormErrors = Partial<
  Record<"currentValue" | "name" | "ticker", TranslationKeys>
>;

interface AssetFormState {
  assetClass: InvestmentAssetClass;
  // Spec 111: the class the last picked ticker set (the notice under the ticker field), `null` otherwise.
  classNotice: InvestmentAssetClass | null;
  currency: CurrencyCode;
  // The user typed the currency: the class stops suggesting one.
  currencyTouched: boolean;
  // Create only: optional first value per unit (decimal text).
  currentValue: string;
  name: string;
  // The user typed the name: the ticker stops filling it.
  nameTouched: boolean;
  ownerId: string;
  // The search result the user picked (spec 104 FR 24): a quoted class only saves a ticker that was picked.
  picked: InvestmentTickerSuggestion | null;
  // Spec 139: 0..100, `null` = no score (counts as 50).
  score: null | number;
  ticker: string;
}

// Spec 111 rule 14: the picked B3 ticker belongs to the other B3 class than the one selected.
function classMismatch(state: AssetFormState): boolean {
  const picked = state.picked;

  return (
    !!picked &&
    picked.ticker === state.ticker &&
    !!picked.assetClass &&
    B3_CLASSES.includes(picked.assetClass) &&
    B3_CLASSES.includes(state.assetClass) &&
    picked.assetClass !== state.assetClass
  );
}

function createInitialState(params: { ownerId: string }): AssetFormState {
  return {
    assetClass: InvestmentAssetClass.BR_STOCK,
    classNotice: null,
    currency: DEFAULT_CURRENCY,
    currencyTouched: false,
    currentValue: "",
    name: "",
    nameTouched: false,
    ownerId: params.ownerId,
    picked: null,
    score: null,
    ticker: "",
  };
}

function isSameState(a: AssetFormState, b: AssetFormState) {
  return (
    a.assetClass === b.assetClass &&
    a.currency === b.currency &&
    a.currentValue === b.currentValue &&
    a.name === b.name &&
    a.ownerId === b.ownerId &&
    a.score === b.score &&
    a.ticker === b.ticker
  );
}

// The market that quotes the class, or undefined for fixed income and unlisted assets.
function marketOf(
  assetClass: InvestmentAssetClass,
): InvestmentQuoteMarket | undefined {
  return QUOTED_CLASS_MARKET[assetClass];
}

// A quoted class needs a ticker picked from the search, unless it is the one the asset already has.
function needsPick(state: AssetFormState, initial?: AssetFormState): boolean {
  const market = marketOf(state.assetClass);

  if (!market || state.ticker.trim() === "") {
    return false;
  }
  // The asset's own ticker needs no new pick while it stays in the same market (spec 111 swaps Ações and FIIs).
  if (
    initial &&
    initial.ticker === state.ticker &&
    marketOf(initial.assetClass) === market
  ) {
    return false;
  }

  return !(
    state.picked?.ticker === state.ticker && state.picked.market === market
  );
}

function stateFromAsset(asset: InvestmentAsset): AssetFormState {
  return {
    assetClass: asset.assetClass,
    classNotice: null,
    currency: asset.currency,
    currencyTouched: true,
    currentValue: "",
    name: asset.name,
    nameTouched: true,
    ownerId: asset.ownerId,
    picked: null,
    score: asset.score ?? null,
    ticker: asset.ticker ?? "",
  };
}

function tickerRequired(assetClass: InvestmentAssetClass): boolean {
  return TICKER_REQUIRED_CLASSES.includes(assetClass);
}

function toCreateParams(
  state: AssetFormState,
  owner: OwnerType,
): CreateInvestmentAssetParams {
  return {
    assetClass: state.assetClass,
    currency: state.currency,
    currentUnitPrice: state.currentValue.trim() || undefined,
    name: state.name.trim(),
    owner,
    ownerId: state.ownerId,
    score: state.score,
    ticker: state.ticker.trim() || undefined,
  };
}

// Only what changed goes to the API; the owner pair always travels together.
function toUpdateParams(
  id: string,
  state: AssetFormState,
  initial: AssetFormState,
  owner: OwnerType,
): UpdateInvestmentAssetParams {
  const changes: UpdateInvestmentAssetParams = { id };

  if (state.assetClass !== initial.assetClass) {
    changes.assetClass = state.assetClass;
  }
  if (state.currency !== initial.currency) {
    changes.currency = state.currency;
  }
  if (state.name.trim() !== initial.name) {
    changes.name = state.name.trim();
  }
  if (state.ownerId !== initial.ownerId) {
    changes.owner = owner;
    changes.ownerId = state.ownerId;
  }
  if (state.score !== initial.score) {
    changes.score = state.score;
  }
  if (state.ticker !== initial.ticker) {
    changes.ticker = state.ticker.trim() === "" ? null : state.ticker.trim();
  }

  return changes;
}

function validate(
  state: AssetFormState,
  initial?: AssetFormState,
): AssetFormErrors {
  const errors: AssetFormErrors = {};

  if (state.name.trim() === "" || state.name.trim().length > MAX_NAME) {
    errors.name = "investment.form.asset.nameRequired";
  }
  if (
    (tickerRequired(state.assetClass) && state.ticker.trim() === "") ||
    !TICKER_TEXT.test(state.ticker)
  ) {
    errors.ticker = "investment.form.asset.tickerRequired";
  } else if (needsPick(state, initial)) {
    errors.ticker = "investment.ticker.notFound";
  } else if (classMismatch(state)) {
    errors.ticker =
      `investment.ticker.classMismatch.${state.picked!.assetClass}` as TranslationKeys;
  }
  if (state.currentValue.trim() !== "") {
    const value = parseDecimal(state.currentValue);

    if (value === null || value <= ZERO) {
      errors.currentValue = "investment.form.operation.unitPriceInvalid";
    }
  }

  return errors;
}

// Picking the class suggests the currency (foreign stock -> USD) until the user chose one.
function withAssetClass(
  state: AssetFormState,
  assetClass: InvestmentAssetClass,
): AssetFormState {
  const suggested =
    assetClass === InvestmentAssetClass.FOREIGN_STOCK
      ? "USD"
      : DEFAULT_CURRENCY;

  // A quoted class takes the currency of its market (spec 104 FR 24); the others keep the user's choice.
  const keepsChoice = !marketOf(assetClass) && state.currencyTouched;

  return {
    ...state,
    assetClass,
    classNotice: null,
    currency: keepsChoice ? state.currency : suggested,
  };
}

function withCurrency(
  state: AssetFormState,
  currency: CurrencyCode,
): AssetFormState {
  return { ...state, currency, currencyTouched: true };
}

function withName(state: AssetFormState, name: string): AssetFormState {
  return { ...state, name, nameTouched: true };
}

// Picking a search result fills ticker, name (until typed) and the currency of its market; between the two B3
// classes it also moves the class to the ticker's (spec 111 rule 11).
function withPicked(
  state: AssetFormState,
  suggestion: InvestmentTickerSuggestion,
): AssetFormState {
  const adjusts =
    !!suggestion.assetClass &&
    B3_CLASSES.includes(suggestion.assetClass) &&
    B3_CLASSES.includes(state.assetClass) &&
    suggestion.assetClass !== state.assetClass;

  return {
    ...state,
    assetClass: adjusts ? suggestion.assetClass! : state.assetClass,
    classNotice: adjusts ? suggestion.assetClass : null,
    currency: suggestion.currency,
    name: state.nameTouched || !suggestion.name ? state.name : suggestion.name,
    picked: suggestion,
    ticker: suggestion.ticker,
  };
}

// The ticker is upper-cased as typed; it pre-fills the name until the name was typed.
function withTicker(state: AssetFormState, ticker: string): AssetFormState {
  const next = ticker.toUpperCase().slice(0, MAX_TICKER);

  return {
    ...state,
    classNotice: null,
    name: state.nameTouched ? state.name : next,
    ticker: next,
  };
}

export type { AssetFormErrors, AssetFormState };
export {
  createInitialState,
  isSameState,
  marketOf,
  needsPick,
  stateFromAsset,
  tickerRequired,
  toCreateParams,
  toUpdateParams,
  validate,
  withAssetClass,
  withCurrency,
  withName,
  withPicked,
  withTicker,
};
