// Runs a command while holding a machine-wide lock, so only one heavy step (Jest, lint, tsc, perf, E2E)
// runs at a time across both repos. Identical in life-planner and life-planner-back (fix-12).
// usage: node scripts/hooks/run-heavy.mjs <command> [args...]
import { spawn } from "node:child_process";
import {
  closeSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import { basename } from "node:path";

const HELD_ENV = "LIFE_PLANNER_HEAVY_LOCK";
const NICE = 10;

export async function acquire(path, info, env = process.env, log = writeLine) {
  const pollMs = Number(env.HEAVY_POLL_MS ?? 1000);
  const noticeMs = Number(env.HEAVY_NOTICE_MS ?? 30_000);
  let lastNotice = 0;

  while (!tryCreate(path, info)) {
    const holder = readLock(path);

    if (holder === null || !isAlive(holder.pid)) {
      log(
        `Taking over a stale heavy-step lock${holder ? ` (pid ${holder.pid})` : ""}.`,
      );
      rmSync(path, { force: true });
      continue;
    }

    if (Date.now() - lastNotice >= noticeMs) {
      log(
        `Waiting for ${holder.command} in ${holder.repo} (pid ${holder.pid}) to finish…`,
      );
      lastNotice = Date.now();
    }

    await sleep(pollMs);
  }
}

export function lockPath(env = process.env) {
  return `${env.TMPDIR ?? "/tmp"}/life-planner-heavy.lock`.replace("//", "/");
}

export async function main(argv = process.argv.slice(2), env = process.env) {
  const [command, ...args] = argv;

  if (!command) {
    process.stderr.write(
      "usage: node scripts/hooks/run-heavy.mjs <command> [args...]\n",
    );

    return 2;
  }

  if (env[HELD_ENV] === "held")
    return (await runChild(command, args, env)).code;

  const path = lockPath(env);
  const info = {
    command: [command, ...args].join(" "),
    pid: process.pid,
    repo: basename(process.cwd()),
  };
  let interrupted = null;
  function stop(signal) {
    interrupted = signal;
    release(path);
    process.exit(128 + os.constants.signals[signal]);
  }

  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  await acquire(path, info, env);
  process.off("SIGINT", stop);
  process.off("SIGTERM", stop);

  try {
    return interrupted
      ? 1
      : (await runChild(command, args, { ...env, [HELD_ENV]: "held" })).code;
  } finally {
    release(path);
  }
}

export function release(path) {
  const holder = readLock(path);

  if (holder && holder.pid === process.pid) rmSync(path, { force: true });
}

export async function runChild(command, args, env) {
  return new Promise((done) => {
    const child = spawn(command, args, { env, stdio: "inherit" });
    function forward(signal) {
      child.kill(signal);
    }

    process.on("SIGINT", forward);
    process.on("SIGTERM", forward);
    child.on("error", () => done({ code: 127 }));
    child.on("spawn", () => {
      try {
        os.setPriority(child.pid, NICE);
      } catch {
        // Priority is a nicety: skip where it is not allowed.
      }
    });
    child.on("close", (code, signal) => {
      process.off("SIGINT", forward);
      process.off("SIGTERM", forward);
      done({ code: code ?? (signal ? 128 + os.constants.signals[signal] : 1) });
    });
  });
}

function isAlive(pid) {
  try {
    process.kill(pid, 0);

    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

function readLock(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

async function sleep(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

// Atomic create; returns true when this process now owns the lock.
function tryCreate(path, info) {
  try {
    const fd = openSync(path, "wx");
    writeFileSync(fd, JSON.stringify(info));
    closeSync(fd);

    return true;
  } catch (error) {
    if (error.code === "EEXIST") return false;

    throw error;
  }
}

function writeLine(line) {
  process.stdout.write(`${line}\n`);
}

if (
  process.argv[1] &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href
) {
  main().then((code) => process.exit(code));
}
