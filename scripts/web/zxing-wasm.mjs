// Spec 128: the web barcode reader decodes with ZXing WebAssembly. The library would fetch it from a CDN, so the app
// serves its own copy at /zxing/zxing_reader-<version>.wasm (public/ is copied to the web build, and `expo start --web`
// serves it). The version is in the name so the nginx long cache can never serve a file of another version.
// Usage: node scripts/web/zxing-wasm.mjs [project-root]
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.argv[2] ?? process.cwd());
const library = join(root, "node_modules/zxing-wasm");
const { version } = JSON.parse(
  readFileSync(join(library, "package.json"), "utf8"),
);
const target = join(root, "public/zxing");

mkdirSync(target, { recursive: true });
// An older version left from a previous install must not ship.
for (const file of readdirSync(target)) {
  rmSync(join(target, file));
}
copyFileSync(
  join(library, "dist/reader/zxing_reader.wasm"),
  join(target, `zxing_reader-${version}.wasm`),
);
process.stdout.write(`zxing-wasm: public/zxing/zxing_reader-${version}.wasm\n`);
