import { captureException } from "@infrastructure/monitoring";

import { loadWebDetector } from "./webDetector";
import { startWebScan } from "./webScan";

jest.mock("@infrastructure/monitoring", () => ({
  captureException: jest.fn(),
}));
jest.mock("./webDetector", () => ({ loadWebDetector: jest.fn() }));

const load = jest.mocked(loadWebDetector);
const globals = globalThis as unknown as { document?: unknown };
const originalDocument = globals.document;
const originalDevices = Object.getOwnPropertyDescriptor(
  globalThis.navigator,
  "mediaDevices",
);

const track = { stop: jest.fn() };
const video = {
  muted: false,
  play: jest.fn().mockResolvedValue(undefined),
  remove: jest.fn(),
  setAttribute: jest.fn(),
  srcObject: null as unknown,
  style: { cssText: "" },
};
const element = { appendChild: jest.fn() };
const getUserMedia = jest.fn();

function deferred<T>() {
  let resolve: (value: T) => void = jest.fn();
  const promise = new Promise<T>((done) => {
    resolve = done;
  });

  return { promise, resolve };
}

async function flush() {
  for (let i = 0; i < 5; i += 1) {
    await Promise.resolve();
  }
}

function setup() {
  return {
    onError: jest.fn(),
    onReady: jest.fn(),
    onScan: jest.fn(),
  };
}

function start(callbacks: ReturnType<typeof setup>) {
  return startWebScan(element as unknown as HTMLElement, callbacks);
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  globals.document = { createElement: jest.fn(() => video) };
  getUserMedia.mockResolvedValue({ getTracks: () => [track] });
  Object.defineProperty(globalThis.navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia },
  });
});

afterEach(() => {
  jest.useRealTimers();
  globals.document = originalDocument;

  if (originalDevices) {
    Object.defineProperty(
      globalThis.navigator,
      "mediaDevices",
      originalDevices,
    );
  }
});

describe("startWebScan", () => {
  it("SHOULD report each code found AND be ready once the preview plays", async () => {
    const detect = jest.fn().mockResolvedValue({ code: "1", type: "ean13" });
    const callbacks = setup();

    load.mockResolvedValue({ detect });
    start(callbacks);
    await flush();
    jest.advanceTimersByTime(300);
    await flush();

    expect(callbacks.onReady).toHaveBeenCalledTimes(1);
    expect(callbacks.onScan).toHaveBeenCalledWith({ code: "1", type: "ean13" });
  });

  it("SHOULD NOT stack decodes WHEN one takes longer than the interval", async () => {
    const pending = deferred<undefined>();
    const detect = jest.fn(async () => pending.promise);

    load.mockResolvedValue({ detect });
    start(setup());
    await flush();
    jest.advanceTimersByTime(900);

    expect(detect).toHaveBeenCalledTimes(1);

    pending.resolve(undefined);
    await flush();
    jest.advanceTimersByTime(300);

    expect(detect).toHaveBeenCalledTimes(2);
  });

  it("SHOULD report unavailable AND capture the error WHEN the decoder fails, WITHOUT opening the camera", async () => {
    const callbacks = setup();
    const error = new Error("wasm 404");

    load.mockRejectedValue(error);
    start(callbacks);
    await flush();

    expect(callbacks.onError).toHaveBeenCalledWith("unavailable");
    expect(captureException).toHaveBeenCalledWith(error);
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("SHOULD report denied WHEN the camera is refused", async () => {
    const callbacks = setup();

    load.mockResolvedValue({ detect: jest.fn() });
    getUserMedia.mockRejectedValue(new Error("NotAllowedError"));
    start(callbacks);
    await flush();

    expect(callbacks.onError).toHaveBeenCalledWith("denied");
  });

  it("SHOULD do nothing WHEN stopped while the decoder loads", async () => {
    const callbacks = setup();
    const loading = deferred<{ detect: jest.Mock }>();

    load.mockReturnValue(loading.promise);
    const stop = start(callbacks);

    stop();
    loading.resolve({ detect: jest.fn() });
    await flush();

    expect(getUserMedia).not.toHaveBeenCalled();
    expect(element.appendChild).not.toHaveBeenCalled();
    expect(callbacks.onError).not.toHaveBeenCalled();
  });

  it("SHOULD turn the camera off WHEN stopped while the permission is pending", async () => {
    const callbacks = setup();
    const permission = deferred<unknown>();

    load.mockResolvedValue({ detect: jest.fn() });
    getUserMedia.mockReturnValue(permission.promise);
    const stop = start(callbacks);

    await flush();
    stop();
    permission.resolve({ getTracks: () => [track] });
    await flush();

    expect(track.stop).toHaveBeenCalled();
    expect(callbacks.onReady).not.toHaveBeenCalled();
  });

  it("SHOULD stop the tracks, the timer AND remove the video WHEN stopped", async () => {
    const detect = jest.fn().mockResolvedValue(undefined);

    load.mockResolvedValue({ detect });
    const stop = start(setup());

    await flush();
    stop();
    jest.advanceTimersByTime(900);

    expect(track.stop).toHaveBeenCalled();
    expect(video.remove).toHaveBeenCalled();
    expect(detect).not.toHaveBeenCalled();
  });
});
