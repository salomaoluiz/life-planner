import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { BusinessError, GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import approveInvestmentEventSuggestionUseCase from "./approveInvestmentEventSuggestionUseCase";
import approveInvestmentIncomeSuggestionUseCase from "./approveInvestmentIncomeSuggestionUseCase";
import copyInvestmentMatrixGroupsUseCase from "./copyInvestmentMatrixGroupsUseCase";
import createInvestmentAssetUseCase from "./createInvestmentAssetUseCase";
import createInvestmentConversionUseCase from "./createInvestmentConversionUseCase";
import createInvestmentEventUseCase from "./createInvestmentEventUseCase";
import createInvestmentFixedIncomeContributionUseCase from "./createInvestmentFixedIncomeContributionUseCase";
import createInvestmentFixedIncomeRateUseCase from "./createInvestmentFixedIncomeRateUseCase";
import createInvestmentFixedIncomeRedemptionUseCase from "./createInvestmentFixedIncomeRedemptionUseCase";
import createInvestmentFixedIncomeTitleUseCase from "./createInvestmentFixedIncomeTitleUseCase";
import createInvestmentFractionSaleUseCase from "./createInvestmentFractionSaleUseCase";
import createInvestmentIncomeSeriesUseCase from "./createInvestmentIncomeSeriesUseCase";
import createInvestmentIncomeUseCase from "./createInvestmentIncomeUseCase";
import createInvestmentMatrixGroupUseCase from "./createInvestmentMatrixGroupUseCase";
import createInvestmentOperationUseCase from "./createInvestmentOperationUseCase";
import deleteInvestmentAssetUseCase from "./deleteInvestmentAssetUseCase";
import deleteInvestmentConversionUseCase from "./deleteInvestmentConversionUseCase";
import deleteInvestmentFixedIncomeAdjustmentUseCase from "./deleteInvestmentFixedIncomeAdjustmentUseCase";
import deleteInvestmentFixedIncomeRateUseCase from "./deleteInvestmentFixedIncomeRateUseCase";
import deleteInvestmentIncomeUseCase from "./deleteInvestmentIncomeUseCase";
import deleteInvestmentOperationUseCase from "./deleteInvestmentOperationUseCase";
import deleteInvestmentValuationUseCase from "./deleteInvestmentValuationUseCase";
import getInvestmentAllocationUseCase from "./getInvestmentAllocationUseCase";
import getInvestmentAssetAnalysisFormUseCase from "./getInvestmentAssetAnalysisFormUseCase";
import getInvestmentAssetAnalysisHistoryUseCase from "./getInvestmentAssetAnalysisHistoryUseCase";
import getInvestmentAssetAnalysisUseCase from "./getInvestmentAssetAnalysisUseCase";
import getInvestmentAssetReviewsUseCase from "./getInvestmentAssetReviewsUseCase";
import getInvestmentAssetsUseCase from "./getInvestmentAssetsUseCase";
import getInvestmentAssetUseCase from "./getInvestmentAssetUseCase";
import getInvestmentConversionUseCase from "./getInvestmentConversionUseCase";
import getInvestmentEventSuggestionsUseCase from "./getInvestmentEventSuggestionsUseCase";
import getInvestmentIncomeDefaultsUseCase from "./getInvestmentIncomeDefaultsUseCase";
import getInvestmentIncomeLinkUseCase from "./getInvestmentIncomeLinkUseCase";
import getInvestmentIncomeSeriesByIdUseCase from "./getInvestmentIncomeSeriesByIdUseCase";
import getInvestmentIncomeSeriesProjectionsUseCase from "./getInvestmentIncomeSeriesProjectionsUseCase";
import getInvestmentIncomeSeriesUseCase from "./getInvestmentIncomeSeriesUseCase";
import getInvestmentIncomeSuggestionsUseCase from "./getInvestmentIncomeSuggestionsUseCase";
import getInvestmentIncomesUseCase from "./getInvestmentIncomesUseCase";
import getInvestmentIncomeUseCase from "./getInvestmentIncomeUseCase";
import getInvestmentMarketIndexHistoryUseCase from "./getInvestmentMarketIndexHistoryUseCase";
import getInvestmentMatrixGroupsUseCase from "./getInvestmentMatrixGroupsUseCase";
import getInvestmentMatrixTemplateUseCase from "./getInvestmentMatrixTemplateUseCase";
import getInvestmentOperationLinkUseCase from "./getInvestmentOperationLinkUseCase";
import getInvestmentPriceHistoryUseCase from "./getInvestmentPriceHistoryUseCase";
import getInvestmentReinvestmentSettingsUseCase from "./getInvestmentReinvestmentSettingsUseCase";
import getInvestmentReviewContextUseCase from "./getInvestmentReviewContextUseCase";
import getInvestmentReviewsSummaryUseCase from "./getInvestmentReviewsSummaryUseCase";
import getInvestmentReviewsUseCase from "./getInvestmentReviewsUseCase";
import getInvestmentsDashboardUseCase from "./getInvestmentsDashboardUseCase";
import importInvestmentMatrixTemplateUseCase from "./importInvestmentMatrixTemplateUseCase";
import markInvestmentReviewedUseCase from "./markInvestmentReviewedUseCase";
import postponeInvestmentReviewUseCase from "./postponeInvestmentReviewUseCase";
import previewInvestmentFixedIncomeRedemptionUseCase from "./previewInvestmentFixedIncomeRedemptionUseCase";
import previewInvestmentIncomeSeriesUseCase from "./previewInvestmentIncomeSeriesUseCase";
import receiveInvestmentIncomeUseCase from "./receiveInvestmentIncomeUseCase";
import refreshInvestmentQuotesUseCase from "./refreshInvestmentQuotesUseCase";
import rejectInvestmentEventSuggestionUseCase from "./rejectInvestmentEventSuggestionUseCase";
import rejectInvestmentIncomeSuggestionUseCase from "./rejectInvestmentIncomeSuggestionUseCase";
import reorderInvestmentMatrixGroupsUseCase from "./reorderInvestmentMatrixGroupsUseCase";
import searchInvestmentTickersUseCase from "./searchInvestmentTickersUseCase";
import setInvestmentAllocationTargetsUseCase from "./setInvestmentAllocationTargetsUseCase";
import setInvestmentAssetAnalysisGroupsUseCase from "./setInvestmentAssetAnalysisGroupsUseCase";
import setInvestmentContributionSettingsUseCase from "./setInvestmentContributionSettingsUseCase";
import setInvestmentReinvestmentSettingsUseCase from "./setInvestmentReinvestmentSettingsUseCase";
import setInvestmentReviewSettingsUseCase from "./setInvestmentReviewSettingsUseCase";
import simulateInvestmentContributionUseCase from "./simulateInvestmentContributionUseCase";
import simulateInvestmentFixedIncomeUseCase from "./simulateInvestmentFixedIncomeUseCase";
import undoPostponeInvestmentReviewUseCase from "./undoPostponeInvestmentReviewUseCase";
import updateInvestmentAssetUseCase from "./updateInvestmentAssetUseCase";
import updateInvestmentConversionUseCase from "./updateInvestmentConversionUseCase";
import updateInvestmentFixedIncomeRateUseCase from "./updateInvestmentFixedIncomeRateUseCase";
import updateInvestmentIncomeSeriesUseCase from "./updateInvestmentIncomeSeriesUseCase";
import updateInvestmentIncomeUseCase from "./updateInvestmentIncomeUseCase";
import updateInvestmentMatrixGroupUseCase from "./updateInvestmentMatrixGroupUseCase";
import updateInvestmentOperationUseCase from "./updateInvestmentOperationUseCase";
import upsertInvestmentFixedIncomeAdjustmentUseCase from "./upsertInvestmentFixedIncomeAdjustmentUseCase";
import upsertInvestmentFixedIncomeTermsUseCase from "./upsertInvestmentFixedIncomeTermsUseCase";
import upsertInvestmentValuationUseCase from "./upsertInvestmentValuationUseCase";

type Factory = (repositories: Repositories) => {
  execute: (params: never) => Promise<unknown>;
  uniqueName: string;
};

const cases: [Factory, keyof Repositories["investmentRepository"], string][] = [
  [
    copyInvestmentMatrixGroupsUseCase,
    "copyMatrixGroups",
    "investment.copyInvestmentMatrixGroupsUseCase",
  ],
  [
    createInvestmentMatrixGroupUseCase,
    "createMatrixGroup",
    "investment.createInvestmentMatrixGroupUseCase",
  ],
  [
    updateInvestmentMatrixGroupUseCase,
    "updateMatrixGroup",
    "investment.updateInvestmentMatrixGroupUseCase",
  ],
  [
    reorderInvestmentMatrixGroupsUseCase,
    "reorderMatrixGroups",
    "investment.reorderInvestmentMatrixGroupsUseCase",
  ],
  [
    importInvestmentMatrixTemplateUseCase,
    "importMatrixTemplate",
    "investment.importInvestmentMatrixTemplateUseCase",
  ],
  [
    setInvestmentAssetAnalysisGroupsUseCase,
    "setAssetAnalysisGroups",
    "investment.setInvestmentAssetAnalysisGroupsUseCase",
  ],
  [
    getInvestmentMatrixGroupsUseCase,
    "getMatrixGroups",
    "investment.getInvestmentMatrixGroupsUseCase",
  ],
  [
    getInvestmentMatrixTemplateUseCase,
    "getMatrixTemplate",
    "investment.getInvestmentMatrixTemplateUseCase",
  ],
  [
    getInvestmentAssetAnalysisUseCase,
    "getAssetAnalysis",
    "investment.getInvestmentAssetAnalysisUseCase",
  ],
  [
    getInvestmentAssetAnalysisFormUseCase,
    "getAssetAnalysisForm",
    "investment.getInvestmentAssetAnalysisFormUseCase",
  ],
  [
    getInvestmentAssetAnalysisHistoryUseCase,
    "getAssetAnalysisHistory",
    "investment.getInvestmentAssetAnalysisHistoryUseCase",
  ],
  [
    createInvestmentIncomeSeriesUseCase,
    "createIncomeSeries",
    "investment.createInvestmentIncomeSeriesUseCase",
  ],
  [
    previewInvestmentIncomeSeriesUseCase,
    "previewIncomeSeries",
    "investment.previewInvestmentIncomeSeriesUseCase",
  ],
  [
    getInvestmentIncomeSeriesUseCase,
    "getIncomeSeries",
    "investment.getInvestmentIncomeSeriesUseCase",
  ],
  [
    getInvestmentIncomeSeriesByIdUseCase,
    "getIncomeSeriesById",
    "investment.getInvestmentIncomeSeriesByIdUseCase",
  ],
  [
    getInvestmentIncomeSeriesProjectionsUseCase,
    "getIncomeSeriesProjections",
    "investment.getInvestmentIncomeSeriesProjectionsUseCase",
  ],
  [
    updateInvestmentIncomeSeriesUseCase,
    "updateIncomeSeries",
    "investment.updateInvestmentIncomeSeriesUseCase",
  ],
  [
    createInvestmentConversionUseCase,
    "createConversion",
    "investment.createInvestmentConversionUseCase",
  ],
  [
    deleteInvestmentConversionUseCase,
    "deleteConversion",
    "investment.deleteInvestmentConversionUseCase",
  ],
  [
    getInvestmentConversionUseCase,
    "getConversion",
    "investment.getInvestmentConversionUseCase",
  ],
  [
    updateInvestmentConversionUseCase,
    "updateConversion",
    "investment.updateInvestmentConversionUseCase",
  ],
  [
    createInvestmentAssetUseCase,
    "createAsset",
    "investment.createInvestmentAssetUseCase",
  ],
  [
    createInvestmentOperationUseCase,
    "createOperation",
    "investment.createInvestmentOperationUseCase",
  ],
  [
    deleteInvestmentAssetUseCase,
    "deleteAsset",
    "investment.deleteInvestmentAssetUseCase",
  ],
  [
    deleteInvestmentOperationUseCase,
    "deleteOperation",
    "investment.deleteInvestmentOperationUseCase",
  ],
  [
    deleteInvestmentValuationUseCase,
    "deleteValuation",
    "investment.deleteInvestmentValuationUseCase",
  ],
  [
    getInvestmentAssetUseCase,
    "getAsset",
    "investment.getInvestmentAssetUseCase",
  ],
  [
    getInvestmentAssetsUseCase,
    "getAssets",
    "investment.getInvestmentAssetsUseCase",
  ],
  [
    getInvestmentOperationLinkUseCase,
    "getOperationLink",
    "investment.getInvestmentOperationLinkUseCase",
  ],
  [
    getInvestmentPriceHistoryUseCase,
    "getPriceHistory",
    "investment.getInvestmentPriceHistoryUseCase",
  ],
  [
    getInvestmentAllocationUseCase,
    "getAllocation",
    "investment.getInvestmentAllocationUseCase",
  ],
  [
    getInvestmentReviewsUseCase,
    "getReviews",
    "investment.getInvestmentReviewsUseCase",
  ],
  [
    getInvestmentReviewsSummaryUseCase,
    "getReviewsSummary",
    "investment.getInvestmentReviewsSummaryUseCase",
  ],
  [
    getInvestmentReinvestmentSettingsUseCase,
    "getReinvestmentSettings",
    "investment.getInvestmentReinvestmentSettingsUseCase",
  ],
  [
    setInvestmentReinvestmentSettingsUseCase,
    "setReinvestmentSettings",
    "investment.setInvestmentReinvestmentSettingsUseCase",
  ],
  [
    setInvestmentReviewSettingsUseCase,
    "setReviewSettings",
    "investment.setInvestmentReviewSettingsUseCase",
  ],
  [
    markInvestmentReviewedUseCase,
    "markReviewed",
    "investment.markInvestmentReviewedUseCase",
  ],
  [
    postponeInvestmentReviewUseCase,
    "postponeReview",
    "investment.postponeInvestmentReviewUseCase",
  ],
  [
    getInvestmentAssetReviewsUseCase,
    "getAssetReviews",
    "investment.getInvestmentAssetReviewsUseCase",
  ],
  [
    getInvestmentReviewContextUseCase,
    "getReviewContext",
    "investment.getInvestmentReviewContextUseCase",
  ],
  [
    undoPostponeInvestmentReviewUseCase,
    "undoPostponeReview",
    "investment.undoPostponeInvestmentReviewUseCase",
  ],
  [
    setInvestmentAllocationTargetsUseCase,
    "setAllocationTargets",
    "investment.setInvestmentAllocationTargetsUseCase",
  ],
  [
    setInvestmentContributionSettingsUseCase,
    "setContributionSettings",
    "investment.setInvestmentContributionSettingsUseCase",
  ],
  [
    simulateInvestmentContributionUseCase,
    "simulateContribution",
    "investment.simulateInvestmentContributionUseCase",
  ],
  [
    getInvestmentsDashboardUseCase,
    "getDashboard",
    "investment.getInvestmentsDashboardUseCase",
  ],
  [
    getInvestmentMarketIndexHistoryUseCase,
    "getMarketIndexHistory",
    "investment.getInvestmentMarketIndexHistoryUseCase",
  ],
  [
    refreshInvestmentQuotesUseCase,
    "refreshQuotes",
    "investment.refreshInvestmentQuotesUseCase",
  ],
  [
    searchInvestmentTickersUseCase,
    "searchTickers",
    "investment.searchInvestmentTickersUseCase",
  ],
  [
    updateInvestmentAssetUseCase,
    "updateAsset",
    "investment.updateInvestmentAssetUseCase",
  ],
  [
    updateInvestmentOperationUseCase,
    "updateOperation",
    "investment.updateInvestmentOperationUseCase",
  ],
  [
    upsertInvestmentValuationUseCase,
    "upsertValuation",
    "investment.upsertInvestmentValuationUseCase",
  ],
  [
    createInvestmentFixedIncomeContributionUseCase,
    "createFixedIncomeContribution",
    "investment.createInvestmentFixedIncomeContributionUseCase",
  ],
  [
    createInvestmentFixedIncomeRedemptionUseCase,
    "createFixedIncomeRedemption",
    "investment.createInvestmentFixedIncomeRedemptionUseCase",
  ],
  [
    createInvestmentFixedIncomeTitleUseCase,
    "createFixedIncomeTitle",
    "investment.createInvestmentFixedIncomeTitleUseCase",
  ],
  [
    deleteInvestmentFixedIncomeAdjustmentUseCase,
    "deleteFixedIncomeAdjustment",
    "investment.deleteInvestmentFixedIncomeAdjustmentUseCase",
  ],
  [
    deleteInvestmentFixedIncomeRateUseCase,
    "deleteFixedIncomeRate",
    "investment.deleteInvestmentFixedIncomeRateUseCase",
  ],
  [
    previewInvestmentFixedIncomeRedemptionUseCase,
    "previewFixedIncomeRedemption",
    "investment.previewInvestmentFixedIncomeRedemptionUseCase",
  ],
  [
    simulateInvestmentFixedIncomeUseCase,
    "simulateFixedIncome",
    "investment.simulateInvestmentFixedIncomeUseCase",
  ],
  [
    updateInvestmentFixedIncomeRateUseCase,
    "updateFixedIncomeRate",
    "investment.updateInvestmentFixedIncomeRateUseCase",
  ],
  [
    upsertInvestmentFixedIncomeAdjustmentUseCase,
    "upsertFixedIncomeAdjustment",
    "investment.upsertInvestmentFixedIncomeAdjustmentUseCase",
  ],
  [
    upsertInvestmentFixedIncomeTermsUseCase,
    "upsertFixedIncomeTerms",
    "investment.upsertInvestmentFixedIncomeTermsUseCase",
  ],
  [
    approveInvestmentEventSuggestionUseCase,
    "approveEventSuggestion",
    "investment.approveInvestmentEventSuggestionUseCase",
  ],
  [
    createInvestmentEventUseCase,
    "createEvent",
    "investment.createInvestmentEventUseCase",
  ],
  [
    createInvestmentFractionSaleUseCase,
    "createFractionSale",
    "investment.createInvestmentFractionSaleUseCase",
  ],
  [
    getInvestmentEventSuggestionsUseCase,
    "getEventSuggestions",
    "investment.getInvestmentEventSuggestionsUseCase",
  ],
  [
    rejectInvestmentEventSuggestionUseCase,
    "rejectEventSuggestion",
    "investment.rejectInvestmentEventSuggestionUseCase",
  ],
  [
    approveInvestmentIncomeSuggestionUseCase,
    "approveIncomeSuggestion",
    "investment.approveInvestmentIncomeSuggestionUseCase",
  ],
  [
    createInvestmentIncomeUseCase,
    "createIncome",
    "investment.createInvestmentIncomeUseCase",
  ],
  [
    deleteInvestmentIncomeUseCase,
    "deleteIncome",
    "investment.deleteInvestmentIncomeUseCase",
  ],
  [
    getInvestmentIncomeDefaultsUseCase,
    "getIncomeDefaults",
    "investment.getInvestmentIncomeDefaultsUseCase",
  ],
  [
    getInvestmentIncomeLinkUseCase,
    "getIncomeLink",
    "investment.getInvestmentIncomeLinkUseCase",
  ],
  [
    getInvestmentIncomesUseCase,
    "getIncomes",
    "investment.getInvestmentIncomesUseCase",
  ],
  [
    getInvestmentIncomeSuggestionsUseCase,
    "getIncomeSuggestions",
    "investment.getInvestmentIncomeSuggestionsUseCase",
  ],
  [
    getInvestmentIncomeUseCase,
    "getIncome",
    "investment.getInvestmentIncomeUseCase",
  ],
  [
    receiveInvestmentIncomeUseCase,
    "receiveIncome",
    "investment.receiveInvestmentIncomeUseCase",
  ],
  [
    rejectInvestmentIncomeSuggestionUseCase,
    "rejectIncomeSuggestion",
    "investment.rejectInvestmentIncomeSuggestionUseCase",
  ],
  [
    updateInvestmentIncomeUseCase,
    "updateIncome",
    "investment.updateInvestmentIncomeUseCase",
  ],
] as never;

beforeEach(() => {
  jest.clearAllMocks();
});

describe.each(cases)("%p", (factory, method, context) => {
  const repository = repositoriesMocks.investmentRepository;
  const spy = repository[method] as jest.Mock;

  it("SHOULD call the repository with the params AND return its result", async () => {
    spy.mockResolvedValue("result");

    expect(await factory(repositoriesMocks).execute("params" as never)).toBe(
      "result",
    );
    expect(spy).toHaveBeenCalledWith("params");
  });

  it("SHOULD add the use case to the context of a default error AND rethrow", async () => {
    const error = new BusinessError();
    const addContext = jest.spyOn(error, "addContext");
    spy.mockRejectedValue(error);

    await expect(
      factory(repositoriesMocks).execute("params" as never),
    ).rejects.toBe(error);
    expect(addContext).toHaveBeenCalledWith({ useCase: context });
  });

  it("SHOULD rethrow an unknown error untouched", async () => {
    const error = new Error("boom");
    spy.mockRejectedValue(error);

    await expect(
      factory(repositoriesMocks).execute("params" as never),
    ).rejects.toBe(error);
  });

  it("SHOULD have a unique name under investment", () => {
    expect(factory(repositoriesMocks).uniqueName).toMatch(
      /^investment\.[a-z_]+_use_case$/,
    );
  });
});

it("SHOULD give every use case its own unique name", () => {
  const unique = new Set(
    cases.map(([factory]) => factory(repositoriesMocks).uniqueName),
  );

  expect(unique.size).toBe(cases.length);
  expect(GenericError).toBeDefined();
});

describe("createInvestmentFixedIncomeRateUseCase", () => {
  it("SHOULD pass the asset id AND the rate to the repository", async () => {
    const repository = repositoriesMocks.investmentRepository;

    (repository.createFixedIncomeRate as jest.Mock).mockResolvedValue("detail");

    expect(
      await createInvestmentFixedIncomeRateUseCase(repositoriesMocks).execute({
        assetId: "asset-1",
        rate: { mode: "PREFIXED" as never },
      }),
    ).toBe("detail");
    expect(repository.createFixedIncomeRate).toHaveBeenCalledWith("asset-1", {
      mode: "PREFIXED",
    });
  });

  it("SHOULD add the context AND rethrow a default error", async () => {
    const error = new BusinessError();
    const addContext = jest.spyOn(error, "addContext");

    (
      repositoriesMocks.investmentRepository.createFixedIncomeRate as jest.Mock
    ).mockRejectedValue(error);

    await expect(
      createInvestmentFixedIncomeRateUseCase(repositoriesMocks).execute({
        assetId: "asset-1",
        rate: { mode: "PREFIXED" as never },
      }),
    ).rejects.toBe(error);
    expect(addContext).toHaveBeenCalledWith({
      useCase: "investment.createInvestmentFixedIncomeRateUseCase",
    });
  });

  it("SHOULD rethrow an unknown error untouched", async () => {
    const error = new Error("boom");

    (
      repositoriesMocks.investmentRepository.createFixedIncomeRate as jest.Mock
    ).mockRejectedValue(error);

    await expect(
      createInvestmentFixedIncomeRateUseCase(repositoriesMocks).execute({
        assetId: "asset-1",
        rate: { mode: "PREFIXED" as never },
      }),
    ).rejects.toBe(error);
  });
});
