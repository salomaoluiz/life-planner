// Lints only the TypeScript files changed against origin/main (committed, uncommitted and untracked).
// Fix loops use it; the full `yarn lint` runs once per tree through scripts/hooks/verified.mjs (fix-13).
// usage: node scripts/hooks/run-heavy.mjs node scripts/hooks/lint-changed.mjs
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { basename } from "node:path";

export const EXTENSIONS = [".ts", ".tsx"];
export const ROOTS = [];
export const CACHE_ARGS = [
  "--cache",
  "--cache-strategy",
  "content",
  "--cache-location",
  "node_modules/.cache/eslint/",
];

export function main(run = spawnSync, exists = existsSync) {
  function git(args) {
    return String(run("git", args, { encoding: "utf8" }).stdout ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
  }
  const files = selectLintFiles(
    [
      ...git(["diff", "--name-only", "origin/main"]),
      ...git(["ls-files", "--others", "--exclude-standard"]),
    ],
    exists,
  );

  if (files.length === 0) {
    process.stdout.write("lint:changed: no changed TypeScript files\n");

    return 0;
  }

  const result = run(
    "yarn",
    ["eslint", "--no-warn-ignored", ...CACHE_ARGS, ...files],
    {
      stdio: "inherit",
    },
  );

  return result.status ?? 1;
}

export function selectLintFiles(names, exists = existsSync) {
  return [...new Set(names)]
    .filter((name) => EXTENSIONS.some((extension) => name.endsWith(extension)))
    .filter(
      (name) =>
        ROOTS.length === 0 || ROOTS.some((root) => name.startsWith(root)),
    )
    .filter((name) => !name.startsWith(".claude/") && exists(name))
    .sort();
}

if (process.argv[1] && basename(process.argv[1]) === "lint-changed.mjs") {
  process.exit(main());
}
