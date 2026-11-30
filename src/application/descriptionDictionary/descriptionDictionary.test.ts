import { useCases } from "@application/useCases";
import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";

import {
  clearDescriptionDictionary,
  loadDescriptionDictionary,
  recordSavedTransaction,
} from "./index";
import descriptionDictionaryStore from "./store";
import { SavedTransactionInput, upsertSavedTransaction } from "./upsert";

jest.mock("@application/useCases", () => ({
  useCases: {
    clearFinancialDescriptionDictionaryUseCase: { execute: jest.fn() },
    getFinancialDescriptionDictionaryUseCase: { execute: jest.fn() },
    saveFinancialDescriptionDictionaryUseCase: { execute: jest.fn() },
  },
}));

const getUseCase = jest.mocked(
  useCases.getFinancialDescriptionDictionaryUseCase,
);
const saveUseCase = jest.mocked(
  useCases.saveFinancialDescriptionDictionaryUseCase,
);
const clearUseCase = jest.mocked(
  useCases.clearFinancialDescriptionDictionaryUseCase,
);
const empty = { accounts: {}, cards: {}, categories: {}, tags: {} };

function dictionary(
  entries: DescriptionDictionaryEntity["entries"] = [],
): DescriptionDictionaryEntity {
  return { entries, lookups: empty, version: 1 };
}

function saved(
  over: Partial<SavedTransactionInput> = {},
): SavedTransactionInput {
  return {
    accountId: "acc-1",
    amount: 5590,
    categoryId: "cat-1",
    currency: "BRL",
    description: "  Netflix ",
    ownerId: "user-1",
    tagIds: [],
    type: "EXPENSE",
    ...over,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  descriptionDictionaryStore.clear();
});

describe("upsertSavedTransaction", () => {
  it("SHOULD create the entry of a new description", () => {
    const result = upsertSavedTransaction(dictionary(), saved(), "2026-11-30");

    expect(result.entries).toEqual([
      expect.objectContaining({
        amounts: [5590],
        count: 1,
        description: "Netflix",
        fixedAmount: undefined,
        key: "netflix",
        lastUsedAt: "2026-11-30",
        score: 1,
      }),
    ]);
  });

  it("SHOULD bump the entry of the same owner and description and replace its template", () => {
    const first = upsertSavedTransaction(dictionary(), saved(), "2026-11-01");
    const second = upsertSavedTransaction(
      first,
      saved({ accountId: "acc-2", description: "NETFLIX", tagIds: ["t"] }),
      "2026-11-30",
    );

    expect(second.entries).toHaveLength(1);
    expect(second.entries[0]).toMatchObject({
      accountId: "acc-2",
      count: 2,
      description: "NETFLIX",
      lastUsedAt: "2026-11-30",
      score: 2,
      tagIds: ["t"],
    });
  });

  it("SHOULD keep one entry per owner", () => {
    const first = upsertSavedTransaction(dictionary(), saved(), "2026-11-01");
    const second = upsertSavedTransaction(
      first,
      saved({ ownerId: "family-1" }),
      "2026-11-02",
    );

    expect(second.entries).toHaveLength(2);
  });

  it("SHOULD set the fixed amount after 3 equal amounts and clear it on a different one", () => {
    let current = dictionary();

    for (const day of ["01", "02", "03"]) {
      current = upsertSavedTransaction(current, saved(), `2026-11-${day}`);
    }
    expect(current.entries[0].fixedAmount).toBe(5590);

    current = upsertSavedTransaction(
      current,
      saved({ amount: 6000 }),
      "2026-11-04",
    );
    expect(current.entries[0].fixedAmount).toBeUndefined();
    expect(current.entries[0].amounts).toEqual([6000, 5590, 5590]);
  });

  it("SHOULD start the amounts over WHEN the currency changes", () => {
    const first = upsertSavedTransaction(dictionary(), saved(), "2026-11-01");
    const second = upsertSavedTransaction(
      first,
      saved({ currency: "USD" }),
      "2026-11-02",
    );

    expect(second.entries[0].amounts).toEqual([5590]);
  });

  it("SHOULD merge the lookups the saved template references", () => {
    const result = upsertSavedTransaction(
      dictionary(),
      saved({
        lookups: {
          categories: {
            "cat-1": {
              color: "#fff",
              icon: "film",
              name: "Streaming",
              scope: ["user-1"],
              status: "ACTIVE",
              type: "EXPENSE",
            },
          },
        },
      }),
      "2026-11-30",
    );

    expect(result.lookups.categories["cat-1"].name).toBe("Streaming");
  });
});

