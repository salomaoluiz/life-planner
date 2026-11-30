import {
  BarcodeDetector,
  prepareZXingModule,
  purgeZXingModule,
  ZXING_WASM_VERSION,
} from "barcode-detector/ponyfill";

// Downloads and compiles the decoder now, so a failure shows when the reader opens (FR 6) and not as a silent frame
// error later. A failed attempt is purged, so reopening the reader tries again.
export async function loadPonyfill(): Promise<typeof BarcodeDetector> {
  try {
    await prepareZXingModule({
      fireImmediately: true,
      overrides: {
        locateFile: (path, prefix) =>
          path.endsWith(".wasm") ? wasmUrl(ZXING_WASM_VERSION) : prefix + path,
      },
    });
  } catch (error) {
    purgeZXingModule();

    throw error;
  }

  return BarcodeDetector;
}

// Spec 128 FR 4: the library defaults to jsDelivr; the `.wasm` is served by the app itself, versioned in the name
// (see `scripts/web/zxing-wasm.mjs`), so an upgrade never meets a stale cached file.
export function wasmUrl(version: string): string {
  return `/zxing/zxing_reader-${version}.wasm`;
}
