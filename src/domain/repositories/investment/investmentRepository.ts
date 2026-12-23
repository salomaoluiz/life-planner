import { RecurrenceFrequency } from "@domain/entities/financial/RecurrenceEntity";
import {
  InvestmentAssetClass,
  InvestmentAssetStatus,
  InvestmentFeeKind,
  InvestmentFixedIncomeLiquidity,
  InvestmentFixedIncomeProduct,
  InvestmentFixedIncomeRateMode,
  InvestmentFixedIncomeRedemptionKind,
  InvestmentIncomeScope,
  InvestmentIncomeStatus,
  InvestmentIncomeType,
  InvestmentOperationType,
  InvestmentPriceRange,
  InvestmentQuoteMarket,
} from "@domain/entities/investment/enums";
import {
  InvestmentAllocation,
  InvestmentAsset,
  InvestmentAssetDetail,
  InvestmentContribution,
  InvestmentContributionSettings,
  InvestmentConversion,
  InvestmentConversionResult,
  InvestmentDataSources,
  InvestmentDataSourceTest,
  InvestmentEventSuggestion,
  InvestmentFixedIncomeAdjustmentResult,
  InvestmentFixedIncomeRedemptionPreview,
  InvestmentFixedIncomeSimulation,
  InvestmentFixedIncomeWriteResult,
  InvestmentIncome,
  InvestmentIncomeDefaults,
  InvestmentIncomeLink,
  InvestmentIncomePage,
  InvestmentIncomeSeries,
  InvestmentIncomeSeriesCreated,
  InvestmentIncomeSeriesPreview,
  InvestmentIncomeSuggestion,
  InvestmentMarketIndex,
  InvestmentMarketIndexes,
  InvestmentMarketIndexHistory,
  InvestmentOperationResult,
  InvestmentPriceHistory,
  InvestmentProjectedIncome,
  InvestmentQuotesRefresh,
  InvestmentsDashboard,
  InvestmentsHomeSummary,
  InvestmentTickerSuggestion,
  InvestmentValuationResult,
} from "@domain/entities/investment/InvestmentEntities";
import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import {
  MatrixAnalysis,
  MatrixAnswer,
  MatrixClassLink,
  MatrixForm,
  MatrixGroup,
  MatrixHistory,
  MatrixKind,
  MatrixTemplateGroup,
  MatrixUpdateResult,
} from "@domain/entities/investment/MatrixEntities";
import {
  InvestmentAssetReviews,
  InvestmentMarkReviewedResult,
  InvestmentPostponeResult,
  InvestmentReviewContext,
  InvestmentReviews,
  InvestmentReviewSettingsResult,
  InvestmentReviewsSummary,
} from "@domain/entities/investment/ReviewEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

// Spec 108: the id of the suggestion; any other field overrides what the provider announced (the edit path).
export interface ApproveInvestmentEventSuggestionParams {
  bonusPercent?: string;
  bonusUnitCost?: null | string;
  date?: string;
  id: string;
  ratioFrom?: string;
  ratioTo?: string;
  type?: InvestmentOperationType;
}

// Spec 107: the fields the owner types; nullish optional ones are sent as `null` to clear them on edit.
export interface ApproveInvestmentIncomeSuggestionParams extends Partial<InvestmentIncomeFields> {
  id: string;
}

// Spec 142: the Fundamental matrix.
export interface CopyMatrixGroupsParams {
  applyDefaultsToExisting: boolean;
  fromOwnerId: string;
  groupIds?: string[];
  locale: "en-US" | "pt-BR";
  toOwnerId: string;
}

export interface CreateFixedIncomeContributionParams {
  accountId?: string;
  // Cents.
  amount: number;
  assetId: string;
  date: string;
  generateTransaction: boolean;
}

