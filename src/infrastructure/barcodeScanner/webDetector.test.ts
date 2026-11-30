import { isWebScanSupported, loadWebDetector } from "./webDetector";

const mockImportPonyfill = jest.fn();

jest.mock("./lazyPonyfill", () => ({
  lazyPonyfill: async () => ({
    loadPonyfill: async () => mockImportPonyfill(),
  }),
}));

type Globals = typeof globalThis & {
  BarcodeDetector?: unknown;
};

const globals = globalThis as Globals;
const original = globals.BarcodeDetector;
const originalDevices = Object.getOwnPropertyDescriptor(
  globalThis.navigator,
  "mediaDevices",
);

afterEach(() => {
  globals.BarcodeDetector = original;

  if (originalDevices) {
    Object.defineProperty(
      globalThis.navigator,
      "mediaDevices",
      originalDevices,
    );
  } else {
    // @ts-expect-error restoring a property the test environment did not have
    delete globalThis.navigator.mediaDevices;
  }
});

function withCamera() {
  Object.defineProperty(globalThis.navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: jest.fn() },
  });
}

describe("isWebScanSupported", () => {
  it("SHOULD accept the native detector OR WebAssembly WITH getUserMedia", () => {
    globals.BarcodeDetector = undefined;
    withCamera();
    expect(isWebScanSupported()).toBe(true);

    globals.BarcodeDetector = class {};
    expect(isWebScanSupported()).toBe(true);
  });

  it("SHOULD be false WITHOUT the native detector AND WITHOUT WebAssembly", () => {
    const wasm = globalThis.WebAssembly;

    globals.BarcodeDetector = undefined;
    withCamera();
    // @ts-expect-error simulating a browser without WebAssembly
    delete globalThis.WebAssembly;

    expect(isWebScanSupported()).toBe(false);

    globalThis.WebAssembly = wasm;
  });

  it("SHOULD be false WITHOUT a camera API", () => {
    globals.BarcodeDetector = class {};
    Object.defineProperty(globalThis.navigator, "mediaDevices", {
      configurable: true,
      value: undefined,
    });

    expect(isWebScanSupported()).toBe(false);
  });
});

describe("loadWebDetector", () => {
  beforeEach(() => mockImportPonyfill.mockReset());

  it("SHOULD ask for the supported formats AND map the found one to a scanner type", async () => {
    const formats: string[][] = [];

    globals.BarcodeDetector = class {
      constructor(options: { formats: string[] }) {
        formats.push(options.formats);
      }

      async detect() {
        return [{ format: "ean_13", rawValue: "7891000100103" }];
      }
    };

    const detector = await loadWebDetector();

    expect(await detector?.detect({})).toEqual({
      code: "7891000100103",
      type: "ean13",
    });
    expect(formats[0]).toEqual(
      expect.arrayContaining(["ean_13", "ean_8", "upc_a", "upc_e", "qr_code"]),
    );
    expect(mockImportPonyfill).not.toHaveBeenCalled();
  });

  it("SHOULD return nothing WHEN no code is in sight", async () => {
    globals.BarcodeDetector = class {
      async detect() {
        return [];
      }
    };

    expect(await (await loadWebDetector()).detect({})).toBeUndefined();
  });

  it("SHOULD use the ponyfill WITHOUT BarcodeDetector AND map itf to itf14", async () => {
    globals.BarcodeDetector = undefined;
    mockImportPonyfill.mockReturnValue(
      class {
        async detect() {
          return [{ format: "itf", rawValue: "17891000100100" }];
        }
      },
    );

    expect(await (await loadWebDetector()).detect({})).toEqual({
      code: "17891000100100",
      type: "itf14",
    });
  });

  it("SHOULD reject WHEN the ponyfill cannot load AND try again next time", async () => {
    globals.BarcodeDetector = undefined;
    mockImportPonyfill.mockImplementationOnce(() => {
      throw new Error("wasm 404");
    });

    await expect(loadWebDetector()).rejects.toThrow("wasm 404");

    mockImportPonyfill.mockReturnValue(
      class {
        async detect() {
          return [];
        }
      },
    );

    await expect(loadWebDetector()).resolves.toBeDefined();
  });
});
