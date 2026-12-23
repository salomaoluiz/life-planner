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
  InvestmentAssetReviews,
  InvestmentMarkReviewedResult,
  InvestmentPostponeResult,
  InvestmentReviewContext,
  InvestmentReviews,
  InvestmentReviewSettingsResult,
  InvestmentReviewsSummary,
} from "@domain/entities/investment/ReviewEntities";
import {
  ApproveInvestmentEventSuggestionParams,
  ApproveInvestmentIncomeSuggestionParams,
  CreateFixedIncomeContributionParams,
  CreateFixedIncomeRedemptionParams,
  CreateFixedIncomeTitleParams,
  CreateInvestmentAssetParams,
  CreateInvestmentConversionParams,
  CreateInvestmentEventParams,
  CreateInvestmentFractionSaleParams,
  CreateInvestmentIncomeParams,
  CreateInvestmentIncomeSeriesParams,
  CreateInvestmentOperationParams,
  DeleteInvestmentIncomeParams,
  FixedIncomeRateParams,
  GetInvestmentAllocationParams,
  GetInvestmentAssetReviewsParams,
  GetInvestmentAssetsParams,
  GetInvestmentEventSuggestionsParams,
  GetInvestmentIncomeDefaultsParams,
  GetInvestmentIncomeSeriesProjectionsParams,
  GetInvestmentIncomesParams,
  GetInvestmentIncomeSuggestionsParams,
  GetInvestmentMarketIndexHistoryParams,
  GetInvestmentPriceHistoryParams,
  GetInvestmentReinvestmentSettingsParams,
  GetInvestmentReviewContextParams,
  GetInvestmentReviewsParams,
  GetInvestmentReviewsSummaryParams,
  GetInvestmentsDashboardParams,
  GetInvestmentsHomeSummaryParams,
  InvestmentOperationLink,
  MarkInvestmentReviewedParams,
  MatrixRepository,
  PostponeInvestmentReviewParams,
  PreviewFixedIncomeRedemptionParams,
  ReceiveInvestmentIncomeParams,
  RefreshInvestmentQuotesParams,
  SearchInvestmentTickersParams,
  SetInvestmentAllocationTargetsParams,
  SetInvestmentContributionSettingsParams,
  SetInvestmentReinvestmentSettingsParams,
  SetInvestmentReviewSettingsParams,
  SimulateFixedIncomeParams,
  SimulateInvestmentContributionParams,
  UpdateFixedIncomeRateParams,
  UpdateInvestmentAssetParams,
  UpdateInvestmentConversionParams,
  UpdateInvestmentIncomeParams,
  UpdateInvestmentIncomeSeriesParams,
  UpdateInvestmentOperationParams,
  UpsertFixedIncomeAdjustmentParams,
  UpsertFixedIncomeTermsParams,
  UpsertInvestmentValuationParams,
} from "@domain/repositories/investment";

export interface InvestmentDatasource extends MatrixRepository {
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
}
