import { toCurrencyCode } from "@domain/entities/financial/Currency";
import FinancialInboxItemEntity, {
  FinanceInboxKind,
  FinanceInboxSource,
  FinancialInboxListEntity,
} from "@domain/entities/financial/FinancialInboxItemEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import { calendarDateToIso } from "./calendarDate";
import GoalModel from "./GoalModel";

type Json = Record<string, unknown>;

// API shape of `/v1/finance/inbox` (spec 165 section 7); money stays in cents.
class FinancialInboxModel {
  static countFromJSON(data: Json): number {
    return Number(data.count ?? 0);
  }

  static fromJSON(data: Json): FinancialInboxItemEntity {
    return new FinancialInboxItemEntity({
      accountId: nullableString(data.accountId),
      amount: Number(data.amount ?? 0),
      assetId: typeof data.assetId === "string" ? data.assetId : undefined,
      categoryId: nullableString(data.categoryId),
      createdAt: String(data.createdAt ?? ""),
      creditCardId: nullableString(data.creditCardId),
      currency: toCurrencyCode(data.currency),
      date: calendarDateToIso(String(data.date ?? "")),
      description: String(data.description ?? ""),
      financingId:
        typeof data.financingId === "string" ? data.financingId : undefined,
      goal: data.goal
        ? GoalModel.itemPanelFromJSON(data.goal as Json)
        : undefined,
      goalId: typeof data.goalId === "string" ? data.goalId : undefined,
      id: String(data.id ?? ""),
      kind: data.kind as FinanceInboxKind,
      missingFxCount: Number(data.missingFxCount ?? 0),
      month: nullableString(data.month),
      owner: data.owner as OwnerType,
      ownerId: String(data.ownerId ?? ""),
      source: data.source as FinanceInboxSource,
      sourceText: nullableString(data.sourceText),
      toAccountId:
        typeof data.toAccountId === "string" ? data.toAccountId : undefined,
      tokenName: nullableString(data.tokenName),
    });
  }

  static listFromJSON(data: Json): FinancialInboxListEntity {
    const items = Array.isArray(data.items)
      ? (data.items as Json[]).map((item) => FinancialInboxModel.fromJSON(item))
      : [];

    return {
      count: Number(data.count ?? items.length),
      items,
    };
  }
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default FinancialInboxModel;
