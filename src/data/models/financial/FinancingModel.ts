import {
  FinancingAmortizationResultEntity,
  FinancingCurrentEntity,
  FinancingDetailEntity,
  FinancingDetailResponseEntity,
  FinancingHistoryItemEntity,
  FinancingHistoryPageEntity,
  FinancingHistoryPrevious,
  FinancingListEntity,
  FinancingMode,
  FinancingPreviewEntity,
  FinancingSacComparisonEntity,
  FinancingScheduleRowEntity,
  FinancingSimulationEntity,
  FinancingSummaryEntity,
  FinancingTermKind,
} from "@domain/entities/financial/FinancingEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// API shape of `/v1/finance/financings` (spec 167 section 7); money stays in cents, months and dates stay strings.
class FinancingModel {
  static amortizationFromJSON(data: Json): FinancingAmortizationResultEntity {
    return {
      financing: FinancingModel.detailFromJSON(data.financing as Json),
      transactionId: String(data.transactionId ?? ""),
    };
  }

  static detailFromJSON(data: Json): FinancingDetailEntity {
    return {
      ...summaryFromJSON(data),
      createdAt: String(data.createdAt ?? ""),
      fees: Array.isArray(data.fees)
        ? (data.fees as Json[]).map((fee) => ({
            amount: Number(fee.amount ?? 0),
            id: String(fee.id ?? ""),
            name: String(fee.name ?? ""),
          }))
        : [],
      installments: Number(data.installments ?? 0),
      interestToPay: Number(data.interestToPay ?? 0),
      next: data.next ? rowFromJSON(data.next as Json) : null,
      notes: nullableString(data.notes),
      overpaid: Number(data.overpaid ?? 0),
      startMonth: String(data.startMonth ?? ""),
    };
  }

  static detailResponseFromJSON(data: Json): FinancingDetailResponseEntity {
    return {
      financing: FinancingModel.detailFromJSON(data.financing as Json),
      history: FinancingModel.historyFromJSON(data.history as Json),
      schedule: rows(data.schedule),
    };
  }

  static historyFromJSON(data: Json): FinancingHistoryPageEntity {
    return {
      items: Array.isArray(data.items)
        ? (data.items as Json[]).map((item) => historyItemFromJSON(item))
        : [],
      nextCursor: nullableString(data.nextCursor),
    };
  }

  static listFromJSON(data: Json): FinancingListEntity {
    const totals = (data.totals ?? {}) as Json;

    return {
      items: Array.isArray(data.items)
        ? (data.items as Json[]).map((item) => summaryFromJSON(item))
        : [],
      totals: {
        balance: Number(totals.balance ?? 0),
        interestPaidYear: Number(totals.interestPaidYear ?? 0),
        nextInstallments: Number(totals.nextInstallments ?? 0),
      },
    };
  }

  static previewFromJSON(data: Json): FinancingPreviewEntity {
    return {
      amortizationFirst: Number(data.amortizationFirst ?? 0),
      amortizationNextToLast: Number(data.amortizationNextToLast ?? 0),
      belowMinimum: data.belowMinimum === true,
      equivalentRate: Number(data.equivalentRate ?? 0),
      firstInstallment: Number(data.firstInstallment ?? 0),
      installmentAmount: nullableNumber(data.installmentAmount),
      installments: Number(data.installments ?? 0),
      interestTotal: Number(data.interestTotal ?? 0),
      lastInstallment: Number(data.lastInstallment ?? 0),
      lastMonth: String(data.lastMonth ?? ""),
      minimumInstallment: nullableNumber(data.minimumInstallment),
      monthlyAmortization: Number(data.monthlyAmortization ?? 0),
      monthlyRate: Number(data.monthlyRate ?? 0),
      rows: rows(data.rows),
      sacComparison: sacComparisonFromJSON(data.sacComparison),
      termKind: termKindFromJSON(data.termKind),
    };
  }

  static simulationFromJSON(data: Json): FinancingSimulationEntity {
    return {
      balance: Number(data.balance ?? 0),
      installmentAmount: nullableNumber(data.installmentAmount),
      installments: Number(data.installments ?? 0),
      interestSaved: Number(data.interestSaved ?? 0),
      lastMonth: nullableString(data.lastMonth),
      ...optionalNumber("nextAmortization", data.nextAmortization),
      nextInstallment: Number(data.nextInstallment ?? 0),
    };
  }
}

