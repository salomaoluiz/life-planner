import {
  FinancingAmortizationResultEntity,
  FinancingDetailEntity,
  FinancingDetailResponseEntity,
  FinancingHistoryPageEntity,
  FinancingListEntity,
  FinancingMode,
  FinancingPreviewEntity,
  FinancingRateUnit,
  FinancingSimulationEntity,
} from "@domain/entities/financial/FinancingEntity";

// Spec 167 §7: financings. Never cached on the device (React Query holds the responses).
export type FinancialFinancingRepository = {
  adjustBalance(
    params: FinancingContextParams & {
      balance: number;
      date: string;
      id: string;
    },
  ): Promise<FinancingDetailEntity>;
  amortize(
    params: FinancingContextParams & {
      accountId?: string;
      amount: number;
      date: string;
      id: string;
      mode?: FinancingMode;
    },
  ): Promise<FinancingAmortizationResultEntity>;
  changeTerm(
    params: FinancingContextParams & { id: string; installments: number },
  ): Promise<FinancingDetailEntity>;
  create(
    params: CreateFinancingRepositoryParams & FinancingContextParams,
  ): Promise<FinancingDetailEntity>;
  delete(params: FinancingContextParams & { id: string }): Promise<void>;
  deleteEvent(
    params: FinancingContextParams & { eventId: string; id: string },
  ): Promise<FinancingDetailEntity>;
  get(
    params: FinancingContextParams & { id: string },
  ): Promise<FinancingDetailResponseEntity>;
  getHistory(
    params: FinancingContextParams & { cursor?: string; id: string },
  ): Promise<FinancingHistoryPageEntity>;
  list(
    params: FinancingContextParams & {
      ownerIds: string[];
      status: "ACTIVE" | "PAID_OFF";
    },
  ): Promise<FinancingListEntity>;
  preview(
    params: CreateFinancingRepositoryParams & FinancingContextParams,
  ): Promise<FinancingPreviewEntity>;
  simulate(
    params: FinancingContextParams & {
      amount: number;
      id: string;
      mode?: FinancingMode;
    },
  ): Promise<FinancingSimulationEntity>;
  // Spec 167 FR 26: "Desvincular do financiamento" on a payment row.
  unlinkTransaction(
    params: FinancingContextParams & { transactionId: string },
  ): Promise<void>;
  update(
    params: FinancingContextParams & UpdateFinancingRepositoryParams,
  ): Promise<FinancingDetailEntity>;
};

interface CreateFinancingRepositoryParams extends FinancingFormParams {
  owner: "FAMILY" | "USER";
  ownerId: string;
}

interface FinancingContextParams {
  locale?: string;
  today: string;
}

// Spec 167: the form of a financing (create, preview and edit send the same fields).
interface FinancingFormParams {
  accountId: string;
  amortizationMode: FinancingMode;
  categoryId: string;
  color?: null | string;
  fees: { amount: number; name: string }[];
  icon?: null | string;
  installments?: number;
  monthlyAmortization?: number;
  name: string;
  notes?: null | string;
  paymentDay: number;
  principal: number;
  rateUnit: FinancingRateUnit;
  rateValue: number;
  startMonth: string;
}

interface UpdateFinancingRepositoryParams extends Partial<FinancingFormParams> {
  archived?: boolean;
  id: string;
}

export type {
  CreateFinancingRepositoryParams,
  FinancingContextParams,
  FinancingFormParams,
  UpdateFinancingRepositoryParams,
};
