import { ZXING_WASM_VERSION } from "barcode-detector/ponyfill";
import { readFileSync } from "fs";
import { join } from "path";

import { wasmUrl } from "./ponyfillDetector";

describe("wasmUrl", () => {
  it("SHOULD point to the app's own origin with the version in the name", () => {
    expect(wasmUrl("3.1.8")).toBe("/zxing/zxing_reader-3.1.8.wasm");
  });

  it("SHOULD match the installed zxing-wasm", () => {
    const { version } = JSON.parse(
      readFileSync(
        join(process.cwd(), "node_modules/zxing-wasm/package.json"),
        "utf8",
      ),
    );

    expect(ZXING_WASM_VERSION).toBe(version);
  });
});