function currentFromJSON(data: Json): FinancingCurrentEntity {
  return {
    amortization: Number(data.amortization ?? 0),
    fees: Number(data.fees ?? 0),
    inboxItemId: nullableString(data.inboxItemId),
    installment: Number(data.installment ?? 0),
    interest: Number(data.interest ?? 0),
    month: String(data.month ?? ""),
    state: data.state as FinancingCurrentEntity["state"],
  };
}

function historyItemFromJSON(data: Json): FinancingHistoryItemEntity {
  return {
    ...optionalNumber("amortization", data.amortization),
    ...optionalNumber("amount", data.amount),
    date: String(data.date ?? ""),
    ...optionalNumber("difference", data.difference),
    ...optionalNumber("extra", data.extra),
    id: String(data.id ?? ""),
    ...optionalNumber("installmentAmount", data.installmentAmount),
    ...optionalNumber("installments", data.installments),
    ...optionalNumber("interest", data.interest),
    ...(typeof data.mode === "string"
      ? { mode: data.mode as FinancingMode }
      : {}),
    ...(data.previous
      ? { previous: previousFromJSON(data.previous as Json) }
      : {}),
    ...(typeof data.transactionId === "string"
      ? { transactionId: data.transactionId }
      : {}),
    type: data.type as FinancingHistoryItemEntity["type"],
  };
}

function nullableNumber(value: unknown): null | number {
  return typeof value === "number" ? value : null;
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

function optionalNumber(key: string, value: unknown): Record<string, number> {
  return typeof value === "number" ? { [key]: value } : {};
}

function previousFromJSON(data: Json): FinancingHistoryPrevious {
  return {
    ...optionalNumber("installmentAmount", data.installmentAmount),
    ...optionalNumber("installments", data.installments),
    termKind: termKindFromJSON(data.termKind),
  };
}

function rowFromJSON(data: Json): FinancingScheduleRowEntity {
  return {
    amortization: Number(data.amortization ?? 0),
    balanceAfter: Number(data.balanceAfter ?? 0),
    fees: Number(data.fees ?? 0),
    installment: Number(data.installment ?? 0),
    interest: Number(data.interest ?? 0),
    month: String(data.month ?? ""),
    number: Number(data.number ?? 0),
  };
}

function rows(value: unknown): FinancingScheduleRowEntity[] {
  return Array.isArray(value)
    ? (value as Json[]).map((row) => rowFromJSON(row))
    : [];
}

function sacComparisonFromJSON(
  value: unknown,
): FinancingSacComparisonEntity | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const data = value as Json;

  return {
    firstInstallment: Number(data.firstInstallment ?? 0),
    interestTotal: Number(data.interestTotal ?? 0),
  };
}

function summaryFromJSON(data: Json): FinancingSummaryEntity {
  return {
    accountId: String(data.accountId ?? ""),
    amortizedTotal: Number(data.amortizedTotal ?? 0),
    balance: Number(data.balance ?? 0),
    belowMinimum: data.belowMinimum === true,
    categoryId: String(data.categoryId ?? ""),
    color: nullableString(data.color),
    current: data.current ? currentFromJSON(data.current as Json) : null,
    equivalentRate: Number(data.equivalentRate ?? 0),
    feesTotal: Number(data.feesTotal ?? 0),
    icon: nullableString(data.icon),
    id: String(data.id ?? ""),
    installmentAmount: nullableNumber(data.installmentAmount),
    interestPaid: Number(data.interestPaid ?? 0),
    lastMonth: nullableString(data.lastMonth),
    minimumInstallment: nullableNumber(data.minimumInstallment),
    mode: data.mode as FinancingMode,
    monthlyRate: Number(data.monthlyRate ?? 0),
    name: String(data.name ?? ""),
    owner: data.owner as OwnerType,
    ownerId: String(data.ownerId ?? ""),
    paidOffMonth: nullableString(data.paidOffMonth),
    paymentDay: Number(data.paymentDay ?? 0),
    percentPaidBp: Number(data.percentPaidBp ?? 0),
    principal: Number(data.principal ?? 0),
    rateUnit: data.rateUnit as FinancingSummaryEntity["rateUnit"],
    rateValue: Number(data.rateValue ?? 0),
    remainingInstallments: Number(data.remainingInstallments ?? 0),
    status: data.status as FinancingSummaryEntity["status"],
    termKind: termKindFromJSON(data.termKind),
  };
}

// Anything but the new kind is SAC: old responses carry no `termKind`.
function termKindFromJSON(value: unknown): FinancingTermKind {
  return value === "FIXED_INSTALLMENT" ? "FIXED_INSTALLMENT" : "SAC";
}

export default FinancingModel;
