import { toCurrencyCode } from "@domain/entities/financial/Currency";
import { RecurrenceUnit } from "@domain/entities/financial/RecurrenceEntity";
import {
  InvestmentAssetClass,
  InvestmentAssetStatus,
  InvestmentFeeKind,
  InvestmentFixedIncomeLiquidity,
  InvestmentFixedIncomeProduct,
  InvestmentFixedIncomeRateMode,
  InvestmentFixedIncomeRedemptionKind,
  InvestmentIncomeSeriesEndReason,
  InvestmentIncomeStatus,
  InvestmentIncomeType,
  InvestmentOperationType,
  InvestmentPriceKind,
  InvestmentPriceSource,
  InvestmentQuoteMarket,
  InvestmentValuationSource,
} from "@domain/entities/investment/enums";
import {
  InvestmentAllocation,
  InvestmentAsset,
  InvestmentAssetDetail,
  InvestmentBrlResult,
  InvestmentContribution,
  InvestmentConversion,
  InvestmentConversionLink,
  InvestmentConversionResult,
  InvestmentDashboardBucket,
  InvestmentDashboardValueKind,
  InvestmentDataKind,
  InvestmentDataKindId,
  InvestmentDataProvider,
  InvestmentDataProviderId,
  InvestmentDataProviderStatus,
  InvestmentDataSources,
  InvestmentDataSourceTest,
  InvestmentEventSuggestion,
  InvestmentFixedIncome,
  InvestmentFixedIncomeAdjustmentResult,
  InvestmentFixedIncomeRedemptionPreview,
  InvestmentFixedIncomeReview,
  InvestmentFixedIncomeSimulation,
  InvestmentFixedIncomeTotals,
  InvestmentFixedIncomeWriteResult,
  InvestmentFx,
  InvestmentIncome,
  InvestmentIncomeDefaults,
  InvestmentIncomePage,
  InvestmentIncomeSeries,
  InvestmentIncomeSeriesCreated,
  InvestmentIncomeSeriesPreview,
  InvestmentIncomeSuggestion,
  InvestmentIncomeSummary,
  InvestmentMarketIndex,
  InvestmentMarketIndexCdi,
  InvestmentMarketIndexes,
  InvestmentMarketIndexHistory,
  InvestmentMarketIndexIpca,
  InvestmentMarketIndexSelic,
  InvestmentOperation,
  InvestmentOperationConversion,
  InvestmentOperationEvent,
  InvestmentOperationResult,
  InvestmentPosition,
  InvestmentPriceHistory,
  InvestmentProjectedIncome,
  InvestmentQuote,
  InvestmentQuotesRefresh,
  InvestmentsDashboard,
  InvestmentSectorSource,
  InvestmentsHomeSummary,
  InvestmentTickerSuggestion,
  InvestmentValuation,
  InvestmentValuationResult,
} from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// The API shape is the model: quantities and unit prices stay decimal strings, money stays integer cents.
class InvestmentModel {
  static toAllocation(data: Json): InvestmentAllocation {
    const quotes = data.quotes as Json;
    const settings = data.settings as Json;

    return {
      assets: (data.assets as Json[]).map((item) => ({
        assetClass: item.assetClass as InvestmentAssetClass,
        assetId: item.assetId as string,
        currency: item.currency as string,
        currentInClassBp: Number(item.currentInClassBp),
        effectiveScore: Number(item.effectiveScore),
        idealInClassBp: Number(item.idealInClassBp),
        name: item.name as string,
        score: (item.score as null | number) ?? null,
        ticker: (item.ticker as null | string) ?? null,
        valueCents: Number(item.valueCents),
      })),
      classes: (data.classes as Json[]).map((item) => ({
        assetClass: item.assetClass as InvestmentAssetClass,
        currentBp: item.currentBp === null ? null : Number(item.currentBp),
        gapCents: item.gapCents === null ? null : Number(item.gapCents),
        maxAssetInClassBp: toNullableNumber(item.maxAssetInClassBp),
        status:
          item.status as InvestmentAllocation["classes"][number]["status"],
        targetBp: item.targetBp === null ? null : Number(item.targetBp),
        valueCents: Number(item.valueCents),
      })),
      outsideCents: Number(data.outsideCents),
      ownerId: data.ownerId as string,
      quotes: {
        asOf: (quotes.asOf as null | string) ?? null,
        stale: quotes.stale === true,
      },
      referenceTotalCents: Number(data.referenceTotalCents),
      settings: {
        maxAssetPortfolioBp: toNullableNumber(settings.maxAssetPortfolioBp),
        maxAssets: Number(settings.maxAssets),
        minBlockCents: Number(settings.minBlockCents),
      },
    };
  }

