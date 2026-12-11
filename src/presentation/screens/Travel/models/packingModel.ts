import {
  PackingCategory,
  PackingItem,
  PackingLookups,
  PackingQuantityMode,
  PackingTemplateItem,
  PackingTraveler,
  PackingUnpackScope,
} from "@domain/entities/travel/TripPackingEntities";

import { checklistTitleKey } from "./checklistModel";
import { formatDay } from "./tripDates";

export interface PackingApplyPreview {
  categories: {
    count: number;
    first: string[];
    more: number;
    name: string;
  }[];
  created: number;
  skipped: number;
}

export interface PackingCategoryView {
  items: PackingItem[];
  key: string;
  name: string;
  packed: number;
  preset?: string;
  total: number;
}

// "all" | "shared" | "toBuy" or the id of a traveler ("My bag" is resolved to the traveler of the user).
export type PackingPerson = string;

export type PackingTab = "all" | "missing" | "packed";

// The keys the apply modal gives to what is picked.
const PRESET_PREFIX = "preset:";
const TEMPLATE_PREFIX = "template:";
const PREVIEW_NAMES = 4;

// Spec 156 FR 10: the effective quantity of an item against the trip length (computed, never stored).
function effectiveOf(
  fields: Pick<PackingItem, "quantity" | "quantityMax" | "quantityMode">,
  days: number,
): number | undefined {
  if (fields.quantity === undefined) {
    return undefined;
  }
  if (fields.quantityMode === PackingQuantityMode.FIXED) {
    return fields.quantity;
  }
  if (fields.quantityMode !== PackingQuantityMode.PER_DAY) {
    return undefined;
  }

  const total = fields.quantity * days;

  return fields.quantityMax === undefined
    ? total
    : Math.min(total, fields.quantityMax);
}

// Spec 156 FR 23: the rows of a tab and a person; a category with nothing in the filter is hidden, and its "d of t"
// always counts the whole category.
function groupPacking(
  items: PackingItem[],
  categories: PackingCategory[],
  tab: PackingTab,
  person: PackingPerson,
): PackingCategoryView[] {
  return categories.flatMap((category) => {
    const own = items.filter((item) => item.categoryKey === category.key);
    const rows = own.filter(
      (item) => matchesTab(item, tab) && matchesPerson(item, person),
    );

    if (rows.length === 0) {
      return [];
    }

    return [
      {
        items: rows,
        key: category.key,
        name: own[0]?.category ?? category.name,
        packed: own.filter((item) => !!item.packedAt).length,
        preset: category.preset,
        total: own.length,
      },
    ];
  });
}

function matchesPerson(item: PackingItem, person: PackingPerson): boolean {
  switch (person) {
    case "all":
      return true;
    case "shared":
      return !item.travelerId;
    case "toBuy":
      return item.toBuy;
    default:
      return item.travelerId === person;
  }
}

function matchesTab(item: PackingItem, tab: PackingTab): boolean {
  if (tab === "all") {
    return true;
  }

  return tab === "packed" ? !!item.packedAt : !item.packedAt;
}

// FR 24: "Packed by <name> · <date>" (the name is the user's own for "you").
function packedByText(
  item: Pick<PackingItem, "packedAt" | "packedBy">,
  lookups: PackingLookups | undefined,
  userId: string | undefined,
  today: string,
  languageTag: string,
): { key: "packedBy" | "packedByYou"; params: Record<string, string> } {
  const date = item.packedAt
    ? formatDay(item.packedAt.slice(0, 10), languageTag, today)
    : "";

  if (item.packedBy && item.packedBy === userId) {
    return { key: "packedByYou", params: { date } };
  }

  return {
    key: "packedBy",
    params: {
      date,
      name:
        lookups?.users.find((user) => user.id === item.packedBy)?.name ?? "",
    },
  };
}

// How many packed items the repack will untick.
function packedInScope(items: PackingItem[], person: PackingPerson): number {
  const { scope, travelerId } = unpackScopeOf(person);

  return items.filter(
    (item) =>
      !!item.packedAt &&
      (scope === "ALL" ||
        (scope === "SHARED"
          ? !item.travelerId
          : item.travelerId === travelerId)),
  ).length;
}

// Spec 156 section 8: what "Apply" will create, with the same duplicate rule as the server (the server answer is the
// truth). `target` is the chosen traveler (none = shared); "one for each traveler" items become one per traveler.
function previewApply(
  sources: PackingTemplateItem[][],
  travelers: { id: string }[],
  existing: PackingItem[],
  target: string | undefined,
): PackingApplyPreview {
  const seen = new Set(
    existing.map(
      (item) =>
        `${checklistTitleKey(item.name)}|${item.categoryKey}|${item.travelerId ?? ""}`,
    ),
  );
  const byCategory = new Map<string, string[]>();
  let skipped = 0;
  let created = 0;

  for (const entry of sources.flat()) {
    const owners = entry.perTraveler
      ? travelers.map((traveler) => traveler.id)
      : [target ?? ""];

    for (const owner of owners) {
      const key = `${checklistTitleKey(entry.name)}|${checklistTitleKey(entry.category)}|${owner}`;

      if (seen.has(key)) {
        skipped += 1;
        continue;
      }

      seen.add(key);
      created += 1;

      const names = byCategory.get(entry.category) ?? [];

      names.push(entry.name);
      byCategory.set(entry.category, names);
    }
  }

  return {
    categories: [...byCategory.entries()].map(([name, names]) => ({
      count: names.length,
      first: names.slice(0, PREVIEW_NAMES),
      more: Math.max(0, names.length - PREVIEW_NAMES),
      name,
    })),
    created,
    skipped,
  };
}

function tabCount(
  items: PackingItem[],
  tab: PackingTab,
  person: PackingPerson,
): number {
  return items.filter(
    (item) => matchesTab(item, tab) && matchesPerson(item, person),
  ).length;
}

// FR 13: the scope an "Repack for the return" sends for the current person filter.
function unpackScopeOf(person: PackingPerson): {
  scope: PackingUnpackScope;
  travelerId?: string;
} {
  if (person === "all" || person === "toBuy") {
    return { scope: "ALL" };
  }

  return person === "shared"
    ? { scope: "SHARED" }
    : { scope: "TRAVELER", travelerId: person };
}

// "<whose>" of the row: a traveler name or nothing for a shared item (the view says "Shared").
function whoseOf(
  item: Pick<PackingItem, "travelerId">,
  lookups: PackingLookups | undefined,
): PackingTraveler | undefined {
  return lookups?.travelers.find((traveler) => traveler.id === item.travelerId);
}

// FR 12: the optimistic tick (`true`) or untick (`false`) of the rows the user just changed.
function withPackedOverlay(
  items: PackingItem[],
  overlay: Record<string, boolean>,
  userId: string | undefined,
): PackingItem[] {
  return items.map((item) => {
    const packed = overlay[item.id];

    if (packed === undefined) {
      return item;
    }

    return packed
      ? {
          ...item,
          packedAt: item.packedAt ?? new Date().toISOString(),
          packedBy: item.packedBy ?? userId,
        }
      : { ...item, packedAt: undefined, packedBy: undefined };
  });
}

export {
  effectiveOf,
  groupPacking,
  matchesPerson,
  packedByText,
  packedInScope,
  PRESET_PREFIX,
  previewApply,
  tabCount,
  TEMPLATE_PREFIX,
  unpackScopeOf,
  whoseOf,
  withPackedOverlay,
};
