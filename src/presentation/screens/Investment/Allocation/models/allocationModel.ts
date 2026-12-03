import {
  InvestmentAllocation,
  InvestmentAllocationClass,
  InvestmentContributionBlock,
} from "@domain/entities/investment/InvestmentEntities";

// Spec 139 section 8: percentages with one decimal (basis points), p.p. with sign, amounts typed by the owner.
const MAX_SCORE = 10;
const MIN_SCORE = 0;
const FURTHEST_LIMIT = 3;
// 100 bp = 1 p.p.: a class inside it counts as on target (FR 5).
const DIFFERENCE_STEP = 100;

export interface ClassRow {
  assetClass: InvestmentAllocationClass["assetClass"];
  // Share of the bar filled (0..1) and where the target marker sits (0..1).
  bar: number;
  currentBp: null | number;
  gapCents: null | number;
  mark: number;
  status: InvestmentAllocationClass["status"];
  targetBp: null | number;
  valueCents: number;
}

export interface Furthest {
  assetClass: InvestmentAllocationClass["assetClass"];
  // Current minus target, in basis points (negative = below).
  differenceBp: number;
}

function clampScore(value: number): number {
  return Math.min(MAX_SCORE, Math.max(MIN_SCORE, Math.round(value)));
}

function formatBp(bp: number, localeTag: string): string {
  return new Intl.NumberFormat(localeTag, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
    style: "percent",
  }).format(bp / 10000);
}

// `+3,0` / `−6,0` (p.p.).
function formatPp(differenceBp: number, localeTag: string): string {
  const value = new Intl.NumberFormat(localeTag, {
    maximumFractionDigits: 1,
    minimumFractionDigits: 1,
  }).format(Math.abs(differenceBp) / 100);

  return `${differenceBp < 0 ? "−" : "+"}${value}`;
}

function furthestFromTarget(classes: InvestmentAllocationClass[]): Furthest[] {
  return classes
    .filter(
      (item) =>
        item.targetBp !== null &&
        item.currentBp !== null &&
        Math.abs(item.currentBp - item.targetBp) >= DIFFERENCE_STEP,
    )
    .map((item) => ({
      assetClass: item.assetClass,
      differenceBp: (item.currentBp ?? 0) - (item.targetBp ?? 0),
    }))
    .sort((a, b) => Math.abs(b.differenceBp) - Math.abs(a.differenceBp))
    .slice(0, FURTHEST_LIMIT);
}

// "10.000" is ten thousand (pt-BR grouping), "10000.5" a decimal point and "10.000,5" both.
function normalizeSeparators(text: string): string {
  if (text.includes(",")) {
    return text.replace(/\./g, "").replace(",", ".");
  }

  return /^\d{1,3}(\.\d{3})+$/.test(text) ? text.replace(/\./g, "") : text;
}

// Typed money ("10.000,50", "10000.5", "R$ 10.000") in cents; `null` when it is not a positive amount.
function parseMoneyToCents(text: string): null | number {
  const cleaned = text.replace(/[^\d.,]/g, "");

  if (cleaned === "") {
    return null;
  }

  const normalized = normalizeSeparators(cleaned);
  const value = Number(normalized);

  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) : null;
}

// A target typed as a percent ("35", "12,5") in basis points; `null` = blank (outside), NaN = invalid.
function parsePercentToBp(text: string): null | number {
  const trimmed = text.trim().replace("%", "").replace(",", ".");

  if (trimmed === "") {
    return null;
  }

  const value = Number(trimmed);

  return Number.isFinite(value) && value > 0 && value <= 100
    ? Math.round(value * 100)
    : NaN;
}

// FR 18: quantity = amount ÷ price with up to 8 decimals; a USD asset uses the amount in dollars.
function purchaseQuantity(block: InvestmentContributionBlock): string {
  const price = Number(block.unitPrice?.value);
  const amount = block.amountUsd
    ? Number(block.amountUsd)
    : block.amountCents / 100;

  if (!block.unitPrice || !Number.isFinite(price) || price <= 0) {
    return "";
  }

  const quantity = Math.floor((amount / price) * 1e8 + 1e-6) / 1e8;

  return quantity.toFixed(8).replace(/\.?0+$/, "");
}

function toClassRows(allocation: InvestmentAllocation): ClassRow[] {
  return allocation.classes.map((item) => ({
    assetClass: item.assetClass,
    bar: Math.min(1, (item.currentBp ?? 0) / 10000),
    currentBp: item.currentBp,
    gapCents: item.gapCents,
    mark: Math.min(1, (item.targetBp ?? 0) / 10000),
    status: item.status,
    targetBp: item.targetBp,
    valueCents: item.valueCents,
  }));
}

export {
  clampScore,
  formatBp,
  formatPp,
  furthestFromTarget,
  parseMoneyToCents,
  parsePercentToBp,
  purchaseQuantity,
  toClassRows,
};
