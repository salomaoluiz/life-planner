import { CurrencyCode } from "@domain/entities/financial/Currency";
import type { SplitLineModel } from "@screens/Financial/Transactions/components/SplitLine";

import { InvoiceSplitUIModel } from "./invoiceEntries";
import SplitUIModel from "./SplitUIModel";

// Spec 130 FR 7: the account list and the invoice show a split with the same component; these adapt each model.
function fromAccountSplit(split: SplitUIModel): SplitLineModel {
  return {
    currency: split.currency,
    description: split.description,
    id: split.id,
    isDeleting: false,
    isExpense: split.isExpense,
    isFiltered: split.isFiltered,
    matchedCount: split.matchedCount,
    othersCents: split.othersCents,
    othersCount: split.othersCount,
    partCount: split.partCount,
    parts: split.partViews,
    shownCents: split.isFiltered
      ? Math.abs(split.signedCents)
      : split.totalCents,
    stockPurchaseId: split.stockPurchaseId,
    subtitle: split.accountName,
    totalCents: split.totalCents,
  };
}

// `subtitle`: the split date, already formatted for the locale.
function fromInvoiceSplit(
  split: InvoiceSplitUIModel,
  currency: CurrencyCode,
  subtitle: string,
): SplitLineModel {
  return {
    currency,
    description: split.description,
    id: split.id,
    isDeleting: split.isDeleting,
    isExpense: true,
    isFiltered: split.isFiltered,
    matchedCount: split.matchedCount,
    othersCents: split.othersCents,
    othersCount: split.othersCount,
    partCount: split.partCount,
    parts: split.parts.map((part) => ({
      amountCents: part.amountCents,
      categoryColor: part.categoryColor,
      categoryIcon: part.categoryIcon,
      categoryName: part.categoryName,
      description: part.description,
      id: part.id,
      inherited: !!part.inherited,
      isAdjustment: part.amountCents < 0,
      tags: [],
    })),
    shownCents: split.isFiltered ? split.matchedCents : split.totalCents,
    stockPurchaseId: split.stockPurchaseId,
    subtitle,
    totalCents: split.totalCents,
  };
}

export { fromAccountSplit, fromInvoiceSplit };
