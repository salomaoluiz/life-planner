import {
  DescriptionDictionaryEntity,
  normalizeDescription,
} from "@domain/entities/financial/DescriptionDictionaryEntity";

import { buildDescriptionSuggestions } from "../models/descriptionSuggestions";

const MAX_RATIO = 6;
// One keystroke over the whole dictionary (1,000 entries, spec 129 §11) must stay far below a frame.
const MAX_KEYSTROKE_MS = 16;

// The global jest setup installs fake timers: a benchmark needs the real clock.
beforeAll(() => {
  jest.useRealTimers();
});

// The best of several runs after a warm-up (see transactionList.bench): pauses of the machine only add time.
// Each sample runs the task many times: a call is far below the 1 ms clock of the test environment.
const RUNS_PER_SAMPLE = 200;

function bestMs(task: () => void, repeats = 9) {
  function run() {
    for (let index = 0; index < RUNS_PER_SAMPLE; index += 1) {
      task();
    }
  }

  run();
  const samples = Array.from({ length: repeats }, () => {
    const start = performance.now();

    run();

    return (performance.now() - start) / RUNS_PER_SAMPLE;
  });

  return Math.max(Math.min(...samples), 0.001);
}

function makeDictionary(count: number): DescriptionDictionaryEntity {
  return {
    entries: Array.from({ length: count }, (_, index) => {
      const description = `Merchant ${index} ${index % 7 === 0 ? "Uber" : "Store"} ${index % 13}`;

      return {
        accountId: "acc-1",
        amounts: [],
        categoryId: "cat-1",
        count: 1 + (index % 9),
        currency: "BRL",
        description,
        key: normalizeDescription(description),
        lastUsedAt: `2026-${String((index % 11) + 1).padStart(2, "0")}-15`,
        ownerId: index % 2 === 0 ? "owner-1" : "owner-2",
        score: (index % 50) / 10,
        tagIds: [],
        type: "EXPENSE" as const,
      };
    }),
    lookups: { accounts: {}, cards: {}, categories: {}, tags: {} },
    version: 1,
  };
}

function run(dictionary: DescriptionDictionaryEntity, query: string) {
  return buildDescriptionSuggestions({
    archivedOwnerIds: new Set(),
    dictionary,
    query,
  });
}

it("SHOULD filter 1,000 entries within one frame per keystroke (contains)", () => {
  const dictionary = makeDictionary(1000);
  const ms = bestMs(() => run(dictionary, "ube"));

  if (process.env.PERF_REPORT) {
    process.stdout.write(`suggestions 1k contains ${ms.toFixed(2)} ms\n`);
  }
  expect(run(dictionary, "ube").length).toBeGreaterThan(0);
  expect(ms).toBeLessThan(MAX_KEYSTROKE_MS);
});

// Spec 129 FR 13: when this goes over the budget the typo fallback is removed and only "contains" ships.
it("SHOULD filter 1,000 entries within one frame WHEN the typo fallback runs", () => {
  const dictionary = makeDictionary(1000);
  const ms = bestMs(() => run(dictionary, "ubr"));

  if (process.env.PERF_REPORT) {
    process.stdout.write(`suggestions 1k typo ${ms.toFixed(2)} ms\n`);
  }
  expect(run(dictionary, "ubr").some((item) => item.badge === "similar")).toBe(
    true,
  );
  expect(ms).toBeLessThan(MAX_KEYSTROKE_MS);
});

it("SHOULD scale with a ratio below 6 from 250 to 1,000 entries", () => {
  const small = makeDictionary(250);
  const large = makeDictionary(1000);
  const ratio =
    bestMs(() => run(large, "ubr")) / bestMs(() => run(small, "ubr"));

  expect(ratio).toBeLessThan(MAX_RATIO);
});