  static toAsset(data: Json): InvestmentAsset {
    return {
      archivedAt: (data.archivedAt as null | string) ?? null,
      assetClass: data.assetClass as InvestmentAssetClass,
      averageFxRate: (data.averageFxRate as null | string) ?? null,
      brl: InvestmentModel.toBrlResult(data),
      convertedFrom: ((data.convertedFrom as Json[]) ?? []).map((link) =>
        InvestmentModel.toConversionLink(link),
      ),
      convertedTo: data.convertedTo
        ? InvestmentModel.toConversionLink(data.convertedTo as Json)
        : null,
      currency: toCurrencyCode(data.currency),
      fixedIncome: data.fixedIncome
        ? InvestmentModel.toFixedIncome(data.fixedIncome as Json)
        : null,
      fx: data.fx ? InvestmentModel.toFx(data.fx as Json) : null,
      id: data.id as string,
      name: data.name as string,
      operationCount: Number(data.operationCount ?? 0),
      operationsWithoutFxRate: Number(data.operationsWithoutFxRate ?? 0),
      owner: data.owner as OwnerType,
      ownerId: data.ownerId as string,
      pendingEventSuggestions: Number(data.pendingEventSuggestions ?? 0),
      pendingFractionCount: Number(data.pendingFractionCount ?? 0),
      position: InvestmentModel.toPosition(data.position as Json),
      priceSource: (data.currentPriceSource as InvestmentPriceSource) ?? null,
      quote: data.quote ? InvestmentModel.toQuote(data.quote as Json) : null,
      score: (data.score as null | number | undefined) ?? null,
      sector: (data.sector as null | string | undefined) ?? null,
      sectorSource:
        (data.sectorSource as InvestmentSectorSource | null | undefined) ??
        null,
      status: data.status as InvestmentAssetStatus,
      ticker: (data.ticker as null | string) ?? null,
    };
  }

  static toAssetDetail(data: Json): InvestmentAssetDetail {
    return {
      ...InvestmentModel.toAsset(data),
      operations: ((data.operations as Json[]) ?? []).map((operation) =>
        InvestmentModel.toOperation(operation),
      ),
      valuations: ((data.valuations as Json[]) ?? []).map((valuation) =>
        InvestmentModel.toValuation(valuation),
      ),
    };
  }

  // The flat BRL fields of a USD asset (spec 104); null when the API sent no BRL result.
  static toBrlResult(data: Json): InvestmentBrlResult | null {
    if (typeof data.resultBrl !== "number") {
      return null;
    }

    return {
      cost: Number(data.costBrl ?? 0),
      marketValue: Number(data.marketValueBrl ?? 0),
      result: data.resultBrl,
      resultFromAsset: Number(data.resultBrlFromAsset ?? 0),
      resultFromFx: Number(data.resultBrlFromFx ?? 0),
      resultPercent: (data.resultBrlPercent as null | number) ?? null,
    };
  }

  static toContribution(data: Json): InvestmentContribution {
    const quotes = data.quotes as Json;

    return {
      after: (data.after as Json[]).map((item) => ({
        afterBp: Number(item.afterBp),
        assetClass: item.assetClass as InvestmentAssetClass,
        currentBp: Number(item.currentBp),
        targetBp: Number(item.targetBp),
      })),
      amountCents: Number(data.amountCents),
      blocks: (data.blocks as Json[]).map((block) => ({
        amountCents: Number(block.amountCents),
        amountUsd: block.amountUsd as string | undefined,
        assetClass: block.assetClass as InvestmentAssetClass,
        assetId: block.assetId as string | undefined,
        fxRate: block.fxRate as string | undefined,
        kind: block.kind as "ASSET" | "CLASS",
        name: block.name as string | undefined,
        reason:
          block.reason as InvestmentContribution["blocks"][number]["reason"],
        score: block.score as number | undefined,
        ticker: block.ticker as null | string | undefined,
        unitPrice:
          block.unitPrice as InvestmentContribution["blocks"][number]["unitPrice"],
      })),
      notices: data.notices as InvestmentContribution["notices"],
      quotes: {
        asOf: (quotes.asOf as null | string) ?? null,
        stale: quotes.stale === true,
      },
    };
  }

  // Spec 112: a conversion item as the API sends it (nulls left out).
  static toConversion(data: Json): InvestmentConversion {
    const from = data.from as Json;
    const to = data.to as Json;

    return {
      cashAmount: (data.cashAmount as number | undefined) ?? undefined,
      cashReferenceUnitValue:
        (data.cashReferenceUnitValue as string | undefined) ?? undefined,
      date: data.date as string,
      from: {
        assetId: from.assetId as string,
        cost: Number(from.cost),
        operationId: from.operationId as string,
        quantity: from.quantity as string,
        ticker: (from.ticker as string | undefined) ?? undefined,
      },
      id: data.id as string,
      locked: data.locked === true,
      ratioFrom: data.ratioFrom as string,
      ratioTo: data.ratioTo as string,
      to: {
        assetId: to.assetId as string,
        cost: Number(to.cost),
        fractionCost: Number(to.fractionCost ?? 0),
        fractionQuantity: (to.fractionQuantity as string) ?? "0",
        operationId: to.operationId as string,
        quantity: to.quantity as string,
        ticker: (to.ticker as string | undefined) ?? undefined,
      },
    };
  }

