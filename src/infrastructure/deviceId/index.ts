import { asyncStorage, StorageKeys } from "@infrastructure/storage";
import { uuidv4 } from "@infrastructure/uuid";

let memoryId: string | undefined;

// Spec 138 FR 8: a random id per install or browser, sent as `X-Device-Id` by the purchase closing requests so the
// same user's other device can tell that the closing lock moved. Never tied to a person, never logged.
function getDeviceId(): string {
  if (memoryId) {
    return memoryId;
  }

  const stored = asyncStorage.getString(StorageKeys.string.DEVICE_ID);

  if (stored) {
    memoryId = stored;

    return stored;
  }

  memoryId = uuidv4();
  asyncStorage.setString(StorageKeys.string.DEVICE_ID, memoryId);

  return memoryId;
}

export { getDeviceId };