export interface CreateFixedIncomeRedemptionParams {
  accountId?: string;
  assetId: string;
  date: string;
  generateTransaction: boolean;
  kind: InvestmentFixedIncomeRedemptionKind;
  // Cents that really landed in the account.
  netAmount: number;
}

export interface CreateFixedIncomeTitleParams {
  contribution: {
    accountId?: string;
    amount: number;
    date: string;
    generateTransaction: boolean;
  };
  name: string;
  owner: OwnerType;
  ownerId: string;
  rate: FixedIncomeRateParams;
  terms: FixedIncomeTermsParams;
}

export interface CreateInvestmentAssetParams {
  assetClass: InvestmentAssetClass;
  currency?: string;
  // Decimal text; creates the first valuation dated today.
  currentUnitPrice?: string;
  name: string;
  owner: OwnerType;
  ownerId: string;
  // Spec 139: 0..10.
  score?: null | number;
  ticker?: string;
}

// Spec 112 FR 1, 6, 14: the origin converts into an existing asset or a new one (class and currency come from the
// origin). `cashAmount` is in cents; the reference value is the value of one destination quota on the date.
export interface CreateInvestmentConversionParams {
  accountId?: string;
  assetId: string;
  cashAmount?: number;
  cashReferenceUnitValue?: string;
  // `YYYY-MM-DD`, the record date.
  date: string;
  destination:
    | { assetId: string }
    | { newAsset: { name: string; ticker: string } };
  generateTransaction: boolean;
  ratioFrom: string;
  ratioTo: string;
}

// Spec 108 FR 4-5: a split / reverse split needs the ratio, a bonus the percent (and optionally the cost per share).
export interface CreateInvestmentEventParams {
  assetId: string;
  bonusPercent?: string;
  bonusUnitCost?: string;
  // `YYYY-MM-DD`, the data-com.
  date: string;
  ratioFrom?: string;
  ratioTo?: string;
  type: InvestmentOperationType;
}

// Spec 108 FR 15: the cash of a fraction auction (`grossAmount` in cents; 0 writes the fraction off).
export interface CreateInvestmentFractionSaleParams {
  accountId?: string;
  date: string;
  eventId: string;
  fees: InvestmentFeeParams[];
  generateTransaction: boolean;
  grossAmount: number;
}

export interface CreateInvestmentIncomeParams extends InvestmentIncomeFields {
  assetId: string;
}

// Spec 115: the series rule as the form sends it; `accountId` and `categoryId` only with `withFinance`.
export interface CreateInvestmentIncomeSeriesParams {
  accountId?: string;
  amountPerUnit: string;
  assetId: string;
  categoryId?: string;
  endDate?: null | string;
  exDateOffsetDays?: null | number;
  firstPaymentDate: string;
  frequency: RecurrenceFrequency;
  markPastAsReceived?: boolean;
  notes?: null | string;
  type: InvestmentIncomeType;
  withFinance?: boolean;
}

export interface CreateInvestmentOperationParams {
  accountId?: string;
  assetId: string;
  // `YYYY-MM-DD`
  date: string;
  fees: InvestmentFeeParams[];
  // BRL per USD; omitted = the API defaults it (USD assets).
  fxRate?: null | string;
  generateTransaction: boolean;
  // Spec 168: recording a GOAL "To record" item as a BUY (the API recalculates the item in the same request).
  inboxItemId?: string;
  quantity: string;
  type: InvestmentOperationType;
  unitPrice: string;
}

export interface CreateMatrixGroupParams {
  applyDefaultToExisting: boolean;
  classes: MatrixClassLink[];
  kind: MatrixKind;
  name: string;
  ownerId: string;
  questions: { hint?: null | string; text: string }[];
  weight: null | number;
}

export interface DeleteInvestmentIncomeParams {
  id: string;
  scope?: InvestmentIncomeScope;
}