  static toConversionLink(data: Json): InvestmentConversionLink {
    return {
      assetId: data.assetId as string,
      conversionId: data.conversionId as string,
      date: data.date as string,
      ticker: (data.ticker as string | undefined) ?? undefined,
    };
  }

  static toConversionResult(data: Json): InvestmentConversionResult {
    return {
      conversion: InvestmentModel.toConversion(data.item as Json),
      fromPosition: InvestmentModel.toPosition(data.fromPosition as Json),
      toPosition: InvestmentModel.toPosition(data.toPosition as Json),
    };
  }

  static toDashboard(data: Json): InvestmentsDashboard {
    const period = data.period as Json;
    const summary = data.summary as Json;

    return {
      allocation: (data.allocation as Json[]).map((slice) => {
        const usd = slice.usd as Json | undefined;

        return {
          assetClass: slice.assetClass as InvestmentAssetClass,
          share: Number(slice.share),
          usd: usd
            ? {
                fxRate: usd.fxRate as string,
                resultFromAsset: Number(usd.resultFromAsset),
                resultFromFx: Number(usd.resultFromFx),
                value: usd.value as string,
              }
            : undefined,
          value: Number(slice.value),
        };
      }),
      incomes: (data.incomes as Json[]).map((bucket) => {
        const byType = bucket.byType as Record<string, number>;

        return {
          byType: Object.fromEntries(
            Object.values(InvestmentIncomeType).map((type) => [
              type,
              Number(byType[type] ?? 0),
            ]),
          ) as Record<InvestmentIncomeType, number>,
          date: bucket.date as string,
          planned: Number(bucket.planned),
          received: Number(bucket.received),
        };
      }),
      period: {
        bucket: period.bucket as InvestmentDashboardBucket,
        from: period.from as string,
        to: period.to as string,
      },
      ranking: (data.ranking as Json[]).map((row) => ({
        assetClass: row.assetClass as InvestmentAssetClass,
        assetId: row.assetId as string,
        currency: toCurrencyCode(row.currency),
        name: row.name as string,
        openResult: Number(row.openResult),
        openResultPercent: toNullableNumber(row.openResultPercent),
        share: Number(row.share),
        ticker: (row.ticker as null | string) ?? null,
        usdValue: (row.usdValue as string | undefined) ?? undefined,
        value: Number(row.value),
        valueKind: row.valueKind as InvestmentDashboardValueKind,
      })),
      series: (data.series as Json[]).map((point) => ({
        date: point.date as string,
        invested: toNullableNumber(point.invested),
        marketValue: toNullableNumber(point.marketValue),
      })),
      summary: {
        assetsWithoutValue: Number(summary.assetsWithoutValue),
        currentValue: Number(summary.currentValue),
        historyStartsAt: (summary.historyStartsAt as null | string) ?? null,
        incomePlanned: Number(summary.incomePlanned),
        incomeReceived: Number(summary.incomeReceived),
        invested: Number(summary.invested),
        openResult: Number(summary.openResult),
        openResultPercent: toNullableNumber(summary.openResultPercent),
        operationsWithoutFxRate: Number(summary.operationsWithoutFxRate),
        realizedResult: Number(summary.realizedResult),
        salesCount: Number(summary.salesCount),
        staleQuotes: Number(summary.staleQuotes),
      },
    };
  }

  // Spec 132 section 7.
  static toDataSources(data: Json): InvestmentDataSources {
    return {
      kinds: ((data.kinds as Json[]) ?? []).map(
        (row): InvestmentDataKind => ({
          chain: ((row.chain as string[]) ?? []) as InvestmentDataProviderId[],
          kind: row.kind as InvestmentDataKindId,
          lastAnsweredAt: (row.lastAnsweredAt as null | string) ?? null,
          lastProvider:
            (row.lastProvider as InvestmentDataProviderId | null) ?? null,
          market: row.market as string,
        }),
      ),
      month: (data.month as string) ?? "",
      providers: ((data.providers as Json[]) ?? []).map(
        (row): InvestmentDataProvider => ({
          calls: Number(row.calls ?? 0),
          jobSharePercent:
            row.jobSharePercent === null || row.jobSharePercent === undefined
              ? null
              : Number(row.jobSharePercent),
          lastError: (row.lastError as null | string) ?? null,
          lastErrorAt: (row.lastErrorAt as null | string) ?? null,
          lastSuccessAt: (row.lastSuccessAt as null | string) ?? null,
          limit:
            row.limit === null || row.limit === undefined
              ? null
              : Number(row.limit),
          official: row.official === true,
          provider: row.provider as InvestmentDataProviderId,
          serves: ((row.serves as string[]) ?? []) as InvestmentDataKindId[],
          status: row.status as InvestmentDataProviderStatus,
        }),
      ),
      resetsOn: (data.resetsOn as string) ?? "",
    };
  }

