import InboxItemDTO from "@application/dto/financial/InboxItemDTO";

import { TransactionFilters } from "./transactionFilters";
import { TypeFilter } from "./transactionList";

interface Options {
  archivedOwnerIds: ReadonlySet<string>;
  // Only meaningful with a filter on: the month request already follows the others (spec 166 FR 16).
  filters?: TransactionFilters;
  // Spec 172: the "Include To record" switch also covers the upcoming rows (default on).
  includeUpcoming?: boolean;
  // An owner id, or "ALL" (archived families leave "All", spec 042).
  ownerFilter: string;
  typeFilter: TypeFilter;
}

function matchesFilters(item: InboxItemDTO, filters: TransactionFilters) {
  if (
    filters.situation === "PAID" ||
    filters.tagIds.length > 0 ||
    filters.tripId
  ) {
    return false;
  }
  // Spec 172: an upcoming goal item is a transfer, so "transfers only" keeps it (and only it).
  if (filters.transfersOnly && item.kind !== "TRANSFER") {
    return false;
  }
  if (filters.origin === "ACCOUNT" && item.creditCardId !== null) {
    return false;
  }
  if (filters.origin === "CARD" && item.creditCardId === null) {
    return false;
  }
  if (filters.accountIds.length + filters.cardIds.length > 0) {
    // A goal transfer follows either of its two accounts (spec 172).
    const inAccount =
      (item.accountId !== null &&
        filters.accountIds.includes(item.accountId)) ||
      (item.toAccountId !== undefined &&
        filters.accountIds.includes(item.toAccountId));
    const inCard =
      item.creditCardId !== null && filters.cardIds.includes(item.creditCardId);

    if (!inAccount && !inCard) {
      return false;
    }
  }
  if (
    filters.categoryIds.length > 0 &&
    (item.categoryId === null || !filters.categoryIds.includes(item.categoryId))
  ) {
    return false;
  }

  const search = filters.search.trim().toLowerCase();

  if (search) {
    const haystack = `${item.description} ${item.sourceText ?? ""}`
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();

    return haystack.includes(
      search.normalize("NFD").replace(/\p{Diacritic}/gu, ""),
    );
  }

  return true;
}

// Spec 166 FR 15-16: the open items shown as rows. The scope and type of the screen apply; with a list filter on the
// rows come from the filtered requests, so the items of the month follow the same filter here: account/card, category
// (exact id), text; a paid situation, a tag, a trip or transfers only match no item.
function visibleInboxItems(
  items: InboxItemDTO[],
  options: Options,
): InboxItemDTO[] {
  const { filters } = options;

  return items.filter((item) => {
    if (item.upcoming && options.includeUpcoming === false) {
      return false;
    }
    if (options.ownerFilter === "ALL") {
      if (options.archivedOwnerIds.has(item.ownerId)) {
        return false;
      }
    } else if (item.ownerId !== options.ownerFilter) {
      return false;
    }
    if (options.typeFilter === "EXPENSE" && item.kind !== "EXPENSE") {
      return false;
    }
    if (options.typeFilter === "INCOME" && item.kind !== "INCOME") {
      return false;
    }

    return filters ? matchesFilters(item, filters) : true;
  });
}

export default visibleInboxItems;
