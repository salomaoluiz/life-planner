import { PendingDeliveryAck } from "@domain/entities/notification/NotificationEntity";

// Spec 131 FR 11, 12: the IndexedDB database the service worker (`public/sw.js`) also uses. Same names and key paths: the
// worker keeps the confirmations it could not send in `pendingAcks`, and reads the API address from `config`.
const DB_NAME = "life-planner-sw";
const PENDING_STORE = "pendingAcks";
const CONFIG_STORE = "config";
const PENDING_TTL_MS = 7 * 24 * 3_600_000;

interface PendingRow extends PendingDeliveryAck {
  storedAt: number;
}

async function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(PENDING_STORE)) {
        db.createObjectStore(PENDING_STORE, { keyPath: "deliveryId" });
      }
      if (!db.objectStoreNames.contains(CONFIG_STORE)) {
        db.createObjectStore(CONFIG_STORE, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// The confirmations the worker kept (not older than 7 days), oldest first, at most 50 (the worker already caps the store).
async function readPendingAcks(
  now = Date.now(),
): Promise<PendingDeliveryAck[]> {
  const rows = await withStore<PendingRow[]>(
    PENDING_STORE,
    "readonly",
    (store) => store.getAll(),
  );

  return rows
    .filter((row) => now - row.storedAt < PENDING_TTL_MS)
    .sort((a, b) => a.storedAt - b.storedAt)
    .map(({ ackToken, deliveryId, receivedAt }) => ({
      ackToken,
      deliveryId,
      receivedAt,
    }));
}

async function removePendingAcks(ids: string[]): Promise<void> {
  await Promise.all(
    ids.map(async (id) =>
      withStore(PENDING_STORE, "readwrite", (store) => store.delete(id)),
    ),
  );
}

async function withStore<T>(
  name: string,
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();

  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(name, mode);
    const request = work(transaction.objectStore(name));

    transaction.oncomplete = () => {
      db.close();
      resolve(request.result);
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function writeApiUrl(value: string): Promise<void> {
  await withStore(CONFIG_STORE, "readwrite", (store) =>
    store.put({ key: "apiUrl", value }),
  );
}

export { readPendingAcks, removePendingAcks, writeApiUrl };