  static toDataSourceTest(data: Json): InvestmentDataSourceTest {
    return {
      error: (data.error as null | string) ?? null,
      latencyMs: Number(data.latencyMs ?? 0),
      ok: data.ok === true,
    };
  }

  // Spec 105 FR 26: the list sends the summary, the detail also the history, lots and projection.
  // Spec 108: nulls are left out of the payload; the optional fields stay undefined.
  static toEventSuggestion(data: Json): InvestmentEventSuggestion {
    return {
      assetId: data.assetId as string,
      averagePriceAfter:
        (data.averagePriceAfter as string | undefined) ?? undefined,
      averagePriceBefore:
        (data.averagePriceBefore as string | undefined) ?? undefined,
      bonusPercent: (data.bonusPercent as string | undefined) ?? undefined,
      bonusUnitCost: (data.bonusUnitCost as string | undefined) ?? undefined,
      currency: toCurrencyCode(data.currency),
      date: data.date as string,
      fractionQuantity: (data.fractionQuantity as string) ?? "0",
      id: data.id as string,
      quantityAfter: data.quantityAfter as string,
      quantityBefore: data.quantityBefore as string,
      ratioFrom: (data.ratioFrom as string | undefined) ?? undefined,
      ratioTo: (data.ratioTo as string | undefined) ?? undefined,
      ticker: data.ticker as string,
      type: data.type as InvestmentOperationType,
    };
  }

  static toFixedIncome(data: Json): InvestmentFixedIncome {
    return {
      adjustments: ((data.adjustments as Json[]) ?? []).map((row) => ({
        date: row.date as string,
        grossAmount: Number(row.grossAmount),
        id: row.id as string,
      })),
      atMaturity: InvestmentModel.toFixedIncomeTotals(data.atMaturity as Json),
      currentEffectiveRate:
        (data.currentEffectiveRate as null | string) ?? null,
      indexMissing: data.indexMissing === true,
      liquidity: data.liquidity as InvestmentFixedIncomeLiquidity,
      liquidityDate: (data.liquidityDate as null | string) ?? null,
      lots: ((data.lots as Json[]) ?? []).map((lot) => ({
        date: lot.date as string,
        days: Number(lot.days),
        gross: Number(lot.gross),
        iof: Number(lot.iof),
        iofRate: lot.iofRate as string,
        ir: Number(lot.ir),
        irRate: lot.irRate as string,
        net: Number(lot.net),
        operationId: lot.operationId as string,
        principal: Number(lot.principal),
        remainingPrincipal: Number(lot.remainingPrincipal),
      })),
      maturityDate: data.maturityDate as string,
      maturityPending: data.maturityPending === true,
      needsReview:
        (data.needsReview as InvestmentFixedIncomeReview | null) ?? null,
      product: data.product as InvestmentFixedIncomeProduct,
      rates: ((data.rates as Json[]) ?? []).map((rate) => ({
        annualRate: (rate.annualRate as null | string) ?? null,
        cdiPercent: (rate.cdiPercent as null | string) ?? null,
        effectiveRate: rate.effectiveRate as string,
        id: rate.id as string,
        mode: rate.mode as InvestmentFixedIncomeRateMode,
        spread: (rate.spread as null | string) ?? null,
        startDate: rate.startDate as string,
      })),
      taxExempt: data.taxExempt === true,
      today: InvestmentModel.toFixedIncomeTotals(data.today as Json),
    };
  }

  static toFixedIncomeAdjustmentResult(
    data: Json,
  ): InvestmentFixedIncomeAdjustmentResult {
    const item = data.item as Json;

    return {
      computedGross: Number(item.computedGross),
      detail: InvestmentModel.toAssetDetail(data.detail as Json),
      item: {
        date: item.date as string,
        grossAmount: Number(item.grossAmount),
        id: item.id as string,
      },
    };
  }

  static toFixedIncomeRedemptionPreview(
    data: Json,
  ): InvestmentFixedIncomeRedemptionPreview {
    const remaining = data.remaining as Json;

    return {
      gross: Number(data.gross),
      iof: Number(data.iof),
      ir: Number(data.ir),
      liquidityWarning:
        (data.liquidityWarning as InvestmentFixedIncomeLiquidity) ?? null,
      lots: ((data.lots as Json[]) ?? []).map((lot) => ({
        date: lot.date as string,
        gross: Number(lot.gross),
        operationId: lot.operationId as string,
        principalUsed: Number(lot.principalUsed),
      })),
      net: Number(data.net),
      remaining: {
        gross: Number(remaining.gross),
        principal: Number(remaining.principal),
      },
    };
  }

