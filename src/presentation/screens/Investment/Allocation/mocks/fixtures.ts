import { InvestmentAssetClass } from "@domain/entities/investment/enums";
import {
  InvestmentAllocation,
  InvestmentContribution,
} from "@domain/entities/investment/InvestmentEntities";

// Spec 139 artifact fixture: R$ 120.000 with target, FIIs at 24% against 30%, foreign at 18% against 20%.
export function makeAllocation(
  overrides: Partial<InvestmentAllocation> = {},
): InvestmentAllocation {
  return {
    assets: [
      {
        assetClass: InvestmentAssetClass.BR_REIT,
        assetId: "asset-xplg",
        currency: "BRL",
        currentInClassBp: 3125,
        effectiveScore: 9,
        idealInClassBp: 4091,
        name: "FII logística",
        score: 9,
        ticker: "XPLG11",
        valueCents: 900000,
      },
      {
        assetClass: InvestmentAssetClass.BR_REIT,
        assetId: "asset-knri",
        currency: "BRL",
        currentInClassBp: 970,
        effectiveScore: 5,
        idealInClassBp: 2272,
        name: "FII híbrido",
        score: null,
        ticker: "KNRI11",
        valueCents: 280000,
      },
      {
        assetClass: InvestmentAssetClass.FOREIGN_STOCK,
        assetId: "asset-qqq",
        currency: "USD",
        currentInClassBp: 10000,
        effectiveScore: 6,
        idealInClassBp: 10000,
        name: "Invesco QQQ",
        score: 6,
        ticker: "QQQ",
        valueCents: 2160000,
      },
    ],
    classes: [
      {
        assetClass: InvestmentAssetClass.BR_STOCK,
        currentBp: 3800,
        gapCents: -360000,
        status: "ABOVE",
        targetBp: 3500,
        valueCents: 4560000,
      },
      {
        assetClass: InvestmentAssetClass.BR_REIT,
        currentBp: 2400,
        gapCents: 720000,
        status: "BELOW",
        targetBp: 3000,
        valueCents: 2880000,
      },
      {
        assetClass: InvestmentAssetClass.FOREIGN_STOCK,
        currentBp: 1800,
        gapCents: 240000,
        status: "BELOW",
        targetBp: 2000,
        valueCents: 2160000,
      },
      {
        assetClass: InvestmentAssetClass.FIXED_INCOME,
        currentBp: 2000,
        gapCents: -600000,
        status: "ABOVE",
        targetBp: 1500,
        valueCents: 2400000,
      },
      {
        assetClass: InvestmentAssetClass.PRIVATE,
        currentBp: null,
        gapCents: null,
        status: "NO_TARGET",
        targetBp: null,
        valueCents: 300000,
      },
    ],
    outsideCents: 300000,
    ownerId: "user-id",
    quotes: { asOf: "2026-12-02T14:05:00Z", stale: false },
    referenceTotalCents: 12000000,
    settings: { maxAssets: 2, minBlockCents: 50000 },
    ...overrides,
  };
}

export function makeContribution(
  overrides: Partial<InvestmentContribution> = {},
): InvestmentContribution {
  return {
    after: [
      {
        afterBp: 2754,
        assetClass: InvestmentAssetClass.BR_REIT,
        currentBp: 2400,
        targetBp: 3000,
      },
      {
        afterBp: 1892,
        assetClass: InvestmentAssetClass.FOREIGN_STOCK,
        currentBp: 1800,
        targetBp: 2000,
      },
    ],
    amountCents: 1000000,
    blocks: [
      {
        amountCents: 700000,
        assetClass: InvestmentAssetClass.BR_REIT,
        assetId: "asset-xplg",
        kind: "ASSET",
        reason: {
          assetGapCents: 695500,
          classCurrentBp: 2400,
          classTargetBp: 3000,
        },
        score: 9,
        ticker: "XPLG11",
        unitPrice: { asOf: "2026-12-02", currency: "BRL", value: "105.40" },
      },
      {
        amountCents: 300000,
        amountUsd: "555.56",
        assetClass: InvestmentAssetClass.FOREIGN_STOCK,
        assetId: "asset-qqq",
        fxRate: "5.40",
        kind: "ASSET",
        reason: {
          assetGapCents: 280000,
          classCurrentBp: 1800,
          classTargetBp: 2000,
        },
        score: 6,
        ticker: "QQQ",
        unitPrice: { asOf: "2026-12-02", currency: "USD", value: "500.00" },
      },
    ],
    notices: [],
    quotes: { asOf: "2026-12-02T14:05:00Z", stale: false },
    ...overrides,
  };
}
