import { readFileSync } from "fs";
import { join } from "path";

type Handler = (event: Record<string, unknown>) => void;
// Spec 131: loads `public/sw.js` against a fake worker scope and an in-memory IndexedDB, so the real file is what the
// tests drive.
type Row = Record<string, unknown>;

const WORKER_SOURCE = readFileSync(
  join(__dirname, "../../../public/sw.js"),
  "utf8",
);

function createFakeIndexedDb(upgraded: boolean) {
  const stores: Record<string, Map<string, Row>> = {};
  const keyPaths: Record<string, string> = {};
  const failure = { open: false };

  function makeStore(name: string) {
    const rows = stores[name];
    const keyPath = keyPaths[name];

    return {
      delete: (key: string) => {
        rows.delete(key);

        return { result: undefined };
      },
      get: (key: string) => ({ result: rows.get(key) }),
      getAll: () => ({ result: [...rows.values()] }),
      put: (row: Row) => {
        rows.set(String(row[keyPath]), row);

        return { result: undefined };
      },
    };
  }

  const db = {
    close: jest.fn(),
    createObjectStore: (name: string, options: { keyPath: string }) => {
      stores[name] = new Map();
      keyPaths[name] = options.keyPath;
    },
    objectStoreNames: { contains: (name: string) => name in stores },
    transaction: (name: string) => {
      const transaction: Record<string, unknown> = {
        objectStore: () => makeStore(name),
      };

      void Promise.resolve().then(() =>
        (transaction.oncomplete as () => void)(),
      );

      return transaction;
    },
  };
  if (upgraded) {
    db.createObjectStore("pendingAcks", { keyPath: "deliveryId" });
    db.createObjectStore("config", { keyPath: "key" });
  }

  const indexedDB = {
    open: () => {
      const request: Record<string, unknown> = { result: db };

      void Promise.resolve().then(() => {
        if (failure.open) {
          request.error = new Error("unavailable");
          (request.onerror as () => void)();

          return;
        }

        if (!upgraded) {
          (request.onupgradeneeded as () => void)();
        }
        (request.onsuccess as () => void)();
      });

      return request;
    },
  };

  return { failure, indexedDB, stores };
}

// `upgraded`: the database already exists with both stores (the usual case after the first open).
function loadWorker({ upgraded = true } = {}) {
  const handlers: Record<string, Handler> = {};
  const idb = createFakeIndexedDb(upgraded);
  const fetchMock = jest.fn();
  const worker = {
    addEventListener: (type: string, handler: Handler) => {
      handlers[type] = handler;
    },
    clients: {
      claim: jest.fn(),
      matchAll: jest.fn().mockResolvedValue([]),
      openWindow: jest.fn(),
    },
    registration: {
      getNotifications: jest.fn().mockResolvedValue([]),
      showNotification: jest.fn().mockResolvedValue(undefined),
    },
    skipWaiting: jest.fn(),
  };

  new Function("self", "indexedDB", "fetch", WORKER_SOURCE)(
    worker,
    idb.indexedDB,
    fetchMock,
  );

  async function dispatch(type: string, event: Record<string, unknown>) {
    const waits: Promise<unknown>[] = [];

    handlers[type]({
      ...event,
      waitUntil: (work: Promise<unknown>) => waits.push(work),
    });
    await Promise.all(waits);
  }

  return {
    dispatch,
    fetchMock,
    idb,
    push: async (payload: Record<string, unknown>) =>
      dispatch("push", { data: { json: () => payload } }),
    worker,
  };
}

export { createFakeIndexedDb, loadWorker };