describe("loadDescriptionDictionary", () => {
  it("SHOULD put the stored copy in memory, then the revalidated one", async () => {
    const stored = dictionary();
    const fresh = dictionary([{ key: "x" } as never]);

    getUseCase.execute
      .mockResolvedValueOnce(stored)
      .mockResolvedValueOnce(fresh);

    await loadDescriptionDictionary("user-1", { revalidate: true });

    expect(getUseCase.execute).toHaveBeenNthCalledWith(1, {
      revalidate: false,
      userId: "user-1",
    });
    expect(getUseCase.execute).toHaveBeenNthCalledWith(2, {
      revalidate: true,
      userId: "user-1",
    });
    expect(descriptionDictionaryStore.get()).toBe(fresh);
    expect(descriptionDictionaryStore.getUserId()).toBe("user-1");
  });

  it("SHOULD NOT revalidate WHEN not asked", async () => {
    getUseCase.execute.mockResolvedValueOnce(dictionary());

    await loadDescriptionDictionary("user-1", { revalidate: false });

    expect(getUseCase.execute).toHaveBeenCalledTimes(1);
  });

  it("SHOULD never throw WHEN reading fails", async () => {
    getUseCase.execute.mockRejectedValueOnce(new Error("boom"));

    await expect(
      loadDescriptionDictionary("user-1", { revalidate: true }),
    ).resolves.toBeUndefined();
    expect(descriptionDictionaryStore.get()).toBeUndefined();
  });
});

describe("recordSavedTransaction", () => {
  it("SHOULD upsert in memory and persist", async () => {
    descriptionDictionaryStore.set(dictionary(), "user-1");

    await recordSavedTransaction(saved());

    expect(descriptionDictionaryStore.get()?.entries).toHaveLength(1);
    expect(saveUseCase.execute).toHaveBeenCalledWith({
      dictionary: descriptionDictionaryStore.get(),
      userId: "user-1",
    });
  });

  it("SHOULD do nothing WHEN no dictionary is loaded (first use)", async () => {
    await recordSavedTransaction(saved());

    expect(saveUseCase.execute).not.toHaveBeenCalled();
  });

  it("SHOULD keep the in-memory update WHEN persisting fails", async () => {
    descriptionDictionaryStore.set(dictionary(), "user-1");
    saveUseCase.execute.mockRejectedValueOnce(new Error("disk"));

    await recordSavedTransaction(saved());

    expect(descriptionDictionaryStore.get()?.entries).toHaveLength(1);
  });
});

describe("clearDescriptionDictionary", () => {
  it("SHOULD delete the stored copy and the in-memory one", async () => {
    descriptionDictionaryStore.set(dictionary(), "user-1");

    await clearDescriptionDictionary();

    expect(clearUseCase.execute).toHaveBeenCalledWith({ userId: "user-1" });
    expect(descriptionDictionaryStore.get()).toBeUndefined();
  });

  it("SHOULD only clear memory WHEN no user is known", async () => {
    await clearDescriptionDictionary();

    expect(clearUseCase.execute).not.toHaveBeenCalled();
  });
});

describe("store", () => {
  it("SHOULD notify subscribers until they unsubscribe", () => {
    const listener = jest.fn();
    const unsubscribe = descriptionDictionaryStore.subscribe(listener);

    descriptionDictionaryStore.set(dictionary(), "user-1");
    unsubscribe();
    descriptionDictionaryStore.set(undefined);

    expect(listener).toHaveBeenCalledTimes(1);
  });
});