// Spec 105: a rate as the owner types it; the API derives the effective rate.
export interface FixedIncomeRateParams {
  // Percentages as decimal text ("110", "14,90" is normalized by the datasource).
  annualRate?: string;
  cdiPercent?: string;
  mode: InvestmentFixedIncomeRateMode;
  spread?: string;
  // `YYYY-MM-DD`; absent on the first rate of a new title (it starts on the contribution date).
  startDate?: string;
}

export interface FixedIncomeTermsParams {
  liquidity: InvestmentFixedIncomeLiquidity;
  // `YYYY-MM-DD`, only for `GRACE_PERIOD`.
  liquidityDate?: null | string;
  maturityDate: string;
  product: InvestmentFixedIncomeProduct;
  taxExempt: boolean;
}

export interface GetInvestmentAllocationParams {
  ownerId: string;
}

export interface GetInvestmentAssetReviewsParams {
  assetId: string;
  cursor?: string;
}

// The app filters All / Personal / Family on the client, so the API call has no owner filter.
export interface GetInvestmentAssetsParams {
  status: InvestmentAssetStatus;
}

export interface GetInvestmentEventSuggestionsParams {
  assetId?: string;
}

export interface GetInvestmentIncomeDefaultsParams {
  assetId: string;
  exDate?: string;
  type?: InvestmentIncomeType;
}

export interface GetInvestmentIncomeSeriesProjectionsParams {
  from: string;
  to: string;
}

export interface GetInvestmentIncomesParams {
  assetId?: string;
  cursor?: string;
  // Period of the cross-asset list (`YYYY-MM-DD`, up to 2 years).
  from?: string;
  limit?: number;
  // One owner of the cross-asset list (spec 134); none = every readable owner.
  ownerId?: string;
  status?: InvestmentIncomeStatus;
  to?: string;
  type?: InvestmentIncomeType;
}

export interface GetInvestmentIncomeSuggestionsParams {
  assetId?: string;
}
// Spec 113 FR 19: a period of at most 30 years, `YYYY-MM-DD`.
export interface GetInvestmentMarketIndexHistoryParams {
  from: string;
  index: InvestmentMarketIndex;
  to: string;
}
export interface GetInvestmentPriceHistoryParams {
  id: string;
  range: InvestmentPriceRange;
}
export interface GetInvestmentReinvestmentSettingsParams {
  ownerId: string;
}

// Spec 141: `today` is the client's local date (the API falls back to the São Paulo date).
export interface GetInvestmentReviewContextParams {
  assetId: string;
  today?: string;
}

export interface GetInvestmentReviewsParams {
  ownerId: string;
  today?: string;
}

export interface GetInvestmentReviewsSummaryParams {
  ownerId?: string;
  today?: string;
}

export interface GetInvestmentsDashboardParams {
  // `YYYY-MM-DD`, inclusive; `from <= to <= today`, at most 10 years.
  from: string;
  ownerIds: string[];
  to: string;
  // The client's local calendar date.
  today: string;
}

export interface GetInvestmentsHomeSummaryParams {
  ownerIds: string[];
  // The client's local calendar date, `YYYY-MM-DD`.
  today: string;
}

export interface GetMatrixGroupsParams {
  includeArchived?: boolean;
  ownerId: string;
}

export interface GetMatrixHistoryParams {
  assetId: string;
  changedOnly?: boolean;
  cursor?: string;
  groupId?: string;
}

export interface ImportMatrixTemplateParams {
  applyDefaultsToExisting: boolean;
  keys: string[];
  locale: "en-US" | "pt-BR";
  ownerId: string;
}

export interface InvestmentFeeParams {
  // Cents.
  amount: number;
  description?: string;
  kind: InvestmentFeeKind;
}

export interface InvestmentIncomeFields {
  // Spec 115: required with `withFinance` (the default), forbidden without it.
  accountId?: string;
  amountPerUnit?: null | string;
  categoryId?: string;
  exDate?: null | string;
  // Cents that landed (or will land) in the account.
  netAmount: number;
  notes?: null | string;
  paymentDate: string;
  quantity?: null | string;
  status: InvestmentIncomeStatus;
  type: InvestmentIncomeType;
  withFinance?: boolean;
}