  static toFixedIncomeSimulation(data: Json): InvestmentFixedIncomeSimulation {
    return {
      atMaturity: InvestmentModel.toFixedIncomeTotals(data.atMaturity as Json),
      effectiveRate: data.effectiveRate as string,
    };
  }

  static toFixedIncomeTotals(
    data: Json | undefined,
  ): InvestmentFixedIncomeTotals {
    return {
      gross: Number(data?.gross ?? 0),
      iof: Number(data?.iof ?? 0),
      ir: Number(data?.ir ?? 0),
      net: Number(data?.net ?? 0),
    };
  }

  static toFixedIncomeWriteResult(
    data: Json,
  ): InvestmentFixedIncomeWriteResult {
    return {
      detail: InvestmentModel.toAssetDetail(data.detail as Json),
      liquidityWarning:
        (data.liquidityWarning as InvestmentFixedIncomeLiquidity) ?? null,
      operation: InvestmentModel.toOperation(data.item as Json),
    };
  }

  static toFx(data: Json): InvestmentFx {
    return {
      quotedAt: data.quotedAt as string,
      rate: data.rate as string,
    };
  }

  static toHomeSummary(data: Json): InvestmentsHomeSummary {
    const income = data.income as Json;
    const maturity = data.nextMaturity as Json | null | undefined;
    const quotes = data.quotes as Json;

    return {
      currentValueCents: Number(data.currentValueCents),
      hasPositions: data.hasPositions === true,
      income: {
        count: Number(income.count),
        month: income.month as string,
        overdueCount: Number(income.overdueCount ?? 0),
        pendingSuggestions: Number(income.pendingSuggestions),
        plannedCents: Number(income.plannedCents ?? 0),
        plannedCount: Number(income.plannedCount ?? 0),
        totalCents: Number(income.totalCents),
      },
      investedCents: Number(data.investedCents),
      nextMaturity: maturity
        ? {
            assetId: maturity.assetId as string,
            currency: toCurrencyCode(maturity.currency),
            maturityDate: maturity.maturityDate as string,
            name: maturity.name as string,
            netEstimatedCents: Number(maturity.netEstimatedCents),
          }
        : undefined,
      quotes: {
        asOf: quotes.asOf ? new Date(quotes.asOf as string) : undefined,
        manualCount: Number(quotes.manualCount),
        stale: quotes.stale === true,
        withoutPrice: Number(quotes.withoutPrice),
      },
      resultBasisPoints:
        data.resultBasisPoints === null || data.resultBasisPoints === undefined
          ? undefined
          : Number(data.resultBasisPoints),
      resultCents: Number(data.resultCents),
    };
  }

  static toIncome(data: Json): InvestmentIncome {
    return {
      accountId: (data.accountId as string | undefined) ?? undefined,
      amountPerUnit: (data.amountPerUnit as string | undefined) ?? undefined,
      assetId: data.assetId as string,
      categoryId: (data.categoryId as string | undefined) ?? undefined,
      currency: toCurrencyCode(data.currency),
      estimatedGross: Number(data.estimatedGross ?? data.netAmount ?? 0),
      estimatedWithheld: Number(data.estimatedWithheld ?? 0),
      exDate: (data.exDate as string | undefined) ?? undefined,
      id: data.id as string,
      netAmount: Number(data.netAmount),
      notes: (data.notes as string | undefined) ?? undefined,
      occurrenceNumber:
        (data.occurrenceNumber as number | undefined) ?? undefined,
      overdue: data.overdue === true,
      paymentDate: data.paymentDate as string,
      quantity: (data.quantity as string | undefined) ?? undefined,
      seriesId: (data.seriesId as string | undefined) ?? undefined,
      status: data.status as InvestmentIncomeStatus,
      suggestionId: (data.suggestionId as string | undefined) ?? undefined,
      transactionId: (data.transactionId as string | undefined) ?? undefined,
      type: data.type as InvestmentIncomeType,
      withFinance: data.withFinance !== false,
      withholdingRate: (data.withholdingRate as string | undefined) ?? "0",
    };
  }

  static toIncomeDefaults(data: Json): InvestmentIncomeDefaults {
    return {
      accountId: (data.accountId as null | string) ?? null,
      categoryId: (data.categoryId as null | string) ?? null,
      currency: toCurrencyCode(data.currency),
      quantity: (data.quantity as string) ?? "0",
      withholdingRate: (data.withholdingRate as string) ?? "0",
    };
  }

