import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 165 FR 10: this month's received incomes and the rounded-up reinvestment amount (BRL cents).
export interface ReinvestmentPreviewEntity {
  amountCents: number;
  missingFxCount: number;
  // `YYYY-MM`
  month: string;
  receivedCents: number;
}

interface IInvestmentReinvestmentSettingsEntity {
  accountId: null | string;
  categoryId: null | string;
  enabled: boolean;
  owner: OwnerType;
  ownerId: string;
  preview: ReinvestmentPreviewEntity;
}

class InvestmentReinvestmentSettingsEntity implements IInvestmentReinvestmentSettingsEntity {
  accountId: null | string;
  categoryId: null | string;
  enabled: boolean;
  owner: OwnerType;
  ownerId: string;
  preview: ReinvestmentPreviewEntity;

  constructor(params: IInvestmentReinvestmentSettingsEntity) {
    this.accountId = params.accountId;
    this.categoryId = params.categoryId;
    this.enabled = params.enabled;
    this.owner = params.owner;
    this.ownerId = params.ownerId;
    this.preview = params.preview;
  }
}

export type { IInvestmentReinvestmentSettingsEntity };
export default InvestmentReinvestmentSettingsEntity;