export interface InvestmentOperationLink {
  assetId: string;
  operationId: string;
}

export type InvestmentRepository = MatrixRepository & {
  approveEventSuggestion(
    params: ApproveInvestmentEventSuggestionParams,
  ): Promise<InvestmentOperationResult>;
  approveIncomeSuggestion(
    params: ApproveInvestmentIncomeSuggestionParams,
  ): Promise<InvestmentIncome>;
  createAsset(params: CreateInvestmentAssetParams): Promise<InvestmentAsset>;
  createConversion(
    params: CreateInvestmentConversionParams,
  ): Promise<InvestmentConversionResult>;
  createEvent(
    params: CreateInvestmentEventParams,
  ): Promise<InvestmentOperationResult>;
  createFixedIncomeContribution(
    params: CreateFixedIncomeContributionParams,
  ): Promise<InvestmentFixedIncomeWriteResult>;
  createFixedIncomeRate(
    assetId: string,
    rate: FixedIncomeRateParams,
  ): Promise<InvestmentAssetDetail>;
  createFixedIncomeRedemption(
    params: CreateFixedIncomeRedemptionParams,
  ): Promise<InvestmentFixedIncomeWriteResult>;
  createFixedIncomeTitle(
    params: CreateFixedIncomeTitleParams,
  ): Promise<InvestmentAssetDetail>;
  createFractionSale(
    params: CreateInvestmentFractionSaleParams,
  ): Promise<InvestmentOperationResult>;
  createIncome(params: CreateInvestmentIncomeParams): Promise<InvestmentIncome>;
  createIncomeSeries(
    params: CreateInvestmentIncomeSeriesParams,
  ): Promise<InvestmentIncomeSeriesCreated>;
  createOperation(
    params: CreateInvestmentOperationParams,
  ): Promise<InvestmentOperationResult>;
  deleteAsset(id: string): Promise<void>;
  deleteConversion(id: string): Promise<void>;
  deleteFixedIncomeAdjustment(id: string): Promise<void>;
  deleteFixedIncomeRate(id: string): Promise<void>;
  deleteIncome(params: DeleteInvestmentIncomeParams): Promise<void>;
  deleteOperation(id: string): Promise<void>;
  deleteValuation(id: string): Promise<void>;
  getAllocation(
    params: GetInvestmentAllocationParams,
  ): Promise<InvestmentAllocation>;
  getAsset(id: string): Promise<InvestmentAssetDetail>;
  getAssetReviews(
    params: GetInvestmentAssetReviewsParams,
  ): Promise<InvestmentAssetReviews>;
  getAssets(params: GetInvestmentAssetsParams): Promise<InvestmentAsset[]>;
  getConversion(id: string): Promise<InvestmentConversion>;
  getDashboard(
    params: GetInvestmentsDashboardParams,
  ): Promise<InvestmentsDashboard>;
  getDataSources(): Promise<InvestmentDataSources>;
  getEventSuggestions(
    params: GetInvestmentEventSuggestionsParams,
  ): Promise<InvestmentEventSuggestion[]>;
  getHomeSummary(
    params: GetInvestmentsHomeSummaryParams,
  ): Promise<InvestmentsHomeSummary>;
  getIncome(id: string): Promise<InvestmentIncome>;
  getIncomeDefaults(
    params: GetInvestmentIncomeDefaultsParams,
  ): Promise<InvestmentIncomeDefaults>;
  // The income behind a locked finance row (spec 107 FR 16); undefined for any other row.
  getIncomeLink(
    transactionId: string,
  ): Promise<InvestmentIncomeLink | undefined>;
  getIncomes(params: GetInvestmentIncomesParams): Promise<InvestmentIncomePage>;
  getIncomeSeries(assetId: string): Promise<InvestmentIncomeSeries[]>;
  getIncomeSeriesById(id: string): Promise<InvestmentIncomeSeries>;
  getIncomeSeriesProjections(
    params: GetInvestmentIncomeSeriesProjectionsParams,
  ): Promise<InvestmentProjectedIncome[]>;
  getIncomeSuggestions(
    params: GetInvestmentIncomeSuggestionsParams,
  ): Promise<InvestmentIncomeSuggestion[]>;
  getMarketIndexes(): Promise<InvestmentMarketIndexes>;
  getMarketIndexHistory(
    params: GetInvestmentMarketIndexHistoryParams,
  ): Promise<InvestmentMarketIndexHistory>;
  // The operation behind a finance row of an investment category; undefined for any other row.
  getOperationLink(
    transactionId: string,
  ): Promise<InvestmentOperationLink | undefined>;
  getPriceHistory(
    params: GetInvestmentPriceHistoryParams,
  ): Promise<InvestmentPriceHistory>;
  getReinvestmentSettings(
    params: GetInvestmentReinvestmentSettingsParams,
  ): Promise<InvestmentReinvestmentSettingsEntity>;
  getReviewContext(
    params: GetInvestmentReviewContextParams,
  ): Promise<InvestmentReviewContext>;
  getReviews(params: GetInvestmentReviewsParams): Promise<InvestmentReviews>;
  getReviewsSummary(
    params: GetInvestmentReviewsSummaryParams,
  ): Promise<InvestmentReviewsSummary>;
  markReviewed(
    params: MarkInvestmentReviewedParams,
  ): Promise<InvestmentMarkReviewedResult>;
  postponeReview(
    params: PostponeInvestmentReviewParams,
  ): Promise<InvestmentPostponeResult>;
  previewFixedIncomeRedemption(
    params: PreviewFixedIncomeRedemptionParams,
  ): Promise<InvestmentFixedIncomeRedemptionPreview>;
  previewIncomeSeries(
    params: CreateInvestmentIncomeSeriesParams,
  ): Promise<InvestmentIncomeSeriesPreview>;
  receiveIncome(
    params: ReceiveInvestmentIncomeParams,
  ): Promise<InvestmentIncome>;
  refreshMarketIndexes(): Promise<InvestmentMarketIndexes>;
  refreshQuotes(
    params: RefreshInvestmentQuotesParams,
  ): Promise<InvestmentQuotesRefresh>;
  rejectEventSuggestion(id: string): Promise<void>;
  rejectIncomeSuggestion(id: string): Promise<void>;
  searchTickers(
    params: SearchInvestmentTickersParams,
  ): Promise<InvestmentTickerSuggestion[]>;
  setAllocationTargets(
    params: SetInvestmentAllocationTargetsParams,
  ): Promise<InvestmentAllocation>;
  setContributionSettings(
    params: SetInvestmentContributionSettingsParams,
  ): Promise<InvestmentContributionSettings>;
  setReinvestmentSettings(
    params: SetInvestmentReinvestmentSettingsParams,
  ): Promise<InvestmentReinvestmentSettingsEntity>;
  setReviewSettings(
    params: SetInvestmentReviewSettingsParams,
  ): Promise<InvestmentReviewSettingsResult>;
  simulateContribution(
    params: SimulateInvestmentContributionParams,
  ): Promise<InvestmentContribution>;
  simulateFixedIncome(
    params: SimulateFixedIncomeParams,
  ): Promise<InvestmentFixedIncomeSimulation>;
  testDataSource(provider: string): Promise<InvestmentDataSourceTest>;
  undoPostponeReview(assetId: string): Promise<{ nextReviewOn: string }>;
  updateAsset(params: UpdateInvestmentAssetParams): Promise<InvestmentAsset>;
  updateConversion(
    params: UpdateInvestmentConversionParams,
  ): Promise<InvestmentConversionResult>;
  updateFixedIncomeRate(
    params: UpdateFixedIncomeRateParams,
  ): Promise<InvestmentAssetDetail>;
  updateIncome(params: UpdateInvestmentIncomeParams): Promise<InvestmentIncome>;
  updateIncomeSeries(
    params: UpdateInvestmentIncomeSeriesParams,
  ): Promise<InvestmentIncomeSeries>;
  updateOperation(
    params: UpdateInvestmentOperationParams,
  ): Promise<InvestmentOperationResult>;
  upsertFixedIncomeAdjustment(
    params: UpsertFixedIncomeAdjustmentParams,
  ): Promise<InvestmentFixedIncomeAdjustmentResult>;
  upsertFixedIncomeTerms(
    params: UpsertFixedIncomeTermsParams,
  ): Promise<InvestmentAssetDetail>;
  upsertValuation(
    params: UpsertInvestmentValuationParams,
  ): Promise<InvestmentValuationResult>;
};

