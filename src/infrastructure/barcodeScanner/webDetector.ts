import { lazyPonyfill } from "./lazyPonyfill";
import { BARCODE_TYPES, ScannedCode } from "./types";

type BarcodeDetectorCtor = new (options: {
  formats: string[];
}) => BarcodeDetectorLike;

interface BarcodeDetectorLike {
  detect(source: unknown): Promise<DetectedBarcode[]>;
}

interface DetectedBarcode {
  format: string;
  rawValue: string;
}

// The browser formats are spelled with hyphens (`ean_13`); the scanner types without (`ean13`).
const FORMAT_BY_TYPE: Record<string, string> = {
  code128: "code_128",
  ean8: "ean_8",
  ean13: "ean_13",
  itf14: "itf",
  qr: "qr_code",
  upc_a: "upc_a",
  upc_e: "upc_e",
};
const TYPE_BY_FORMAT = Object.fromEntries(
  Object.entries(FORMAT_BY_TYPE).map(([type, format]) => [format, type]),
);

export interface WebDetector {
  detect(video: unknown): Promise<ScannedCode | undefined>;
}

// Spec 128 FR 2: the camera preview needs `getUserMedia` and a decoder: the native `BarcodeDetector` or WebAssembly (ponyfill).
export function isWebScanSupported(): boolean {
  return (
    (nativeConstructor() !== undefined || typeof WebAssembly !== "undefined") &&
    typeof navigator !== "undefined" &&
    typeof navigator.mediaDevices?.getUserMedia === "function"
  );
}

// The native detector when the browser has it; otherwise the ZXing ponyfill, requested only now (spec 128 FR 1, 3).
// A failed load rejects and is not remembered, so reopening the reader tries again.
export async function loadWebDetector(): Promise<WebDetector> {
  const Detector: BarcodeDetectorCtor =
    nativeConstructor() ??
    ((await (
      await lazyPonyfill()
    ).loadPonyfill()) as unknown as BarcodeDetectorCtor);
  const detector = new Detector({
    formats: BARCODE_TYPES.map((type) => FORMAT_BY_TYPE[type]),
  });

  return {
    async detect(video: unknown): Promise<ScannedCode | undefined> {
      const [found] = await detector.detect(video);

      return found
        ? {
            code: found.rawValue,
            type: TYPE_BY_FORMAT[found.format] ?? found.format,
          }
        : undefined;
    },
  };
}

function nativeConstructor(): BarcodeDetectorCtor | undefined {
  return (globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor })
    .BarcodeDetector;
}
