import { createFakeIndexedDb } from "./serviceWorker.mocks";
import { readPendingAcks, removePendingAcks, writeApiUrl } from "./swDatabase";

const NOW = Date.parse("2026-11-30T11:00:00Z");
const DAY = 86_400_000;
let fake: ReturnType<typeof createFakeIndexedDb>;

function define(value: unknown) {
  Object.defineProperty(global, "indexedDB", {
    configurable: true,
    value,
    writable: true,
  });
}
function row(id: string, storedAt: number) {
  return {
    ackToken: `token-${id}`,
    deliveryId: id,
    receivedAt: new Date(storedAt).toISOString(),
    storedAt,
  };
}

beforeEach(() => {
  fake = createFakeIndexedDb(false);
  define(fake.indexedDB);
});

it("SHOULD create the stores on the first open AND write the API address in the config store", async () => {
  await writeApiUrl("https://api.example.com/api");

  expect(Object.keys(fake.stores).sort()).toEqual(["config", "pendingAcks"]);
  expect(fake.stores.config.get("apiUrl")).toEqual({
    key: "apiUrl",
    value: "https://api.example.com/api",
  });
});

it("SHOULD read the pending confirmations oldest first, WITHOUT the expired ones or the storage time", async () => {
  await writeApiUrl("x");
  fake.stores.pendingAcks.set("b", row("b", NOW - 1000));
  fake.stores.pendingAcks.set("a", row("a", NOW - 2000));
  fake.stores.pendingAcks.set("old", row("old", NOW - 8 * DAY));

  expect(await readPendingAcks(NOW)).toEqual([
    {
      ackToken: "token-a",
      deliveryId: "a",
      receivedAt: new Date(NOW - 2000).toISOString(),
    },
    {
      ackToken: "token-b",
      deliveryId: "b",
      receivedAt: new Date(NOW - 1000).toISOString(),
    },
  ]);
});

it("SHOULD read with the current time by default AND remove the confirmations that were sent", async () => {
  await writeApiUrl("x");
  fake.stores.pendingAcks.set("a", row("a", Date.now()));
  fake.stores.pendingAcks.set("b", row("b", Date.now()));

  expect(await readPendingAcks()).toHaveLength(2);

  await removePendingAcks(["a"]);

  expect([...fake.stores.pendingAcks.keys()]).toEqual(["b"]);
});

it("SHOULD reject WHEN the database cannot be opened", async () => {
  fake.failure.open = true;

  await expect(readPendingAcks(NOW)).rejects.toThrow("unavailable");
});