export interface MarkInvestmentReviewedParams {
  // Spec 142: the matrix answers (null = blank); questions that are not listed stay blank.
  answers?: { answer: MatrixAnswer | null; questionId: string }[];
  assetId: string;
  note?: null | string;
  score?: null | number;
  today?: string;
}

export type MatrixRepository = {
  copyMatrixGroups(params: CopyMatrixGroupsParams): Promise<MatrixGroup[]>;
  createMatrixGroup(params: CreateMatrixGroupParams): Promise<MatrixGroup>;
  getAssetAnalysis(assetId: string): Promise<MatrixAnalysis>;
  getAssetAnalysisForm(assetId: string): Promise<MatrixForm>;
  getAssetAnalysisHistory(
    params: GetMatrixHistoryParams,
  ): Promise<MatrixHistory>;
  getMatrixGroups(params: GetMatrixGroupsParams): Promise<MatrixGroup[]>;
  getMatrixTemplate(locale: "en-US" | "pt-BR"): Promise<MatrixTemplateGroup[]>;
  importMatrixTemplate(
    params: ImportMatrixTemplateParams,
  ): Promise<MatrixGroup[]>;
  reorderMatrixGroups(params: ReorderMatrixGroupsParams): Promise<void>;
  setAssetAnalysisGroups(params: SetAssetAnalysisGroupsParams): Promise<void>;
  updateMatrixGroup(
    params: UpdateMatrixGroupParams,
  ): Promise<MatrixUpdateResult>;
};

