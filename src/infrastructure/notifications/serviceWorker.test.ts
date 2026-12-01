import { loadWorker } from "./serviceWorker.mocks";

const API = "https://api.example.com/api";
const ACK_URL = `${API}/v1/notifications/deliveries/ack`;
const NOW = Date.parse("2026-11-30T11:00:00Z");
const DAY = 86_400_000;

function payload(id: string, extra: Record<string, unknown> = {}) {
  return {
    body: "Iogurte",
    data: {
      ackToken: `token-${id}`,
      deliveryId: id,
      notificationId: "n-1",
      route: "/notifications",
      ...extra,
    },
    title: "Hoje: 1 aviso",
  };
}
function posted(fetchMock: jest.Mock, call = 0) {
  return JSON.parse(fetchMock.mock.calls[call][1].body).acks as {
    deliveryId: string;
    receivedAt: string;
  }[];
}
function withApi(api: null | string = API) {
  const loaded = loadWorker();

  if (api) {
    loaded.idb.stores.config.set("apiUrl", { key: "apiUrl", value: api });
  }

  return loaded;
}

let clock = NOW;

beforeEach(() => {
  clock = NOW;
  jest.spyOn(Date, "now").mockImplementation(() => clock);
});
afterEach(() => jest.restoreAllMocks());

it("SHOULD show the notification with the notice tag AND confirm the delivery to the API", async () => {
  const { fetchMock, push, worker } = withApi();

  fetchMock.mockResolvedValue({ ok: true, status: 204 });
  await push(payload("d-1"));

  expect(worker.registration.showNotification).toHaveBeenCalledWith(
    "Hoje: 1 aviso",
    expect.objectContaining({ body: "Iogurte", tag: "n-1" }),
  );
  expect(fetchMock).toHaveBeenCalledWith(
    ACK_URL,
    expect.objectContaining({ method: "POST" }),
  );
  expect(posted(fetchMock)).toEqual([
    {
      ackToken: "token-d-1",
      deliveryId: "d-1",
      receivedAt: "2026-11-30T11:00:00.000Z",
    },
  ]);
});

it("SHOULD close the earlier notification of the same notice so a resend never stacks", async () => {
  const { fetchMock, push, worker } = withApi();
  const earlier = { close: jest.fn() };

  fetchMock.mockResolvedValue({ ok: true, status: 204 });
  worker.registration.getNotifications.mockResolvedValue([earlier]);
  await push(payload("d-1"));

  expect(worker.registration.getNotifications).toHaveBeenCalledWith({
    tag: "n-1",
  });
  expect(earlier.close).toHaveBeenCalled();
});

it("SHOULD keep a confirmation that failed AND send it with the next push, then clear it", async () => {
  const { fetchMock, idb, push } = withApi();

  fetchMock.mockRejectedValueOnce(new Error("offline"));
  await push(payload("d-1"));

  expect([...idb.stores.pendingAcks.keys()]).toEqual(["d-1"]);

  clock = NOW + 60_000;
  fetchMock.mockResolvedValue({ ok: true, status: 204 });
  await push(payload("d-2"));

  expect(posted(fetchMock, 1).map((ack) => ack.deliveryId)).toEqual([
    "d-1",
    "d-2",
  ]);
  expect(idb.stores.pendingAcks.size).toBe(0);
});

it("SHOULD keep the confirmation on a 5xx but drop it on a 4xx", async () => {
  const { fetchMock, idb, push } = withApi();

  fetchMock.mockResolvedValueOnce({ ok: false, status: 503 });
  await push(payload("d-1"));
  expect(idb.stores.pendingAcks.size).toBe(1);

  clock = NOW + 1000;
  fetchMock.mockResolvedValueOnce({ ok: false, status: 400 });
  await push(payload("d-2"));

  expect(idb.stores.pendingAcks.size).toBe(0);
});

it("SHOULD keep at most 50 pending confirmations, the oldest dropped", async () => {
  const { fetchMock, idb, push } = withApi();

  fetchMock.mockRejectedValue(new Error("offline"));

  for (let index = 0; index < 52; index += 1) {
    clock = NOW + index * 1000;
    await push(payload(`d-${index}`));
  }

  const ids = [...idb.stores.pendingAcks.keys()];

  expect(ids).toHaveLength(50);
  expect(ids).not.toContain("d-0");
  expect(ids).not.toContain("d-1");
  expect(ids).toContain("d-51");
});

