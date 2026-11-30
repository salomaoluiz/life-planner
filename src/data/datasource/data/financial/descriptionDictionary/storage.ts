import { StoredDescriptionDictionary } from "@data/repositories/repos/financial/descriptionDictionary/descriptionDictionaryDatasource";
import { asyncStorage } from "@infrastructure/storage";

// Spec 129 FR 9: one key per user, private data deleted on logout and account deletion.
const KEY_PREFIX = "finance.descriptionDictionary.";

function deleteStored(userId: string) {
  asyncStorage.deleteItem(`${KEY_PREFIX}${userId}`);
}

// A missing, unreadable or malformed copy is the same as none: the next revalidation downloads it again.
function readStored(userId: string): StoredDescriptionDictionary | undefined {
  const raw = asyncStorage.getString(`${KEY_PREFIX}${userId}`);

  if (!raw) {
    return undefined;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<StoredDescriptionDictionary>;

    return parsed && parsed.payload && Array.isArray(parsed.payload.entries)
      ? (parsed as StoredDescriptionDictionary)
      : undefined;
  } catch {
    return undefined;
  }
}

function writeStored(userId: string, stored: StoredDescriptionDictionary) {
  asyncStorage.setString(`${KEY_PREFIX}${userId}`, JSON.stringify(stored));
}

export { deleteStored, readStored, writeStored };
