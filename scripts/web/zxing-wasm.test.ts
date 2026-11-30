import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const script = resolve(__dirname, "zxing-wasm.mjs");
let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "zxing-"));
  mkdirSync(join(root, "node_modules/zxing-wasm/dist/reader"), {
    recursive: true,
  });
  writeFileSync(
    join(root, "node_modules/zxing-wasm/package.json"),
    JSON.stringify({ version: "9.9.9" }),
  );
  writeFileSync(
    join(root, "node_modules/zxing-wasm/dist/reader/zxing_reader.wasm"),
    "wasm",
  );
});

afterEach(() => rmSync(root, { force: true, recursive: true }));

it("SHOULD copy the wasm named after the installed version AND drop older ones", () => {
  mkdirSync(join(root, "public/zxing"), { recursive: true });
  writeFileSync(join(root, "public/zxing/zxing_reader-1.0.0.wasm"), "old");

  const result = spawnSync("node", [script, root], { encoding: "utf8" });

  expect(result.status).toBe(0);
  expect(readdirSync(join(root, "public/zxing"))).toEqual([
    "zxing_reader-9.9.9.wasm",
  ]);
});

it("SHOULD fail WHEN the library is not installed", () => {
  rmSync(join(root, "node_modules"), { force: true, recursive: true });

  const result = spawnSync("node", [script, root], { encoding: "utf8" });

  expect(result.status).not.toBe(0);
  expect(existsSync(join(root, "public/zxing"))).toBe(false);
});
