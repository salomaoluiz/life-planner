import { useSyncExternalStore } from "react";

import { useCases } from "@application/useCases";
import { DescriptionDictionaryEntity } from "@domain/entities/financial/DescriptionDictionaryEntity";

import { buildSavedLookups } from "./lookups";
import descriptionDictionaryStore from "./store";
import { SavedTransactionInput, upsertSavedTransaction } from "./upsert";

// FR 21: logout and account deletion delete the stored copy of the user and the in-memory one.
async function clearDescriptionDictionary() {
  const userId = descriptionDictionaryStore.getUserId();

  descriptionDictionaryStore.clear();
  if (userId) {
    await useCases.clearFinancialDescriptionDictionaryUseCase.execute({
      userId,
    });
  }
}

// Reads the copy stored on the device into memory and, when asked, revalidates it in the background (FR 10).
// Never throws: a failed revalidation keeps what is stored.
async function loadDescriptionDictionary(
  userId: string,
  options: { revalidate: boolean },
) {
  try {
    const stored =
      await useCases.getFinancialDescriptionDictionaryUseCase.execute({
        revalidate: false,
        userId,
      });

    if (stored && !descriptionDictionaryStore.get()) {
      descriptionDictionaryStore.set(stored, userId);
    }
    if (options.revalidate) {
      const fresh =
        await useCases.getFinancialDescriptionDictionaryUseCase.execute({
          revalidate: true,
          userId,
        });

      if (fresh) {
        descriptionDictionaryStore.set(fresh, userId);
      }
    }
  } catch {
    // Suggestions are a convenience: nothing to show for a dictionary that could not be read.
  }
}

// FR 11: the local upsert right after a create.
async function recordSavedTransaction(input: SavedTransactionInput) {
  const userId = descriptionDictionaryStore.getUserId();
  const dictionary = descriptionDictionaryStore.get();

  if (!userId || !dictionary) {
    return;
  }

  const next = upsertSavedTransaction(dictionary, input, today());

  descriptionDictionaryStore.set(next, userId);
  try {
    await useCases.saveFinancialDescriptionDictionaryUseCase.execute({
      dictionary: next,
      userId,
    });
  } catch {
    // The in-memory copy already has it; the next revalidation brings the server's truth.
  }
}

// FR 10: opening the new-transaction modal revalidates again (a cheap 304); the UI never waits for it.
async function revalidateDescriptionDictionary() {
  const userId = descriptionDictionaryStore.getUserId();

  if (userId) {
    await loadDescriptionDictionary(userId, { revalidate: true });
  }
}

// The device calendar date, as YYYY-MM-DD.
function today(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${now.getFullYear()}-${month}-${day}`;
}

function useDescriptionDictionary(): DescriptionDictionaryEntity | undefined {
  return useSyncExternalStore(
    descriptionDictionaryStore.subscribe,
    descriptionDictionaryStore.get,
  );
}

export {
  buildSavedLookups,
  clearDescriptionDictionary,
  loadDescriptionDictionary,
  recordSavedTransaction,
  revalidateDescriptionDictionary,
  useDescriptionDictionary,
};
export type { SavedTransactionInput };
