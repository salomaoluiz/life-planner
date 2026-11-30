import {
  DescriptionDictionaryEntity,
  DescriptionDictionaryEntry,
} from "@domain/entities/financial/DescriptionDictionaryEntity";

// Spec 129 FR 12-15: the list opens from 2 characters, at most 6 rows.
const MIN_QUERY = 2;
const MAX_SUGGESTIONS = 6;
// FR 13: the typo fallback only fills the list when "contains" found fewer than this, from 3 characters.
const TYPO_BELOW = 6;
const TYPO_MIN_QUERY = 3;

interface DescriptionSuggestion {
  // "similar": a typo match (shown after the exact ones, without bold).
  badge?: "similar";
  categoryColor?: string;
  categoryIcon?: string;
  // What picking applies (spec 060 FR 8-10, through `applySuggestion`).
  entry: DescriptionDictionaryEntry;
  // Owner + the normalized description: unique in the dictionary.
  id: string;
  label: string;
  // Where the typed text sits in `label` (to show it in bold); absent for a typo match.
  matchRange?: [number, number];
  type: "EXPENSE" | "INCOME";
}

function buildDescriptionSuggestions(params: {
  archivedOwnerIds: Set<string>;
  dictionary: DescriptionDictionaryEntity | undefined;
  query: string;
}): DescriptionSuggestion[] {
  const { dictionary } = params;
  const query = normalizeText(params.query.trim());

  if (!dictionary || Array.from(query).length < MIN_QUERY) {
    return [];
  }

  const startsWith: DescriptionDictionaryEntry[] = [];
  const contains: DescriptionDictionaryEntry[] = [];
  const others: DescriptionDictionaryEntry[] = [];

  for (const entry of dictionary.entries) {
    // FR 14: a stored copy can be older than an archive.
    if (params.archivedOwnerIds.has(entry.ownerId)) {
      continue;
    }

    const at = entry.key.indexOf(query);

    if (at === 0) {
      startsWith.push(entry);
    } else if (at > 0) {
      contains.push(entry);
    } else {
      others.push(entry);
    }
  }

  const exact = [...startsWith.sort(byScore), ...contains.sort(byScore)].slice(
    0,
    MAX_SUGGESTIONS,
  );
  const rows = exact.map((entry) => toSuggestion(dictionary, entry, query));

  if (exact.length >= TYPO_BELOW || Array.from(query).length < TYPO_MIN_QUERY) {
    return rows;
  }

  const queryWords = query.split(/\s+/).filter(Boolean);
  const similar = others
    .filter((entry) => isSimilar(entry.key, queryWords))
    .sort(byScore)
    .map(
      (entry): DescriptionSuggestion => ({
        ...toSuggestion(dictionary, entry, undefined),
        badge: "similar",
      }),
    );

  return [...rows, ...similar].slice(0, MAX_SUGGESTIONS);
}

// `score` desc, then the most recent use.
function byScore(a: DescriptionDictionaryEntry, b: DescriptionDictionaryEntry) {
  return b.score - a.score || b.lastUsedAt.localeCompare(a.lastUsedAt);
}

// Returns where `query` (already normalized) sits in `text`, in the indexes of the original text.
function findMatch(text: string, query: string): [number, number] | undefined {
  const positions: number[] = [];
  let normalized = "";

  Array.from(text).forEach((char, index) => {
    const part = normalizeChar(char);

    for (let i = 0; i < part.length; i += 1) {
      positions.push(index);
    }
    normalized += part;
  });

  const at = normalized.indexOf(query);

  if (at < 0) {
    return undefined;
  }

  return [positions[at], positions[at + query.length - 1] + 1];
}

// Some word of the description is one edit away from some word of the query (words of length +-1 only).
function isSimilar(key: string, queryWords: string[]) {
  const words = key.split(/\s+/);

  return queryWords.some((queryWord) =>
    words.some(
      (word) =>
        Math.abs(word.length - queryWord.length) <= 1 &&
        withinOneEdit(word, queryWord),
    ),
  );
}

// Lower case and without accents, character by character so positions map back to the original text.
function normalizeChar(char: string) {
  return char.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function normalizeText(value: string) {
  return Array.from(value).map(normalizeChar).join("");
}

function toSuggestion(
  dictionary: DescriptionDictionaryEntity,
  entry: DescriptionDictionaryEntry,
  query: string | undefined,
): DescriptionSuggestion {
  const category = dictionary.lookups.categories[entry.categoryId];

  return {
    categoryColor: category?.color,
    categoryIcon: category?.icon,
    entry,
    id: `${entry.ownerId}|${entry.key}`,
    label: entry.description,
    matchRange: query ? findMatch(entry.description, query) : undefined,
    type: entry.type,
  };
}

// Edit distance <= 1 (one substitution, insertion or deletion) in a single pass.
function withinOneEdit(a: string, b: string) {
  if (a === b) {
    return true;
  }

  let i = 0;

  while (i < a.length && i < b.length && a[i] === b[i]) {
    i += 1;
  }

  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1);
  }

  return a.length > b.length
    ? a.slice(i + 1) === b.slice(i)
    : b.slice(i + 1) === a.slice(i);
}

export type { DescriptionSuggestion };
export { buildDescriptionSuggestions, MAX_SUGGESTIONS, normalizeText };