it("SHOULD drop a pending confirmation older than 7 days instead of sending it", async () => {
  const { fetchMock, idb, push } = withApi();

  fetchMock.mockRejectedValueOnce(new Error("offline"));
  await push(payload("old"));

  clock = NOW + 8 * DAY;
  fetchMock.mockResolvedValue({ ok: true, status: 204 });
  await push(payload("new"));

  expect(posted(fetchMock, 1).map((ack) => ack.deliveryId)).toEqual(["new"]);
  expect(idb.stores.pendingAcks.has("old")).toBe(true);
});

it("SHOULD only store the confirmation WHEN the app never wrote the API address", async () => {
  const { fetchMock, idb, push, worker } = withApi(null);

  await push(payload("d-1"));

  expect(fetchMock).not.toHaveBeenCalled();
  expect(idb.stores.pendingAcks.has("d-1")).toBe(true);
  expect(worker.registration.showNotification).toHaveBeenCalled();
});

it("SHOULD not touch the network or the database WHEN the push has no delivery id (Expo-like or test push)", async () => {
  const { fetchMock, idb, push, worker } = withApi();

  await push({ body: "b", data: { notificationId: "n-2" }, title: "t" });

  expect(fetchMock).not.toHaveBeenCalled();
  expect(idb.stores.pendingAcks.size).toBe(0);
  expect(worker.registration.showNotification).toHaveBeenCalledWith(
    "t",
    expect.objectContaining({ tag: "n-2" }),
  );
});

it("SHOULD still show the notification WHEN IndexedDB is unavailable", async () => {
  const { fetchMock, idb, push, worker } = withApi();

  fetchMock.mockRejectedValue(new Error("offline"));
  idb.failure.open = true;
  await push(payload("d-1"));

  expect(worker.registration.showNotification).toHaveBeenCalled();
});

it("SHOULD show a default title AND no tag WHEN the payload is empty, AND tell open windows", async () => {
  const { push, worker } = withApi();
  const client = { postMessage: jest.fn() };

  worker.clients.matchAll.mockResolvedValue([client]);
  await push({});

  expect(worker.registration.showNotification).toHaveBeenCalledWith(
    "Life Planner",
    expect.objectContaining({ body: "", tag: undefined }),
  );
  expect(client.postMessage).toHaveBeenCalledWith({ type: "push-received" });
});

describe("notificationclick", () => {
  it("SHOULD focus an open window and pass the tap data", async () => {
    const { dispatch, worker } = loadWorker();
    const open = {
      focus: jest.fn().mockResolvedValue(undefined),
      postMessage: jest.fn(),
    };
    const close = jest.fn();

    worker.clients.matchAll.mockResolvedValue([open]);
    await dispatch("notificationclick", {
      notification: { close, data: { notificationId: "n-1" } },
    });

    expect(close).toHaveBeenCalled();
    expect(open.postMessage).toHaveBeenCalledWith({
      data: { notificationId: "n-1" },
      type: "notification-click",
    });
    expect(open.focus).toHaveBeenCalled();
  });

  it("SHOULD open the center WHEN no window is open", async () => {
    const { dispatch, worker } = loadWorker();

    await dispatch("notificationclick", {
      notification: { close: jest.fn(), data: { notificationId: "n-1" } },
    });
    await dispatch("notificationclick", {
      notification: { close: jest.fn() },
    });

    expect(worker.clients.openWindow).toHaveBeenNthCalledWith(
      1,
      "/notifications?notice=n-1",
    );
    expect(worker.clients.openWindow).toHaveBeenNthCalledWith(
      2,
      "/notifications",
    );
  });
});

it("SHOULD take control on install and activate", async () => {
  const { dispatch, worker } = loadWorker();

  await dispatch("install", {});
  await dispatch("activate", {});

  expect(worker.skipWaiting).toHaveBeenCalled();
  expect(worker.clients.claim).toHaveBeenCalled();
});

it("SHOULD create both stores the first time the database opens", async () => {
  const { fetchMock, idb, push } = loadWorker({ upgraded: false });

  fetchMock.mockResolvedValue({ ok: true, status: 204 });
  await push(payload("d-1"));

  expect(Object.keys(idb.stores).sort()).toEqual(["config", "pendingAcks"]);
  // No API address yet: the confirmation waits in the store.
  expect(idb.stores.pendingAcks.has("d-1")).toBe(true);
});