export interface PostponeInvestmentReviewParams {
  assetId: string;
  today?: string;
}

export interface PreviewFixedIncomeRedemptionParams {
  assetId: string;
  date: string;
  kind: InvestmentFixedIncomeRedemptionKind;
  netAmount: number;
}

export interface ReceiveInvestmentIncomeParams {
  accountId?: string;
  id: string;
  // Cents that really landed; the planned value when omitted.
  netAmount?: number;
  // `YYYY-MM-DD`, today when omitted.
  receivedOn?: string;
}

export interface RefreshInvestmentQuotesParams {
  assetIds?: string[];
}

export interface ReorderMatrixGroupsParams {
  ids: string[];
  ownerId: string;
}

export interface SearchInvestmentTickersParams {
  market: InvestmentQuoteMarket;
  q: string;
}

export interface SetAssetAnalysisGroupsParams {
  assetId: string;
  groupIds: string[];
}

export interface SetInvestmentAllocationTargetsParams {
  ownerId: string;
  targets: {
    assetClass: InvestmentAssetClass;
    // Spec 170: 1..10000, null clears the limit, omitted keeps it.
    maxAssetInClassBp?: null | number;
    targetBp: number;
  }[];
}

export interface SetInvestmentContributionSettingsParams {
  // Spec 170: 1..10000, null clears the limit, omitted keeps it.
  maxAssetPortfolioBp?: null | number;
  maxAssets: number;
  minBlockCents: number;
  ownerId: string;
}

