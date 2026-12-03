import OwnerDTO from "@application/dto/user/OwnerDTO";
import {
  ASSET_CLASS_ORDER,
  InvestmentAssetClass,
} from "@domain/entities/investment/enums";
import { InvestmentAsset } from "@domain/entities/investment/InvestmentEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { ALL_OWNERS } from "@screens/Financial/models/ownerOptions";

// Spec 140: the BRL numbers of one asset (a USD asset through `brl`); `value` and `result` are null without a value.
export interface AssetFigures {
  cost: number;
  result: null | number;
  resultPercent: null | number;
  value: null | number;
}

export interface AssetRow {
  asset: InvestmentAsset;
  ownerLabel: "personal" | { family: string };
}

export interface ClassTotal {
  assetClass: InvestmentAssetClass;
  // Cents: assets without a value count as their cost (spec 140 FR 12).
  cost: number;
  count: number;
  current: number;
  result: number;
  resultPercent: null | number;
  // Fraction of the summary total.
  share: number;
}

export interface ListEntriesOptions {
  classFilter: InvestmentAssetClass | null;
  collapsed: InvestmentAssetClass[];
  sort: ListSort;
  totals: ClassTotal[];
}

export type ListEntry =
  | { assetClass: InvestmentAssetClass; key: string; kind: "blockFooter" }
  | {
      assetClass: InvestmentAssetClass;
      key: string;
      kind: "blockHeader";
      matched: number;
      open: boolean;
      total: ClassTotal;
    }
  | { assetClass: InvestmentAssetClass; key: string; kind: "columnsHeader" }
  | {
      assetClass: InvestmentAssetClass;
      key: string;
      kind: "row";
      row: AssetRow;
    };

export type ListSort = "NAME" | "RESULT" | "VALUE";

export interface PortfolioSummary {
  cost: number;
  current: number;
  hasValue: boolean;
  result: number;
  resultPercent: null | number;
}

// Spec 140 FR 6-9: one block per class (never per currency) with BRL totals; a closed block is its header only.
export function buildEntries(
  rows: AssetRow[],
  options: ListEntriesOptions,
): ListEntry[] {
  const entries: ListEntry[] = [];

  for (const assetClass of ASSET_CLASS_ORDER) {
    const total = options.totals.find((item) => item.assetClass === assetClass);
    const ofClass = rows.filter((row) => row.asset.assetClass === assetClass);

    if (
      !total ||
      ofClass.length === 0 ||
      (options.classFilter && options.classFilter !== assetClass)
    ) {
      continue;
    }

    const open = !options.collapsed.includes(assetClass);

    entries.push({
      assetClass,
      key: `block-${assetClass}`,
      kind: "blockHeader",
      matched: ofClass.length,
      open,
      total,
    });
    if (!open) {
      continue;
    }
    entries.push({
      assetClass,
      key: `columns-${assetClass}`,
      kind: "columnsHeader",
    });
    entries.push(
      ...sortRows(ofClass, options.sort).map((row) => ({
        assetClass,
        key: row.asset.id,
        kind: "row" as const,
        row,
      })),
    );
    entries.push({
      assetClass,
      key: `footer-${assetClass}`,
      kind: "blockFooter",
    });
  }

  return entries;
}

// Totals per class (only the classes with assets) over the rows the summary covers; shares add to 1.
export function classTotals(rows: AssetRow[]): ClassTotal[] {
  const summary = summarizePortfolio(rows);

  return ASSET_CLASS_ORDER.flatMap((assetClass) => {
    const ofClass = rows.filter((row) => row.asset.assetClass === assetClass);

    if (ofClass.length === 0) {
      return [];
    }
    const part = summarizePortfolio(ofClass);

    return [
      {
        assetClass,
        cost: part.cost,
        count: ofClass.length,
        current: part.current,
        result: part.result,
        resultPercent: part.resultPercent,
        share: summary.current > 0 ? part.current / summary.current : 0,
      },
    ];
  });
}

export function figuresOf(asset: InvestmentAsset): AssetFigures {
  const { brl, position } = asset;

  if (brl) {
    return {
      cost: brl.marketValue - brl.result,
      result: brl.result,
      resultPercent: brl.resultPercent,
      value: brl.marketValue,
    };
  }

  return {
    cost: position.cost,
    result: position.openResult,
    resultPercent: position.openResultPercent,
    value: position.currentValue,
  };
}

// "All" hides the assets of archived families; an explicit owner (even an archived family) shows its own.
export function filterAssets(
  assets: InvestmentAsset[],
  owners: OwnerDTO[],
  ownerFilter: string,
  search: string,
): AssetRow[] {
  const archivedOwners = new Set(
    owners.filter((owner) => owner.archived).map((owner) => owner.id),
  );
  const term = normalize(search.trim());

  return assets
    .filter((asset) =>
      ownerFilter === ALL_OWNERS
        ? !archivedOwners.has(asset.ownerId)
        : asset.ownerId === ownerFilter,
    )
    .filter(
      (asset) =>
        term === "" ||
        normalize(asset.ticker ?? "").includes(term) ||
        normalize(asset.name).includes(term),
    )
    .map((asset) => ({ asset, ownerLabel: ownerLabelOf(asset, owners) }));
}

export function sortRows(rows: AssetRow[], sort: ListSort): AssetRow[] {
  function valueOf(row: AssetRow) {
    const figures = figuresOf(row.asset);

    return figures.value ?? figures.cost;
  }

  return [...rows].sort((a, b) => {
    if (sort === "VALUE") {
      return valueOf(b) - valueOf(a) || byLabel(a, b);
    }
    if (sort === "RESULT") {
      const left = figuresOf(a.asset).resultPercent;
      const right = figuresOf(b.asset).resultPercent;

      if (left === null || right === null) {
        return Number(left === null) - Number(right === null) || byLabel(a, b);
      }

      return right - left || byLabel(a, b);
    }

    return byLabel(a, b);
  });
}

// Spec 140 FR 3: BRL totals; no value counts as the cost, the percent is the result over the whole cost.
export function summarizePortfolio(rows: AssetRow[]): PortfolioSummary {
  const all = rows.map((row) => figuresOf(row.asset));
  const cost = sum(all.map((item) => item.cost));
  const result = sum(all.map((item) => item.result ?? 0));
  const hasValue = all.some((item) => item.value !== null);

  return {
    cost,
    current: sum(all.map((item) => item.value ?? item.cost)),
    hasValue,
    result,
    resultPercent: hasValue && cost > 0 ? result / cost : null,
  };
}

function byLabel(a: AssetRow, b: AssetRow): number {
  return labelOf(a.asset).localeCompare(labelOf(b.asset));
}

function labelOf(asset: InvestmentAsset): string {
  return asset.ticker ?? asset.name;
}

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function ownerLabelOf(
  asset: InvestmentAsset,
  owners: OwnerDTO[],
): AssetRow["ownerLabel"] {
  const owner = owners.find((item) => item.id === asset.ownerId);

  return owner?.type === OwnerType.FAMILY ? { family: owner.name } : "personal";
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

export { labelOf };
