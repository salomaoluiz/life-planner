/* Spec 124: Web Push. Shows the notice and, on click, focuses or opens the app at the center. No amounts reach the
   payload (the backend keeps them out), nothing is cached here.
   Spec 131: every push also confirms its delivery to the API (`deliveryId` + `ackToken` from the payload). A confirmation
   that cannot be sent is kept in IndexedDB (`life-planner-sw`, store `pendingAcks`: at most 50, each for 7 days) and goes
   out with the next push or when the app opens. The API address comes from the `config` store, written by the app. */
const DB_NAME = "life-planner-sw";
const ACK_PATH = "/v1/notifications/deliveries/ack";
const MAX_PENDING = 50;
const PENDING_TTL_MS = 7 * 24 * 3_600_000;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("pendingAcks")) {
        db.createObjectStore("pendingAcks", { keyPath: "deliveryId" });
      }
      if (!db.objectStoreNames.contains("config")) {
        db.createObjectStore("config", { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// One transaction on one store; `work` receives the store and returns the request whose result is resolved.
async function withStore(name, mode, work) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(name, mode);
    const request = work(transaction.objectStore(name));

    transaction.oncomplete = () => {
      db.close();
      resolve(request ? request.result : undefined);
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function readApiUrl() {
  const row = await withStore("config", "readonly", (store) =>
    store.get("apiUrl"),
  );

  return row ? row.value : undefined;
}

// The confirmations still waiting, the expired ones dropped.
async function readPending(now) {
  const rows = await withStore("pendingAcks", "readonly", (store) =>
    store.getAll(),
  );

  return (rows || []).filter((row) => now - row.storedAt < PENDING_TTL_MS);
}

async function removePending(ids) {
  await Promise.all(
    ids.map((id) =>
      withStore("pendingAcks", "readwrite", (store) => store.delete(id)),
    ),
  );
}

// At most 50 are kept: the oldest go first.
async function storePending(ack, now) {
  await withStore("pendingAcks", "readwrite", (store) =>
    store.put({ ...ack, storedAt: now }),
  );

  const rows = await withStore("pendingAcks", "readonly", (store) =>
    store.getAll(),
  );
  const keep = rows
    .filter((row) => now - row.storedAt < PENDING_TTL_MS)
    .sort((a, b) => b.storedAt - a.storedAt)
    .slice(0, MAX_PENDING)
    .map((row) => row.deliveryId);

  await removePending(
    rows.map((row) => row.deliveryId).filter((id) => !keep.includes(id)),
  );
}

// Never throws and never delays `showNotification` (both run in the same `waitUntil`).
async function confirmDelivery(data) {
  if (!data.deliveryId || !data.ackToken) {
    return;
  }

  const now = Date.now();
  const ack = {
    ackToken: data.ackToken,
    deliveryId: data.deliveryId,
    receivedAt: new Date(now).toISOString(),
  };

  try {
    const apiUrl = await readApiUrl();
    const pending = (await readPending(now))
      .filter((row) => row.deliveryId !== ack.deliveryId)
      .sort((a, b) => b.storedAt - a.storedAt)
      .slice(0, MAX_PENDING - 1);
    const acks = [
      ...pending.map(({ ackToken, deliveryId, receivedAt }) => ({
        ackToken,
        deliveryId,
        receivedAt,
      })),
      ack,
    ];

    if (!apiUrl) {
      await storePending(ack, now);

      return;
    }

    const response = await fetch(`${apiUrl}${ACK_PATH}`, {
      body: JSON.stringify({ acks }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    });

    if (response.ok || response.status < 500) {
      // A 4xx will never succeed: the entries are dropped instead of retried forever.
      await removePending(pending.map((row) => row.deliveryId));

      return;
    }

    await storePending(ack, now);
  } catch {
    try {
      await storePending(ack, now);
    } catch {
      // IndexedDB unavailable: the push still shows, the resend will repeat it.
    }
  }
}

async function showNotice(payload, data) {
  const tag = data.notificationId;

  // A resend replaces the earlier notification of the same notice, never stacks (spec 131 FR 10).
  if (tag) {
    const earlier = await self.registration.getNotifications({ tag });

    earlier.forEach((notification) => notification.close());
  }

  await self.registration.showNotification(payload.title || "Life Planner", {
    body: payload.body || "",
    data,
    icon: "/icons/icon-192.png",
    tag,
  });
}

self.addEventListener("push", (event) => {
  const payload = event.data ? event.data.json() : {};
  const data = payload.data || {};

  event.waitUntil(
    Promise.all([
      showNotice(payload, data),
      self.clients
        .matchAll({ includeUncontrolled: true, type: "window" })
        .then((clients) =>
          clients.forEach((client) =>
            client.postMessage({ type: "push-received" }),
          ),
        ),
      confirmDelivery(data),
    ]),
  );
});

self.addEventListener("notificationclick", (event) => {
  const data = event.notification.data || {};

  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ includeUncontrolled: true, type: "window" })
      .then((clients) => {
        const target = `/notifications${data.notificationId ? `?notice=${data.notificationId}` : ""}`;
        const open = clients[0];

        if (open) {
          open.postMessage({ data, type: "notification-click" });

          return open.focus();
        }

        return self.clients.openWindow(target);
      }),
  );
});
