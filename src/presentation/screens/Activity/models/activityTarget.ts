import {
  ActivityBatchItemEntity,
  ActivityEntityType,
  ActivityEntryEntity,
} from "@domain/entities/activity/ActivityEntity";
import { ModalName } from "@screens/Navigation/models/modalPath";

export type ActivityTarget =
  | { modal: ModalName; params: Record<string, string> }
  | { path: string };

interface TargetSource {
  assetId?: string;
  bookingDate?: null | string;
  entityId: null | string;
  entityType: ActivityEntityType;
}

// Spec 127 FR 12: where an item is normally edited. `null` when the item has no screen of its own (the CSV import).
export function resolveActivityTarget(
  source: TargetSource,
): ActivityTarget | null {
  const id = source.entityId;

  if (!id) {
    return null;
  }

  const asset = source.assetId ?? id;

  switch (source.entityType) {
    case "ACCOUNT":
    case "BALANCE_ADJUSTMENT":
      return { modal: "add_new_account", params: { id } };
    case "ALLOCATION_SETTINGS":
    case "ALLOCATION_TARGETS":
      return { path: "/investments/allocation" };
    case "ASSET":
    case "FIXED_INCOME_TERMS":
      return { path: `/investments/asset/${id}` };
    case "CARD_EARLY_PAYMENT":
    case "CARD_REFUND":
    case "TRANSACTION":
      return { modal: "add_new_transaction", params: { id } };
    case "CATEGORY":
      return { modal: "add_new_category", params: { id } };
    case "CONVERSION":
    case "VALUATION":
      return { path: `/investments/asset/${asset}` };
    case "CREDIT_CARD":
      return { modal: "add_new_credit_card", params: { id } };
    case "INCOME":
      return source.assetId
        ? { modal: "investment_income", params: { assetId: asset, id } }
        : null;
    case "INCOME_SERIES":
      return { modal: "investment_income", params: { seriesId: id } };
    case "INSTALLMENT_PLAN":
    case "INSTALLMENT_PREPAYMENT":
    case "INVOICE_PAYMENT":
      return { path: "/financial/cards" };
    case "INVESTMENT_ANALYSIS_GROUP":
      return { path: "/investments/matrix" };
    case "INVESTMENT_ASSET_ANALYSIS_GROUPS":
      return source.assetId
        ? { path: `/investments/asset/${source.assetId}` }
        : null;
    case "INVESTMENT_REVIEW":
      return source.assetId
        ? { path: `/investments/asset/${source.assetId}` }
        : null;
    case "INVESTMENT_REVIEW_SETTINGS":
      return { path: "/investments/reviews" };
    case "OPERATION":
      return source.assetId
        ? { modal: "investment_operation", params: { assetId: asset, id } }
        : null;
    case "RECURRENCE":
      return {
        modal: "add_new_transaction",
        params: {
          month: (source.bookingDate ?? "").slice(0, 7),
          occurrenceNumber: "1",
          recurrenceId: id,
        },
      };
    case "ROUTINE":
    case "ROUTINE_EXPENSE_LINKS":
      return { path: `/routines/detail/${id}` };
    case "ROUTINE_OCCURRENCE_COMMENT":
      // Spec 190 FR 24: a comment opens Today on the day of its occurrence (the snapshot carries names, not ids).
      return {
        path: source.bookingDate
          ? `/routines/today?date=${source.bookingDate}`
          : "/routines/today",
      };
    case "ROUTINE_POINTS_SETTINGS":
    case "ROUTINE_REWARD":
    case "ROUTINE_REWARD_REDEMPTION":
      // Spec 189: the switch, the goal, a reward or a request opens the Points section.
      return { path: "/routines/points" };
    case "ROUTINE_ROOM":
      // Spec 185: a room (created, renamed, deleted, reordered) opens the Maintenance screen.
      return { path: "/routines/maintenance" };
    case "ROUTINE_SWAP_REQUEST":
    case "ROUTINE_TURN_OVERRIDE":
      // Spec 177: a request or a turn change opens Today (the snapshot carries names, not ids).
      return { path: "/routines/today" };
    case "ROUTINE_TASK":
      // The snapshot of a task carries no routine id: the task opens the routines list.
      return { path: "/routines" };
    case "ROUTINE_TASK_MARK":
      // The snapshot of a mark carries no routine id either: it opens Today.
      return { path: "/routines/today" };
    case "ROUTINE_TEMPLATE":
      // Spec 184: a template (saved, replaced, renamed, deleted) opens the Templates screen.
      return { path: "/routines/templates" };
    case "SPLIT":
      return { modal: "add_new_transaction", params: { splitId: id } };
    case "TAG":
      return { modal: "add_new_tag", params: { id } };
    case "TRANSFER":
      return { modal: "add_new_transaction", params: { transferId: id } };
    case "TRIP":
      return { path: `/travel/trip/${id}` };
    default:
      return null;
  }
}

export function targetOfEntry(entry: ActivityEntryEntity) {
  if (entry.action === "DELETE" || !entry.itemExists || entry.batch) {
    return null;
  }

  return resolveActivityTarget({
    assetId: assetIdOf(entry.summary.extra),
    bookingDate: entry.summary.bookingDate,
    entityId: entry.entityId,
    entityType: entry.entityType,
  });
}

// A batch item opens like a single item; investment items borrow the asset of their entry.
export function targetOfItem(
  item: ActivityBatchItemEntity,
  entryExtra: Record<string, unknown> | undefined,
) {
  if (item.action === "DELETE" || !item.itemExists) {
    return null;
  }

  return resolveActivityTarget({
    assetId: assetIdOf(entryExtra),
    bookingDate: item.bookingDate,
    entityId: item.entityId,
    entityType: item.entityType,
  });
}

function assetIdOf(extra: Record<string, unknown> | undefined) {
  return typeof extra?.assetId === "string" ? extra.assetId : undefined;
}