  static toIncomePage(data: Json): InvestmentIncomePage {
    return {
      items: ((data.items as Json[]) ?? []).map((item) =>
        InvestmentModel.toIncome(item),
      ),
      lookups: (
        ((data.lookups as Json | undefined)?.assets as Json[] | undefined) ?? []
      ).map((asset) => ({
        assetClass: asset.assetClass as InvestmentAssetClass,
        id: asset.id as string,
        name: asset.name as string,
        ticker: (asset.ticker as string | undefined) ?? undefined,
      })),
      nextCursor: (data.nextCursor as null | string) ?? null,
      summary: data.summary
        ? InvestmentModel.toIncomeSummary(data.summary as Json)
        : undefined,
    };
  }

  static toIncomeSeries(data: Json): InvestmentIncomeSeries {
    const frequency = data.frequency as Json;

    return {
      accountId: (data.accountId as string | undefined) ?? undefined,
      amountPerUnit: data.amountPerUnit as string,
      assetId: data.assetId as string,
      categoryId: (data.categoryId as string | undefined) ?? undefined,
      currency: toCurrencyCode(data.currency),
      endDate: (data.endDate as string | undefined) ?? undefined,
      endedAt: (data.endedAt as string | undefined) ?? undefined,
      endReason:
        (data.endReason as InvestmentIncomeSeriesEndReason | undefined) ??
        undefined,
      exDateOffsetDays:
        (data.exDateOffsetDays as number | undefined) ?? undefined,
      firstPaymentDate: data.firstPaymentDate as string,
      frequency: {
        interval: Number(frequency.interval),
        unit: frequency.unit as RecurrenceUnit,
      },
      id: data.id as string,
      lastGeneratedNumber: Number(data.lastGeneratedNumber ?? 0),
      nextPaymentDate:
        (data.nextPaymentDate as string | undefined) ?? undefined,
      notes: (data.notes as string | undefined) ?? undefined,
      plannedCount:
        data.plannedCount === undefined || data.plannedCount === null
          ? undefined
          : Number(data.plannedCount),
      type: data.type as InvestmentIncomeType,
      withFinance: data.withFinance !== false,
    };
  }

  static toIncomeSeriesCreated(data: Json): InvestmentIncomeSeriesCreated {
    const created = data.created as Json;

    return {
      created: {
        planned: Number(created.planned ?? 0),
        received: Number(created.received ?? 0),
      },
      series: InvestmentModel.toIncomeSeries(data.item as Json),
    };
  }

  static toIncomeSeriesPreview(data: Json): InvestmentIncomeSeriesPreview {
    const occurrences = data.occurrences as Json;

    return {
      endsByPosition: (data.endsByPosition as null | string) ?? null,
      firstNetAmount:
        data.firstNetAmount === null || data.firstNetAmount === undefined
          ? null
          : Number(data.firstNetAmount),
      firstQuantity: (data.firstQuantity as null | string) ?? null,
      next: ((data.next as string[]) ?? []).map(String),
      occurrences: {
        currentMonth: Number(occurrences.currentMonth ?? 0),
        max: Number(occurrences.max ?? 600),
        past: Number(occurrences.past ?? 0),
      },
    };
  }

  static toIncomeSuggestion(data: Json): InvestmentIncomeSuggestion {
    return {
      amountPerUnit: data.amountPerUnit as string,
      assetId: data.assetId as string,
      canApproveDirectly: data.canApproveDirectly === true,
      currency: toCurrencyCode(data.currency),
      estimatedGross: Number(data.estimatedGross),
      estimatedNet: Number(data.estimatedNet),
      exDate: data.exDate as string,
      id: data.id as string,
      paymentDate: (data.paymentDate as string | undefined) ?? undefined,
      quantity: data.quantity as string,
      ticker: data.ticker as string,
      type: data.type as InvestmentIncomeType,
      withholdingRate: (data.withholdingRate as string) ?? "0",
    };
  }

  static toIncomeSummary(data: Json): InvestmentIncomeSummary {
    return {
      currency: toCurrencyCode(data.currency),
      pendingSuggestions: Number(data.pendingSuggestions ?? 0),
      plannedTotal: Number(data.plannedTotal ?? 0),
      receivedThisYear: Number(data.receivedThisYear ?? 0),
    };
  }

  static toMarketIndexes(data: Json): InvestmentMarketIndexes {
    const cdi = data.cdi as Json | null;
    const ipca = data.ipca as Json | null;
    const selic = data.selic as Json | null;

    return {
      cdi: cdi
        ? ({
            annual: (cdi.annual as null | string) ?? null,
            daily: (cdi.daily as null | string) ?? null,
            date: cdi.date as string,
            followers: Number(cdi.followers ?? 0),
            lastChangeDate: (cdi.lastChangeDate as null | string) ?? null,
            stale: cdi.stale === true,
          } satisfies InvestmentMarketIndexCdi)
        : null,
      fx: ((data.fx as Json[]) ?? []).map((row) => ({
        pair: row.pair as string,
        quotedAt: row.quotedAt as string,
        rate: row.rate as string,
      })),
      ipca: ipca
        ? ({
            accumulated12m: (ipca.accumulated12m as null | string) ?? null,
            expected12m: (ipca.expected12m as null | string) ?? null,
            expectedDate: (ipca.expectedDate as null | string) ?? null,
            followers: Number(ipca.followers ?? 0),
            month: (ipca.month as null | string) ?? null,
            monthly: (ipca.monthly as null | string) ?? null,
            stale: ipca.stale === true,
          } satisfies InvestmentMarketIndexIpca)
        : null,
      lastSuccessAt: (data.lastSuccessAt as null | string) ?? null,
      selic: selic
        ? ({
            daily: (selic.daily as null | string) ?? null,
            date: selic.date as string,
            followers: Number(selic.followers ?? 0),
            lastChangeDate: (selic.lastChangeDate as null | string) ?? null,
            stale: selic.stale === true,
            target: (selic.target as null | string) ?? null,
          } satisfies InvestmentMarketIndexSelic)
        : null,
    };
  }

