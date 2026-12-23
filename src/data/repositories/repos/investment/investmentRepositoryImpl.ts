import { Datasources } from "@data/datasource";
import { InvestmentRepository } from "@domain/repositories/investment";
import cache, { CacheStringKeys } from "@infrastructure/cache";

// An operation (or deleting an asset with its linked rows) moves account balances and finance rows on the API:
// the repository caches of those lists must not serve the old ones.
function invalidateFinanceCaches() {
  cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_ACCOUNT_DATA);
  cache.invalidate(CacheStringKeys.CACHE_FINANCIAL_TRANSACTION_DATA);
}

// Reads go straight to the API (React Query caches them); there is no repository cache for investments.
function investmentRepositoryImpl(
  datasources: Datasources,
): InvestmentRepository {
  const { investmentDatasource } = datasources;

  return {
    approveEventSuggestion: async (params) =>
      investmentDatasource.approveEventSuggestion(params),
    approveIncomeSuggestion: async (params) =>
      withFinanceCaches(investmentDatasource.approveIncomeSuggestion(params)),
    copyMatrixGroups: async (params) =>
      investmentDatasource.copyMatrixGroups(params),
    createAsset: async (params) => investmentDatasource.createAsset(params),
    createConversion: async (params) =>
      withFinanceCaches(investmentDatasource.createConversion(params)),
    createEvent: async (params) => investmentDatasource.createEvent(params),
    createFixedIncomeContribution: async (params) =>
      withFinanceCaches(
        investmentDatasource.createFixedIncomeContribution(params),
      ),
    createFixedIncomeRate: async (assetId, rate) =>
      investmentDatasource.createFixedIncomeRate(assetId, rate),
    createFixedIncomeRedemption: async (params) =>
      withFinanceCaches(
        investmentDatasource.createFixedIncomeRedemption(params),
      ),
    createFixedIncomeTitle: async (params) =>
      withFinanceCaches(investmentDatasource.createFixedIncomeTitle(params)),
    createFractionSale: async (params) =>
      withFinanceCaches(investmentDatasource.createFractionSale(params)),
    createIncome: async (params) =>
      withFinanceCaches(investmentDatasource.createIncome(params)),
    createIncomeSeries: async (params) =>
      withFinanceCaches(investmentDatasource.createIncomeSeries(params)),
    createMatrixGroup: async (params) =>
      investmentDatasource.createMatrixGroup(params),
    createOperation: async (params) =>
      withFinanceCaches(investmentDatasource.createOperation(params)),
    deleteAsset: async (id) =>
      withFinanceCaches(investmentDatasource.deleteAsset(id)),
    deleteConversion: async (id) =>
      withFinanceCaches(investmentDatasource.deleteConversion(id)),
    deleteFixedIncomeAdjustment: async (id) =>
      investmentDatasource.deleteFixedIncomeAdjustment(id),
    deleteFixedIncomeRate: async (id) =>
      investmentDatasource.deleteFixedIncomeRate(id),
    deleteIncome: async (params) =>
      withFinanceCaches(investmentDatasource.deleteIncome(params)),
    deleteOperation: async (id) =>
      withFinanceCaches(investmentDatasource.deleteOperation(id)),
    deleteValuation: async (id) => investmentDatasource.deleteValuation(id),
    getAllocation: async (params) => investmentDatasource.getAllocation(params),
    getAsset: async (id) => investmentDatasource.getAsset(id),
    getAssetAnalysis: async (assetId) =>
      investmentDatasource.getAssetAnalysis(assetId),
    getAssetAnalysisForm: async (assetId) =>
      investmentDatasource.getAssetAnalysisForm(assetId),
    getAssetAnalysisHistory: async (params) =>
      investmentDatasource.getAssetAnalysisHistory(params),
    getAssetReviews: async (params) =>
      investmentDatasource.getAssetReviews(params),
    getAssets: async (params) => investmentDatasource.getAssets(params),
    getConversion: async (id) => investmentDatasource.getConversion(id),
    getDashboard: async (params) => investmentDatasource.getDashboard(params),
    getDataSources: async () => investmentDatasource.getDataSources(),
    getEventSuggestions: async (params) =>
      investmentDatasource.getEventSuggestions(params),
    getHomeSummary: async (params) =>
      investmentDatasource.getHomeSummary(params),
    getIncome: async (id) => investmentDatasource.getIncome(id),
    getIncomeDefaults: async (params) =>
      investmentDatasource.getIncomeDefaults(params),
    getIncomeLink: async (transactionId) =>
      investmentDatasource.getIncomeLink(transactionId),
    getIncomes: async (params) => investmentDatasource.getIncomes(params),
    getIncomeSeries: async (assetId) =>
      investmentDatasource.getIncomeSeries(assetId),
    getIncomeSeriesById: async (id) =>
      investmentDatasource.getIncomeSeriesById(id),
    getIncomeSeriesProjections: async (params) =>
      investmentDatasource.getIncomeSeriesProjections(params),
    getIncomeSuggestions: async (params) =>
      investmentDatasource.getIncomeSuggestions(params),
    getMarketIndexes: async () => investmentDatasource.getMarketIndexes(),
    getMarketIndexHistory: async (params) =>
      investmentDatasource.getMarketIndexHistory(params),
    getMatrixGroups: async (params) =>
      investmentDatasource.getMatrixGroups(params),
    getMatrixTemplate: async (locale) =>
      investmentDatasource.getMatrixTemplate(locale),
    getOperationLink: async (transactionId) =>
      investmentDatasource.getOperationLink(transactionId),
    getPriceHistory: async (params) =>
      investmentDatasource.getPriceHistory(params),
    getReinvestmentSettings: async (params) =>
      investmentDatasource.getReinvestmentSettings(params),
    getReviewContext: async (params) =>
      investmentDatasource.getReviewContext(params),
    getReviews: async (params) => investmentDatasource.getReviews(params),
    getReviewsSummary: async (params) =>
      investmentDatasource.getReviewsSummary(params),
    importMatrixTemplate: async (params) =>
      investmentDatasource.importMatrixTemplate(params),
    markReviewed: async (params) => investmentDatasource.markReviewed(params),
    postponeReview: async (params) =>
      investmentDatasource.postponeReview(params),
    previewFixedIncomeRedemption: async (params) =>
      investmentDatasource.previewFixedIncomeRedemption(params),
    previewIncomeSeries: async (params) =>
      investmentDatasource.previewIncomeSeries(params),
    receiveIncome: async (params) =>
      withFinanceCaches(investmentDatasource.receiveIncome(params)),
    refreshMarketIndexes: async () =>
      investmentDatasource.refreshMarketIndexes(),
    refreshQuotes: async (params) => investmentDatasource.refreshQuotes(params),
    rejectEventSuggestion: async (id) =>
      investmentDatasource.rejectEventSuggestion(id),
    rejectIncomeSuggestion: async (id) =>
      investmentDatasource.rejectIncomeSuggestion(id),
    reorderMatrixGroups: async (params) =>
      investmentDatasource.reorderMatrixGroups(params),
    searchTickers: async (params) => investmentDatasource.searchTickers(params),
    setAllocationTargets: async (params) =>
      investmentDatasource.setAllocationTargets(params),
    setAssetAnalysisGroups: async (params) =>
      investmentDatasource.setAssetAnalysisGroups(params),
    setContributionSettings: async (params) =>
      investmentDatasource.setContributionSettings(params),
    setReinvestmentSettings: async (params) =>
      investmentDatasource.setReinvestmentSettings(params),
    setReviewSettings: async (params) =>
      investmentDatasource.setReviewSettings(params),
    simulateContribution: async (params) =>
      investmentDatasource.simulateContribution(params),
    simulateFixedIncome: async (params) =>
      investmentDatasource.simulateFixedIncome(params),
    testDataSource: async (provider) =>
      investmentDatasource.testDataSource(provider),
    undoPostponeReview: async (assetId) =>
      investmentDatasource.undoPostponeReview(assetId),
    updateAsset: async (params) => investmentDatasource.updateAsset(params),
    updateConversion: async (params) =>
      withFinanceCaches(investmentDatasource.updateConversion(params)),
    updateFixedIncomeRate: async (params) =>
      investmentDatasource.updateFixedIncomeRate(params),
    updateIncome: async (params) =>
      withFinanceCaches(investmentDatasource.updateIncome(params)),
    updateIncomeSeries: async (params) =>
      withFinanceCaches(investmentDatasource.updateIncomeSeries(params)),
    updateMatrixGroup: async (params) =>
      investmentDatasource.updateMatrixGroup(params),
    updateOperation: async (params) =>
      withFinanceCaches(investmentDatasource.updateOperation(params)),
    upsertFixedIncomeAdjustment: async (params) =>
      investmentDatasource.upsertFixedIncomeAdjustment(params),
    upsertFixedIncomeTerms: async (params) =>
      investmentDatasource.upsertFixedIncomeTerms(params),
    upsertValuation: async (params) =>
      investmentDatasource.upsertValuation(params),
  };
}

async function withFinanceCaches<T>(write: Promise<T>): Promise<T> {
  const result = await write;

  invalidateFinanceCaches();

  return result;
}

export default investmentRepositoryImpl;