export interface SetInvestmentReinvestmentSettingsParams {
  // `null` clears the default (the API treats an omitted field the same way).
  accountId?: null | string;
  categoryId?: null | string;
  enabled: boolean;
  ownerId: string;
}

export interface SetInvestmentReviewSettingsParams {
  enabled: boolean;
  ownerId: string;
  today?: string;
  windowMonths: number;
}

export interface SimulateFixedIncomeParams {
  amount: number;
  date: string;
  maturityDate: string;
  rate: FixedIncomeRateParams;
  taxExempt: boolean;
}

export interface SimulateInvestmentContributionParams {
  amountCents: number;
  maxAssets?: number;
  minBlockCents?: number;
  ownerId: string;
}

export interface UpdateFixedIncomeRateParams {
  id: string;
  rate: FixedIncomeRateParams;
}

export interface UpdateInvestmentAssetParams {
  assetClass?: InvestmentAssetClass;
  currency?: string;
  id: string;
  name?: string;
  owner?: OwnerType;
  ownerId?: string;
  // Spec 139: 0..10, `null` clears it.
  score?: null | number;
  // Spec 170: a string is stored as MANUAL, `null` clears the sector; never together with `sectorAuto`.
  sector?: null | string;
  // Spec 170: true drops the manual sector and reads the automatic one again.
  sectorAuto?: boolean;
  status?: InvestmentAssetStatus;
  // `null` clears it.
  ticker?: null | string;
}

// Spec 112 FR 18: any subset; `cashAmount: null` removes the cash part. The destination can't change.
export interface UpdateInvestmentConversionParams {
  accountId?: string;
  cashAmount?: null | number;
  cashReferenceUnitValue?: string;
  date?: string;
  generateTransaction?: boolean;
  id: string;
  ratioFrom?: string;
  ratioTo?: string;
}

export interface UpdateInvestmentIncomeParams extends Partial<InvestmentIncomeFields> {
  // Spec 115 `THIS_AND_NEXT`: the series rule fields.
  endDate?: null | string;
  exDateOffsetDays?: null | number;
  frequency?: RecurrenceFrequency;
  id: string;
  // Required for an income of a series.
  scope?: InvestmentIncomeScope;
}

export interface UpdateInvestmentIncomeSeriesParams {
  accountId?: string;
  amountPerUnit?: string;
  categoryId?: string;
  // `null` clears the end date (reopens an ended series).
  endDate?: null | string;
  id: string;
  notes?: null | string;
  withFinance?: boolean;
}

export interface UpdateInvestmentOperationParams {
  accountId?: null | string;
  // Spec 108: the fields of an event (null clears the cost per new share) and the auction amount of a fraction sale.
  bonusPercent?: string;
  bonusUnitCost?: null | string;
  date?: string;
  fees?: InvestmentFeeParams[];
  fxRate?: null | string;
  generateTransaction?: boolean;
  grossAmount?: number;
  id: string;
  quantity?: string;
  ratioFrom?: string;
  ratioTo?: string;
  unitPrice?: string;
}

export interface UpdateMatrixGroupParams {
  applyDefaultToExisting?: boolean;
  archived?: boolean;
  classes?: MatrixClassLink[];
  id: string;
  kind?: MatrixKind;
  name?: string;
  questions?: { hint?: null | string; id?: string; text: string }[];
  weight?: null | number;
}

export interface UpsertFixedIncomeAdjustmentParams {
  assetId: string;
  date: string;
  // Cents.
  grossAmount: number;
}

export interface UpsertFixedIncomeTermsParams {
  assetId: string;
  // Required to convert a manual asset.
  rate?: FixedIncomeRateParams;
  terms: FixedIncomeTermsParams;
}

export interface UpsertInvestmentValuationParams {
  assetId: string;
  date: string;
  unitPrice: string;
}
