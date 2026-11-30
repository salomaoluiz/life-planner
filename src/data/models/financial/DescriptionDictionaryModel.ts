import {
  DESCRIPTION_DICTIONARY_VERSION,
  DescriptionDictionaryCategory,
  DescriptionDictionaryEntity,
  DescriptionDictionaryEntry,
  DescriptionDictionarySource,
  normalizeDescription,
} from "@domain/entities/financial/DescriptionDictionaryEntity";

type Json = Record<string, unknown>;

// API shape of `GET /v1/finance/transactions/description-dictionary` (spec 129 FR 6, short keys).
class DescriptionDictionaryModel {
  static fromJSON(data: Json): DescriptionDictionaryEntity {
    const lookups = (data.lookups ?? {}) as Json;

    return {
      entries: list(data.entries).map(entry),
      lookups: {
        accounts: record(lookups.accounts, source),
        cards: record(lookups.cards, source),
        categories: record(lookups.categories, category),
        tags: record(lookups.tags, (tag) => ({ name: String(tag.name ?? "") })),
      },
      version: Number(data.version ?? DESCRIPTION_DICTIONARY_VERSION),
    };
  }
}

function category(data: Json): DescriptionDictionaryCategory {
  return {
    color: String(data.color ?? ""),
    icon: String(data.icon ?? ""),
    name: String(data.name ?? ""),
    scope: (data.scope as string[] | undefined) ?? [],
    status: String(data.status ?? "ACTIVE"),
    type: data.type as "EXPENSE" | "INCOME",
  };
}

function entry(data: Json): DescriptionDictionaryEntry {
  const fixedAmount = data.f as number | undefined;
  const description = String(data.d ?? "");

  return {
    accountId: (data.a as string | undefined) ?? undefined,
    amounts:
      fixedAmount === undefined ? [] : [fixedAmount, fixedAmount, fixedAmount],
    categoryId: String(data.k ?? ""),
    count: Number(data.n ?? 0),
    creditCardId: (data.c as string | undefined) ?? undefined,
    currency: String(data.cur ?? "BRL"),
    description,
    fixedAmount: fixedAmount ?? undefined,
    key: normalizeDescription(description),
    lastUsedAt: String(data.u ?? ""),
    ownerId: String(data.o ?? ""),
    score: Number(data.s ?? 0),
    tagIds: (data.g as string[] | undefined) ?? [],
    type: data.t as "EXPENSE" | "INCOME",
  };
}

function list(value: unknown): Json[] {
  return Array.isArray(value) ? (value as Json[]) : [];
}

function record<T>(value: unknown, map: (item: Json) => T): Record<string, T> {
  return Object.fromEntries(
    Object.entries((value ?? {}) as Record<string, Json>).map(([id, item]) => [
      id,
      map(item),
    ]),
  );
}

function source(data: Json): DescriptionDictionarySource {
  return {
    currency: String(data.currency ?? "BRL"),
    name: String(data.name ?? ""),
    ownerId: String(data.ownerId ?? ""),
    status: String(data.status ?? "ACTIVE"),
  };
}

export default DescriptionDictionaryModel;