  static toMarketIndexHistory(data: Json): InvestmentMarketIndexHistory {
    return {
      changes: ((data.changes as Json[]) ?? []).map((row) => ({
        delta: (row.delta as null | string) ?? null,
        since: row.since as string,
        value: row.value as string,
      })),
      followers: ((data.followers as Json[]) ?? []).map((row) => ({
        assetId: row.assetId as string,
        name: row.name as string,
        percent: (row.percent as string | undefined) ?? undefined,
        spread: (row.spread as string | undefined) ?? undefined,
      })),
      index: data.index as InvestmentMarketIndex,
      points: ((data.points as Json[]) ?? []).map((row) => ({
        accumulated12m:
          (row.accumulated12m as null | string | undefined) ?? undefined,
        date: (row.date as string | undefined) ?? undefined,
        month: (row.month as string | undefined) ?? undefined,
        monthly: (row.monthly as string | undefined) ?? undefined,
        value: (row.value as string | undefined) ?? undefined,
      })),
    };
  }

  static toOperation(data: Json): InvestmentOperation {
    return {
      accountId: (data.accountId as null | string) ?? null,
      conversion: data.conversion
        ? InvestmentModel.toOperationConversion(data.conversion as Json)
        : undefined,
      conversionCost: (data.conversionCost as number | undefined) ?? undefined,
      corporateEvent: InvestmentModel.toOperationEvent(data),
      costRemoved: (data.costRemoved as null | number) ?? null,
      date: data.date as string,
      fees: ((data.fees as Json[]) ?? []).map((fee) => ({
        amount: Number(fee.amount),
        description: (fee.description as null | string) ?? null,
        id: fee.id as string,
        kind: fee.kind as InvestmentFeeKind,
      })),
      feesTotal: Number(data.feesTotal ?? 0),
      fractionOfOperationId:
        (data.fractionOfOperationId as string | undefined) ?? undefined,
      fxRate: (data.fxRate as null | string) ?? null,
      generateTransaction: data.generateTransaction === true,
      gross: Number(data.gross ?? 0),
      id: data.id as string,
      netAmount: (data.netAmount as null | number) ?? null,
      quantity: (data.quantity as string | undefined) ?? "0",
      realizedResult: (data.realizedResult as null | number) ?? null,
      redemptionKind:
        (data.redemptionKind as InvestmentFixedIncomeRedemptionKind) ?? null,
      total: Number(data.total ?? 0),
      transactionId: (data.transactionId as null | string) ?? null,
      type: data.type as InvestmentOperationType,
      unitPrice: (data.unitPrice as string | undefined) ?? "0",
    };
  }

  // Spec 112 FR 22: the counterpart, ratio and cash part of a conversion operation.
  static toOperationConversion(data: Json): InvestmentOperationConversion {
    return {
      assetId: data.assetId as string,
      cashAmount: (data.cashAmount as number | undefined) ?? undefined,
      cashReferenceUnitValue:
        (data.cashReferenceUnitValue as string | undefined) ?? undefined,
      conversionId: data.conversionId as string,
      locked: data.locked === true,
      ratioFrom: data.ratioFrom as string,
      ratioTo: data.ratioTo as string,
      ticker: (data.ticker as string | undefined) ?? undefined,
    };
  }

  // Spec 108: only an event carries `quantityBefore`; the money fields of an event are left out of the payload.
  static toOperationEvent(data: Json): InvestmentOperationEvent | undefined {
    if (data.quantityBefore === undefined) {
      return undefined;
    }

    return {
      averagePriceAfter: (data.averagePriceAfter as null | string) ?? null,
      averagePriceBefore: (data.averagePriceBefore as null | string) ?? null,
      bonusPercent: (data.bonusPercent as string | undefined) ?? undefined,
      bonusUnitCost: (data.bonusUnitCost as string | undefined) ?? undefined,
      fractionCost: Number(data.fractionCost ?? 0),
      fractionQuantity: (data.fractionQuantity as string) ?? "0",
      quantityAfter: data.quantityAfter as string,
      quantityBefore: data.quantityBefore as string,
      ratioFrom: (data.ratioFrom as string | undefined) ?? undefined,
      ratioTo: (data.ratioTo as string | undefined) ?? undefined,
    };
  }

