import {
  DescriptionDictionaryCategory,
  DescriptionDictionaryEntity,
  DescriptionDictionaryEntry,
  DescriptionDictionaryLookups,
  DescriptionDictionarySource,
  normalizeDescription,
} from "@domain/entities/financial/DescriptionDictionaryEntity";

const FIXED_AMOUNT_USES = 3;

// What a saved transaction tells the dictionary (spec 129 FR 11).
export interface SavedTransactionInput {
  accountId?: string;
  // Cents, as saved.
  amount: number;
  categoryId: string;
  creditCardId?: string;
  currency: string;
  description: string;
  // Entities the new template references that the dictionary may not know yet (icon, name...).
  lookups?: {
    accounts?: Record<string, DescriptionDictionarySource>;
    cards?: Record<string, DescriptionDictionarySource>;
    categories?: Record<string, DescriptionDictionaryCategory>;
    tags?: Record<string, { name: string }>;
  };
  ownerId: string;
  tagIds: string[];
  type: "EXPENSE" | "INCOME";
}

function mergeLookups(
  lookups: DescriptionDictionaryLookups,
  extra: SavedTransactionInput["lookups"],
): DescriptionDictionaryLookups {
  return {
    accounts: { ...lookups.accounts, ...extra?.accounts },
    cards: { ...lookups.cards, ...extra?.cards },
    categories: { ...lookups.categories, ...extra?.categories },
    tags: { ...lookups.tags, ...extra?.tags },
  };
}

// Adds the use to the entry of the same owner + description (or creates it): `count + 1`, `lastUsedAt`, `score`
// bumped by one fresh use, template replaced by the saved transaction and `fixedAmount` recomputed from the last
// three amounts kept on the device. The next revalidation brings the server's truth.
function upsertSavedTransaction(
  dictionary: DescriptionDictionaryEntity,
  input: SavedTransactionInput,
  today: string,
): DescriptionDictionaryEntity {
  const key = normalizeDescription(input.description);
  const previous = dictionary.entries.find(
    (entry) => entry.key === key && entry.ownerId === input.ownerId,
  );
  // Another currency starts the amounts over: "same amount" needs the same currency.
  const kept =
    previous && previous.currency === input.currency ? previous.amounts : [];
  const amounts = [input.amount, ...kept].slice(0, FIXED_AMOUNT_USES);
  const fixed =
    amounts.length === FIXED_AMOUNT_USES &&
    amounts.every((amount) => amount === amounts[0])
      ? amounts[0]
      : undefined;
  const entry: DescriptionDictionaryEntry = {
    accountId: input.accountId,
    amounts,
    categoryId: input.categoryId,
    count: (previous?.count ?? 0) + 1,
    creditCardId: input.creditCardId,
    currency: input.currency,
    description: input.description.trim(),
    fixedAmount: fixed,
    key,
    lastUsedAt: today,
    ownerId: input.ownerId,
    score: (previous?.score ?? 0) + 1,
    tagIds: input.tagIds,
    type: input.type,
  };

  return {
    ...dictionary,
    entries: [
      entry,
      ...dictionary.entries.filter((candidate) => candidate !== previous),
    ],
    lookups: mergeLookups(dictionary.lookups, input.lookups),
  };
}

export { upsertSavedTransaction };
