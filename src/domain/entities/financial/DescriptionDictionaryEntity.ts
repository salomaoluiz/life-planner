// Spec 129: the per-user dictionary of the last 12 months of descriptions, built by the API and kept on the device.
export interface DescriptionDictionaryEntity {
  entries: DescriptionDictionaryEntry[];
  lookups: DescriptionDictionaryLookups;
  // Payload format; a stored copy with another version is discarded.
  version: number;
}

export interface DescriptionDictionaryEntry {
  accountId?: string;
  // The last (up to 3) amounts in cents, newest first. Seeded from `fixedAmount`; kept locally after each save.
  amounts: number[];
  categoryId: string;
  count: number;
  creditCardId?: string;
  currency: string;
  // The template's original text.
  description: string;
  // Set when the last 3 uses had the same amount (cents) and currency.
  fixedAmount?: number;
  // `normalizeDescription(description)`, computed once when the dictionary loads.
  key: string;
  // YYYY-MM-DD
  lastUsedAt: string;
  ownerId: string;
  score: number;
  tagIds: string[];
  type: "EXPENSE" | "INCOME";
}

export interface DescriptionDictionaryLookups {
  accounts: Record<string, DescriptionDictionarySource>;
  cards: Record<string, DescriptionDictionarySource>;
  categories: Record<string, DescriptionDictionaryCategory>;
  tags: Record<string, { name: string }>;
}

export const DESCRIPTION_DICTIONARY_VERSION = 1;

interface DescriptionDictionaryCategory {
  color: string;
  icon: string;
  name: string;
  // Owner ids the category is usable in.
  scope: string[];
  status: string;
  type: "EXPENSE" | "INCOME";
}

interface DescriptionDictionarySource {
  currency: string;
  name: string;
  ownerId: string;
  status: string;
}
// Lower case, without accents, trimmed: the grouping and matching key of a description.
export function normalizeDescription(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

export type { DescriptionDictionaryCategory, DescriptionDictionarySource };
