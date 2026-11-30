import {
  DescriptionDictionaryEntity,
  DescriptionDictionaryEntry,
  normalizeDescription,
} from "@domain/entities/financial/DescriptionDictionaryEntity";

import { buildDescriptionSuggestions } from "./descriptionSuggestions";

function dictionary(
  entries: DescriptionDictionaryEntry[],
): DescriptionDictionaryEntity {
  return {
    entries,
    lookups: {
      accounts: {},
      cards: {},
      categories: {
        "cat-1": {
          color: "#3B82F6",
          icon: "car",
          name: "Transport",
          scope: ["user-id"],
          status: "ACTIVE",
          type: "EXPENSE",
        },
      },
      tags: {},
    },
    version: 1,
  };
}

function entry(
  description: string,
  over: Partial<DescriptionDictionaryEntry> = {},
): DescriptionDictionaryEntry {
  return {
    accountId: "acc-1",
    amounts: [],
    categoryId: "cat-1",
    count: 1,
    currency: "BRL",
    description,
    key: normalizeDescription(description),
    lastUsedAt: "2026-11-01",
    ownerId: "user-id",
    score: 1,
    tagIds: [],
    type: "EXPENSE",
    ...over,
  };
}

function run(
  entries: DescriptionDictionaryEntry[],
  query: string,
  archived: string[] = [],
) {
  return buildDescriptionSuggestions({
    archivedOwnerIds: new Set(archived),
    dictionary: dictionary(entries),
    query,
  });
}

describe("buildDescriptionSuggestions", () => {
  it("SHOULD return nothing under 2 characters (after trim) or without a dictionary", () => {
    expect(run([entry("Uber")], "u")).toEqual([]);
    expect(run([entry("Uber")], " u ")).toEqual([]);
    expect(
      buildDescriptionSuggestions({
        archivedOwnerIds: new Set(),
        dictionary: undefined,
        query: "ub",
      }),
    ).toEqual([]);
  });

  it("SHOULD put descriptions that start with the query first AND mark the match", () => {
    const result = run(
      [entry("Reembolso Uber", { score: 9 }), entry("Uber", { score: 1 })],
      "ub",
    );

    expect(result.map((item) => item.label)).toEqual([
      "Uber",
      "Reembolso Uber",
    ]);
    expect(result[0].matchRange).toEqual([0, 2]);
    expect(result[1].matchRange).toEqual([10, 12]);
    expect(result[0].categoryIcon).toBe("car");
    expect(result[0].categoryColor).toBe("#3B82F6");
  });

  it("SHOULD order each group by score, then by the most recent use", () => {
    const result = run(
      [
        entry("Uber A", { lastUsedAt: "2026-10-01", score: 2 }),
        entry("Uber B", { lastUsedAt: "2026-11-01", score: 2 }),
        entry("Uber C", { score: 5 }),
      ],
      "uber",
    );

    expect(result.map((item) => item.label)).toEqual([
      "Uber C",
      "Uber B",
      "Uber A",
    ]);
  });

  it("SHOULD ignore case and accents in the text AND keep the original accents in the match range", () => {
    const [first] = run([entry("Café da manhã")], "CAFE");

    expect(first.label).toBe("Café da manhã");
    expect(first.matchRange).toEqual([0, 4]);
  });

  it("SHOULD skip archived owners", () => {
    expect(
      run([entry("Uber", { ownerId: "family-1" })], "ub", ["family-1"]),
    ).toEqual([]);
  });

  it("SHOULD give the same description of two owners two rows", () => {
    const result = run(
      [entry("Uber"), entry("Uber", { ownerId: "family-1" })],
      "ub",
    );

    expect(result).toHaveLength(2);
    expect(new Set(result.map((item) => item.id)).size).toBe(2);
  });

  it("SHOULD list at most 6 rows", () => {
    const entries = Array.from({ length: 9 }, (_, i) => entry(`Uber ${i}`));

    expect(run(entries, "ub")).toHaveLength(6);
  });

  it("SHOULD give a neutral tile WHEN the category is gone", () => {
    const [first] = run([entry("Uber", { categoryId: "gone" })], "ub");

    expect(first.categoryIcon).toBeUndefined();
    expect(first.categoryColor).toBeUndefined();
  });

  describe("typo fallback (FR 13)", () => {
    it("SHOULD find Uber for ubr, marked similar AND without a match range", () => {
      const [first] = run([entry("Uber")], "ubr");

      expect(first.label).toBe("Uber");
      expect(first.badge).toBe("similar");
      expect(first.matchRange).toBeUndefined();
    });

    it("SHOULD come after the exact matches", () => {
      const result = run([entry("Uber"), entry("Ubrx", { score: 0 })], "ubr");

      expect(result.map((item) => item.label)).toEqual(["Ubrx", "Uber"]);
      expect(result[0].badge).toBeUndefined();
    });

    it("SHOULD NOT run under 3 characters", () => {
      expect(run([entry("Uber")], "ur")).toEqual([]);
    });

    it("SHOULD NOT compare words whose length differs by more than 1", () => {
      expect(run([entry("Uberlandia")], "ubr")).toEqual([]);
    });

    it("SHOULD NOT run WHEN there are 6 exact matches", () => {
      const entries = [
        ...Array.from({ length: 6 }, (_, i) => entry(`Ubr ${i}`)),
        entry("Uber"),
      ];
      const result = run(entries, "ubr");

      expect(result).toHaveLength(6);
      expect(result.every((item) => item.badge === undefined)).toBe(true);
    });

    it.each([
      ["uber", "ubr"],
      ["ubr", "uber"],
      ["uber", "ubar"],
    ])("SHOULD accept one edit between %s and %s", (word, typed) => {
      expect(run([entry(word)], typed).map((item) => item.label)).toEqual([
        word,
      ]);
    });

    it("SHOULD reject two edits", () => {
      expect(run([entry("Uber")], "abr")).toEqual([]);
    });
  });
});
