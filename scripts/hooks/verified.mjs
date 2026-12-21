// Runs a heavy command once per git tree: when the working tree is clean and a stamp for this exact tree
// exists, the command is skipped. Identical in life-planner and life-planner-back (fix-13).
// usage: node scripts/hooks/verified.mjs <name> -- <command> [args...]
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join } from "node:path";

export const STAMP_DIR = "life-planner-verified";
export const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const NAME_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

export function parseArgs(argv) {
  const separator = argv.indexOf("--");
  const name = argv[0];

  if (separator !== 1 || argv.length < 3 || !name || !NAME_PATTERN.test(name)) {
    return null;
  }

  return { command: argv.slice(2), name };
}

export function pruneStamps(dir, now, deps) {
  for (const file of deps.listStamps(dir)) {
    if (now - deps.stampTime(join(dir, file)) > MAX_AGE_MS) {
      deps.removeStamp(join(dir, file));
    }
  }
}

export function stampFile(dir, name, tree) {
  return join(dir, `${name}-${tree}`);
}

// Returns the exit code of the command, or 0 when the same tree already passed it.
export async function verify({ command, name }, deps) {
  const tree = deps.treeHash();
  const clean = deps.isClean();
  const dir = deps.stampDir();
  const stamp = stampFile(dir, name, tree);

  if (clean && deps.hasStamp(stamp)) {
    deps.log(`${name}: already passed on this tree, skipped`);

    return 0;
  }

  const code = await deps.run(command);

  if (code === 0 && clean && deps.isClean() && deps.treeHash() === tree) {
    deps.writeStamp(dir, stamp);
    pruneStamps(dir, deps.now(), deps);
  } else if (code === 0 && !clean) {
    deps.log(`${name}: the working tree is not clean, not stamped`);
  }

  return code;
}

export const realDeps = {
  hasStamp: (path) => existsSync(path),
  isClean: () => git(["status", "--porcelain"]).trim() === "",
  listStamps(dir) {
    try {
      return readdirSync(dir);
    } catch {
      return [];
    }
  },
  log: (line) => process.stdout.write(`${line}\n`),
  now: () => Date.now(),
  removeStamp: (path) => rmSync(path, { force: true }),
  run(command) {
    const heavy = join(dirname(process.argv[1]), "run-heavy.mjs");
    const result = spawnSync("node", [heavy, ...command], {
      stdio: "inherit",
    });

    return result.status ?? 1;
  },
  stampDir: () =>
    join(git(["rev-parse", "--absolute-git-dir"]).trim(), STAMP_DIR),
  stampTime(path) {
    try {
      return statSync(path).mtimeMs;
    } catch {
      return Date.now();
    }
  },
  treeHash: () => git(["rev-parse", "HEAD^{tree}"]).trim(),
  writeStamp(dir, path) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(path, `${new Date().toISOString()}\n`);
  },
};

export async function main(argv = process.argv.slice(2), deps = realDeps) {
  const parsed = parseArgs(argv);

  if (!parsed) {
    process.stderr.write(
      "usage: node scripts/hooks/verified.mjs <name> -- <command> [args...]\n",
    );

    return 2;
  }

  return verify(parsed, deps);
}

function git(args) {
  const result = spawnSync("git", args, { encoding: "utf8" });

  if (result.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed`);
  }

  return result.stdout;
}

if (process.argv[1] && basename(process.argv[1]) === "verified.mjs") {
  main().then((code) => process.exit(code));
}
