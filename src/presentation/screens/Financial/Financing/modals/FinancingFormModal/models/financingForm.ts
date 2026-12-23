import {
  FinancingDetailEntity,
  FinancingMode,
  FinancingRateUnit,
} from "@domain/entities/financial/FinancingEntity";
import { TranslationKeys } from "@presentation/i18n/types";
import { parseRate } from "@screens/Financial/Financing/models/financingFormat";

interface FeeState {
  amountCents: number;
  key: string;
  name: string;
}

type FinancingFormErrors = Partial<
  Record<
    | "account"
    | "category"
    | "day"
    | "month"
    | "name"
    | "principal"
    | "rate"
    | "term",
    TranslationKeys
  >
>;

interface FinancingFormState {
  accountId: string;
  amortizationCents: number;
  categoryId: string;
  fees: FeeState[];
  installmentAmountCents: number;
  installmentsText: string;
  mode: FinancingMode;
  name: string;
  ownerId: string;
  paymentDayText: string;
  principalCents: number;
  rateText: string;
  rateUnit: FinancingRateUnit;
  startMonth: string;
  termKind: FinancingFormTermKind;
}

// Spec 171 FR 3: "Nº de parcelas" | "Amortização/mês" | "Valor da parcela".
type FinancingFormTermKind = "amortization" | "amount" | "installments";

const MAX_NAME = 60;
const MAX_FEES = 10;
const MAX_PRINCIPAL = 10000000000;
const MAX_INSTALLMENT_AMOUNT = 10000000000;
const RATE_LIMITS: Record<FinancingRateUnit, number> = { MONTH: 20, YEAR: 500 };

function createInitialState(params: {
  ownerId: string;
  startMonth: string;
}): FinancingFormState {
  return {
    accountId: "",
    amortizationCents: 0,
    categoryId: "",
    fees: [],
    installmentAmountCents: 0,
    installmentsText: "",
    mode: "REDUCE_INSTALLMENT",
    name: "",
    ownerId: params.ownerId,
    paymentDayText: "10",
    principalCents: 0,
    rateText: "",
    rateUnit: "YEAR",
    startMonth: params.startMonth,
    termKind: "installments",
  };
}

function isSameState(a: FinancingFormState, b: FinancingFormState): boolean {
  return JSON.stringify(toComparable(a)) === JSON.stringify(toComparable(b));
}

function newFeeKey(): string {
  return `fee-${Math.random().toString(36).slice(2, 9)}`;
}

// Spec 167 FR 4: principal, first month and term rebuild the schedule from the start (the form warns).
function rewritesSchedule(
  state: FinancingFormState,
  initial: FinancingFormState,
): boolean {
  return (
    state.principalCents !== initial.principalCents ||
    state.startMonth !== initial.startMonth ||
    state.installmentsText !== initial.installmentsText ||
    state.termKind !== initial.termKind ||
    state.amortizationCents !== initial.amortizationCents ||
    state.installmentAmountCents !== initial.installmentAmountCents
  );
}

function stateFromDetail(detail: FinancingDetailEntity): FinancingFormState {
  return {
    accountId: detail.accountId,
    amortizationCents: 0,
    categoryId: detail.categoryId,
    fees: detail.fees.map((fee) => ({
      amountCents: fee.amount,
      key: fee.id,
      name: fee.name,
    })),
    installmentAmountCents: detail.installmentAmount ?? 0,
    installmentsText: String(detail.installments),
    mode: detail.mode,
    name: detail.name,
    ownerId: detail.ownerId,
    paymentDayText: String(detail.paymentDay),
    principalCents: detail.principal,
    rateText: String(detail.rateValue).replace(".", ","),
    rateUnit: detail.rateUnit,
    startMonth: detail.startMonth,
    termKind:
      detail.termKind === "FIXED_INSTALLMENT" ? "amount" : "installments",
  };
}

// Exactly one term field goes to the API (spec 171 FR 1).
function termField(state: FinancingFormState) {
  if (state.termKind === "amount") {
    return { installmentAmount: state.installmentAmountCents };
  }

  return state.termKind === "installments"
    ? { installments: Number(state.installmentsText) }
    : { monthlyAmortization: state.amortizationCents };
}

function toComparable(state: FinancingFormState) {
  return {
    ...state,
    fees: state.fees.map((fee) => ({
      amountCents: fee.amountCents,
      name: fee.name,
    })),
  };
}

// The fields both create and preview send.
function toFormParams(state: FinancingFormState) {
  return {
    accountId: state.accountId,
    amortizationMode: state.mode,
    categoryId: state.categoryId,
    fees: state.fees
      .filter((fee) => fee.name.trim() !== "" && fee.amountCents > 0)
      .map((fee) => ({ amount: fee.amountCents, name: fee.name.trim() })),
    name: state.name.trim(),
    paymentDay: Number(state.paymentDayText),
    principal: state.principalCents,
    rateUnit: state.rateUnit,
    rateValue: parseRate(state.rateText),
    startMonth: state.startMonth,
    ...termField(state),
  };
}

function validate(state: FinancingFormState): FinancingFormErrors {
  const errors: FinancingFormErrors = {};
  const rate = parseRate(state.rateText);
  const day = Number(state.paymentDayText);
  const installments = Number(state.installmentsText);

  if (state.name.trim() === "" || state.name.trim().length > MAX_NAME) {
    errors.name = "financial.financing.form.errorName";
  }
  if (state.principalCents < 1 || state.principalCents > MAX_PRINCIPAL) {
    errors.principal = "financial.financing.form.errorBalance";
  }
  if (Number.isNaN(rate) || rate < 0 || rate > RATE_LIMITS[state.rateUnit]) {
    errors.rate = "financial.financing.form.errorRate";
  }
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(state.startMonth)) {
    errors.month = "financial.financing.form.errorMonth";
  }
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    errors.day = "financial.financing.form.errorDay";
  }
  if (state.termKind === "installments") {
    if (
      !Number.isInteger(installments) ||
      installments < 1 ||
      installments > 600
    ) {
      errors.term = "financial.financing.form.errorTerm";
    }
  } else if (state.termKind === "amount") {
    if (
      state.installmentAmountCents < 1 ||
      state.installmentAmountCents > MAX_INSTALLMENT_AMOUNT
    ) {
      errors.term = "financial.financing.form.errorTerm";
    }
  } else if (
    state.amortizationCents < 1 ||
    Math.ceil(state.principalCents / state.amortizationCents) > 600
  ) {
    errors.term = "financial.financing.form.errorTerm";
  }
  if (!state.accountId) {
    errors.account = "financial.financing.form.errorAccount";
  }
  if (!state.categoryId) {
    errors.category = "financial.financing.form.errorCategory";
  }

  return errors;
}

export {
  createInitialState,
  FinancingFormErrors,
  FinancingFormState,
  FinancingFormTermKind,
  isSameState,
  MAX_FEES,
  MAX_INSTALLMENT_AMOUNT,
  MAX_NAME,
  newFeeKey,
  rewritesSchedule,
  stateFromDetail,
  toFormParams,
  validate,
};
export type { FeeState };