  static toOperationResult(data: Json): InvestmentOperationResult {
    return {
      operation: InvestmentModel.toOperation(data.item as Json),
      position: InvestmentModel.toPosition(data.position as Json),
    };
  }

  static toPosition(data: Json): InvestmentPosition {
    return {
      averagePrice: (data.averagePrice as null | string) ?? null,
      cost: Number(data.cost ?? 0),
      currentUnitPrice: (data.currentUnitPrice as null | string) ?? null,
      currentValue: (data.currentValue as null | number) ?? null,
      currentValueDate: (data.currentValueDate as null | string) ?? null,
      openResult: (data.openResult as null | number) ?? null,
      openResultPercent: (data.openResultPercent as null | number) ?? null,
      pendingFractions: ((data.pendingFractions as Json[]) ?? []).map(
        (fraction) => ({
          cost: Number(fraction.cost),
          date: fraction.date as string,
          eventId: fraction.eventId as string,
          quantity: fraction.quantity as string,
        }),
      ),
      quantity: (data.quantity as string) ?? "0",
      realizedResult: Number(data.realizedResult ?? 0),
    };
  }

  static toPriceHistory(data: Json): InvestmentPriceHistory {
    return {
      currency: toCurrencyCode(data.currency),
      historyStartsAt: (data.historyStartsAt as null | string) ?? null,
      points: ((data.points as Json[]) ?? []).map((point) => ({
        date: point.date as string,
        fxRate: (point.fxRate as null | string) ?? null,
        kind: point.kind as InvestmentPriceKind,
        price: point.price as string,
      })),
    };
  }

  static toProjectedIncome(data: Json): InvestmentProjectedIncome {
    return {
      accountId: (data.accountId as string | undefined) ?? undefined,
      assetId: data.assetId as string,
      assetLabel: data.assetLabel as string,
      categoryId: (data.categoryId as string | undefined) ?? undefined,
      currency: toCurrencyCode(data.currency),
      exDate: data.exDate as string,
      netAmount: Number(data.netAmount),
      number: Number(data.number),
      paymentDate: data.paymentDate as string,
      quantity: data.quantity as string,
      seriesId: data.seriesId as string,
      type: data.type as InvestmentIncomeType,
      withFinance: data.withFinance !== false,
    };
  }

  static toQuote(data: Json): InvestmentQuote {
    return {
      changePercent: (data.changePercent as null | string) ?? null,
      dayHigh: (data.dayHigh as null | string) ?? null,
      dayLow: (data.dayLow as null | string) ?? null,
      fetchedAt: (data.fetchedAt as string) ?? (data.quotedAt as string),
      market: data.market as InvestmentQuoteMarket,
      previousClose: (data.previousClose as null | string) ?? null,
      price: data.price as string,
      quotedAt: data.quotedAt as string,
      source: (data.source as string) ?? "",
      stale: data.stale === true,
      ticker: data.ticker as string,
      unavailable: data.unavailable === true,
    };
  }

  static toQuotesRefresh(data: Json): InvestmentQuotesRefresh {
    const fx = data.fx as Json | null;

    return {
      fx: fx
        ? {
            pair: fx.pair as string,
            quotedAt: fx.quotedAt as string,
            rate: fx.rate as string,
          }
        : null,
      nextRefreshAt: data.nextRefreshAt as string,
      quotes: ((data.quotes as Json[]) ?? []).map((quote) =>
        InvestmentModel.toQuote(quote),
      ),
    };
  }

  static toTickerSuggestion(data: Json): InvestmentTickerSuggestion {
    return {
      assetClass: (data.assetClass as InvestmentAssetClass | null) ?? null,
      changePercent: (data.changePercent as null | string) ?? null,
      currency: toCurrencyCode(data.currency),
      exchange: (data.exchange as string) ?? "",
      logoUrl: (data.logoUrl as null | string) ?? null,
      market: data.market as InvestmentQuoteMarket,
      name: (data.name as null | string) ?? null,
      price: data.price as string,
      ticker: data.ticker as string,
    };
  }

  static toValuation(data: Json): InvestmentValuation {
    return {
      date: data.date as string,
      id: data.id as string,
      source: data.source as InvestmentValuationSource,
      unitPrice: data.unitPrice as string,
    };
  }

  static toValuationResult(data: Json): InvestmentValuationResult {
    return {
      position: InvestmentModel.toPosition(data.position as Json),
      valuation: InvestmentModel.toValuation(data.item as Json),
    };
  }
}

export default InvestmentModel;

function toNullableNumber(value: unknown): null | number {
  return value === null || value === undefined ? null : Number(value);
}
