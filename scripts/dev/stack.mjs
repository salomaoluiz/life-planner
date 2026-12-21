// Local dev stack (fix-13): status, stop and restart of the API (../life-planner-back, `yarn start:dev`) and
// of the web app (`yarn web --clear`), so an AI run can apply a migration and clear Metro without the owner.
// usage: node scripts/dev/stack.mjs <status|stop|restart> [--api] [--web] [--migrate] [--allow-destructive]
// Exit codes: 0 ok, 2 could not run (with one line why), 3 destructive migration found (nothing applied).
import { spawn, spawnSync } from "node:child_process";
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import { basename, join, resolve } from "node:path";

export const API_READY_MS = 120_000;
export const WEB_READY_MS = 300_000;
export const STOP_WAIT_MS = 10_000;
export const LOG_TAIL_LINES = 30;
export const HEAVY_ENV = "LIFE_PLANNER_HEAVY_LOCK";

const NICE = 10;
const POLL_MS = 1000;
const DEFAULT_API_PORT = 3000;
const DEFAULT_WEB_PORT = 8081;
const BACKEND_DIR = "../life-planner-back";
const PENDING_MARKER = /have not yet been applied/i;
const MIGRATION_NAME = /^\d{14}_\S+$/;
const DESTRUCTIVE =
  /\bDROP\s+(?:TABLE|COLUMN|SCHEMA|TYPE|INDEX)\b|\bTRUNCATE\b|\bDELETE\s+FROM\b|\bALTER\s+COLUMN\s+(?:"[^"]+"|\w+)\s+(?:SET\s+DATA\s+)?TYPE\b|\bRENAME\b/gi;

export const SERVICES = {
  api: {
    command: ["yarn", "start:dev"],
    label: "api",
    processPattern: /\bnest(?:\.js)?\b.*\bstart\b/,
  },
  web: {
    command: ["yarn", "web", "--clear"],
    label: "web",
    processPattern: /\bexpo\b.*\bstart\b/,
  },
};

export function apiPort(envText) {
  const match = /^\s*PORT\s*=\s*["']?(\d+)/m.exec(envText ?? "");

  return match ? Number(match[1]) : DEFAULT_API_PORT;
}

export async function apiReady(port, deps) {
  // The health route also pings an external host and answers 503 when offline: any of the two proves the server is up.
  const status = await deps.fetchStatus(
    `http://localhost:${port}/api/v1/health`,
    5000,
  );

  return status === 200 || status === 503;
}

export function applyMigrations(deps) {
  for (const command of [
    ["yarn", "prisma", "generate"],
    ["yarn", "prisma", "migrate", "deploy"],
  ]) {
    const result = deps.run(command, { cwd: deps.backendDir });

    if (result.status !== 0) {
      return `${command.slice(1).join(" ")} failed: ${tailLines(result.output, 5)}`;
    }
  }

  return null;
}

// The first URL of the page that looks like the JS bundle (Metro serves `*.bundle?platform=web...`).
export function bundleUrl(html, base) {
  const sources = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(
    (match) => match[1].replaceAll("&amp;", "&"),
  );
  const source = sources.find((src) => src.includes(".bundle")) ?? sources[0];

  return source ? new URL(source, base).href : null;
}

export function chainOf(pid, deps, maxDepth = 12) {
  const chain = [];
  let current = pid;

  while (current > 1 && chain.length < maxDepth) {
    const info = deps.processInfo(current);

    if (!info) {
      break;
    }
    chain.push(info);
    current = info.ppid;
  }

  return chain;
}

export function formatDestructive(findings) {
  return findings.map(
    (finding) => `${finding.file}:${finding.line}: ${finding.statement}`,
  );
}

// Read-only step: the pending migrations and their destructive statements.
export function inspectMigrations(deps) {
  const status = deps.run(["yarn", "prisma", "migrate", "status"], {
    cwd: deps.backendDir,
  });
  const pending = parsePendingMigrations(status.output);

  if (pending.length === 0 && !/up to date/i.test(status.output)) {
    return {
      error: `could not read the migration status: ${tailLines(status.output, 5)}`,
    };
  }

  const findings = pending.flatMap((name) => {
    const file = `prisma/migrations/${name}/migration.sql`;

    return scanDestructive(
      deps.readFile(join(deps.backendDir, file)) ?? "",
      file,
    );
  });

  return { findings, pending };
}

export async function main(argv = process.argv.slice(2), deps = realDeps()) {
  const options = parseArgs(argv);

  if (!options) {
    deps.log(
      "usage: node scripts/dev/stack.mjs <status|stop|restart> [--api] [--web] [--migrate] [--allow-destructive]",
    );

    return 2;
  }

  if (options.services.includes("api") && !deps.exists(deps.backendDir)) {
    deps.log(`${BACKEND_DIR} not found`);

    return 2;
  }

  const ports = {
    api: apiPort(deps.readFile(join(deps.backendDir, ".env"))),
    web: webPort(deps.env),
  };

  if (options.command === "status") {
    return status(options.services, ports, deps);
  }

  if (options.command === "stop") {
    for (const name of options.services) {
      const result = await stopService(name, ports, deps);

      deps.log(`${name}: ${result.stopped ? "stopped" : "was not running"}`);
    }

    return 0;
  }

  return restart(options, ports, deps);
}

export function parseArgs(argv) {
  const [command, ...flags] = argv;
  const known = ["--api", "--web", "--migrate", "--allow-destructive"];

  if (
    !["restart", "status", "stop"].includes(command) ||
    flags.some((flag) => !known.includes(flag))
  ) {
    return null;
  }

  const wanted = ["api", "web"].filter((name) => flags.includes(`--${name}`));

  return {
    allowDestructive: flags.includes("--allow-destructive"),
    command,
    migrate: flags.includes("--migrate"),
    services: wanted.length > 0 ? wanted : ["api", "web"],
  };
}

// Names listed after "have not yet been applied" in `prisma migrate status`.
export function parsePendingMigrations(output) {
  const lines = output.split("\n").map((line) => line.trim());
  const start = lines.findIndex((line) => PENDING_MARKER.test(line));

  if (start === -1) {
    return [];
  }

  const names = [];
  for (const line of lines.slice(start + 1)) {
    if (MIGRATION_NAME.test(line)) {
      names.push(line);
    } else if (names.length > 0) {
      break;
    }
  }

  return names;
}

// The target first, then its descendants, so a watcher is gone before its children.
export function processTree(target, deps) {
  const order = [target];

  for (const pid of order) {
    order.push(...deps.children(pid).filter((child) => !order.includes(child)));
  }

  return order;
}

export function realDeps(env = process.env, root = process.cwd()) {
  function output(command, args) {
    return spawnSync(command, args, { encoding: "utf8" }).stdout ?? "";
  }

  return {
    backendDir: resolve(root, BACKEND_DIR),
    children: (pid) =>
      output("pgrep", ["-P", String(pid)])
        .split("\n")
        .map(Number)
        .filter((child) => child > 0),
    env,
    exists: (path) => existsSync(path),
    async fetchStatus(url, timeoutMs) {
      try {
        const response = await fetch(url, {
          signal: AbortSignal.timeout(timeoutMs),
        });

        return response.status;
      } catch {
        return null;
      }
    },
    async fetchText(url, timeoutMs) {
      try {
        const response = await fetch(url, {
          signal: AbortSignal.timeout(timeoutMs),
        });

        return { status: response.status, text: await response.text() };
      } catch {
        return { status: null, text: "" };
      }
    },
    isAlive(pid) {
      try {
        process.kill(pid, 0);

        return true;
      } catch (error) {
        return error.code === "EPERM";
      }
    },
    kill(pid, signal) {
      try {
        process.kill(pid, signal);
      } catch {
        // Already gone.
      }
    },
    listeners: (port) =>
      output("lsof", ["-ti", `tcp:${port}`, "-sTCP:LISTEN"])
        .split("\n")
        .map(Number)
        .filter((pid) => pid > 0),
    log: (line) => process.stdout.write(`${line}\n`),
    mkdir: (path) => mkdirSync(path, { recursive: true }),
    now: () => Date.now(),
    processInfo(pid) {
      const line = output("ps", [
        "-o",
        "ppid=,command=",
        "-p",
        String(pid),
      ]).trim();
      const match = /^(\d+)\s+(.*)$/.exec(line);

      return match ? { command: match[2], pid, ppid: Number(match[1]) } : null;
    },
    readFile(path) {
      try {
        return readFileSync(path, "utf8");
      } catch {
        return null;
      }
    },
    rm: (path) => rmSync(path, { force: true }),
    root,
    run(command, { cwd }) {
      const result = spawnSync(command[0], command.slice(1), {
        cwd,
        encoding: "utf8",
        env: cleanEnv(env),
      });

      return {
        output: `${result.stdout ?? ""}${result.stderr ?? ""}`,
        status: result.status ?? 1,
      };
    },
    sleep: async (ms) => new Promise((done) => setTimeout(done, ms)),
    spawnDetached(command, { cwd, log }) {
      const fd = openSync(log, "a");
      const child = spawn(command[0], command.slice(1), {
        cwd,
        detached: true,
        env: cleanEnv(env),
        stdio: ["ignore", fd, fd],
      });

      closeSync(fd);
      child.unref();
      try {
        os.setPriority(child.pid, NICE);
      } catch {
        // Priority is a nicety: skip where it is not allowed.
      }

      return child.pid;
    },
    stateDir: () => stateDir(env),
    uptime: (pid) =>
      output("ps", ["-o", "etime=", "-p", String(pid)]).trim() || "unknown",
    writeFile: (path, text) => writeFileSync(path, text),
  };
}

// `chain` starts at the listener and goes up through its parents. The watcher (`nest start`, `expo start`)
// is the highest ancestor that matches, so stopping it does not let it respawn the server.
export function resolveStopTarget(chain, pattern) {
  let target = chain[0]?.pid;
  let seen = false;

  for (const entry of chain) {
    if (pattern.test(entry.command)) {
      target = entry.pid;
      seen = true;
    } else if (seen) {
      break;
    }
  }

  return target;
}

export async function restart(options, ports, deps) {
  const { allowDestructive, migrate, services } = options;
  const withApi = services.includes("api");
  const withMigration = migrate && withApi;

  if (migrate && !withApi) {
    deps.log("--migrate only applies to the api, ignored");
  }

  if (withMigration) {
    const inspected = inspectMigrations(deps);

    if (inspected.error) {
      deps.log(`api: ${inspected.error}`);

      return 2;
    }
    if (inspected.findings.length > 0 && !allowDestructive) {
      deps.log(
        `destructive migration found, nothing applied (${inspected.pending.length} pending). Ask the owner, then rerun with --allow-destructive:`,
      );
      for (const line of formatDestructive(inspected.findings)) {
        deps.log(`  ${line}`);
      }

      return 3;
    }
    deps.log(
      `api: ${inspected.pending.length} pending migration(s)${inspected.pending.length > 0 ? `: ${inspected.pending.join(", ")}` : ""}`,
    );
  }

  for (const name of services) {
    const result = await stopService(name, ports, deps);

    deps.log(
      `${name}: ${result.stopped ? `stopped${result.forced ? " (forced)" : ""}` : "was not running"}`,
    );
  }

  if (withMigration) {
    const failure = applyMigrations(deps);

    if (failure) {
      deps.log(`api: ${failure}`);

      return 2;
    }
    deps.log("api: migrations applied");
  }

  for (const name of services) {
    if (!(await startService(name, ports, deps))) {
      return 2;
    }
  }

  return 0;
}

// Destructive statements of one migration.sql, with their line number (comments are ignored).
export function scanDestructive(sql, file) {
  const code = sql.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, (comment) =>
    comment.replace(/[^\n]/g, " "),
  );
  const findings = [];

  for (const match of code.matchAll(DESTRUCTIVE)) {
    const end = code.indexOf(";", match.index);
    const statement = code
      .slice(match.index, end === -1 ? undefined : end)
      .replace(/\s+/g, " ")
      .trim();

    findings.push({
      file,
      line: code.slice(0, match.index).split("\n").length,
      statement,
    });
  }

  return findings;
}

export async function startService(name, ports, deps) {
  const service = SERVICES[name];
  const dir = deps.stateDir();
  const log = join(dir, `${name}.log`);
  const cwd = name === "api" ? deps.backendDir : deps.root;

  deps.mkdir(dir);
  deps.rm(log);

  const command =
    name === "web"
      ? [...service.command, "--port", String(ports.web)]
      : service.command;
  const pid = deps.spawnDetached(command, { cwd, log });

  deps.writeFile(
    join(dir, `${name}.pid`),
    JSON.stringify({
      log,
      pid,
      port: ports[name],
      startedAt: new Date(deps.now()).toISOString(),
    }),
  );

  const result = await waitUntil(
    async (remaining) =>
      name === "api"
        ? apiReady(ports.api, deps)
        : webReady(ports.web, remaining, deps),
    {
      alive: () => deps.isAlive(pid),
      timeoutMs: name === "api" ? API_READY_MS : WEB_READY_MS,
    },
    deps,
  );

  if (result === "ready") {
    deps.log(`${name}: ready on port ${ports[name]} (pid ${pid}, log ${log})`);

    return true;
  }

  deps.log(
    `${name}: ${result === "died" ? "exited before it was ready" : "not ready in time"}, last ${LOG_TAIL_LINES} log lines:`,
  );
  deps.log(tailLines(deps.readFile(log) ?? ""));

  return false;
}

export function stateDir(env = process.env) {
  return `${env.TMPDIR ?? "/tmp"}/life-planner-stack`.replace("//", "/");
}

export function status(services, ports, deps) {
  for (const name of services) {
    const saved = readJson(deps.readFile(join(deps.stateDir(), `${name}.pid`)));
    const [listener] = deps.listeners(ports[name]);

    if (listener === undefined) {
      deps.log(`${name}: stopped (port ${ports[name]})`);
      continue;
    }

    const log =
      saved && deps.isAlive(saved.pid) ? saved.log : "none (started by hand)";

    deps.log(
      `${name}: running pid ${listener} port ${ports[name]} uptime ${deps.uptime(listener)} log ${log}`,
    );
  }

  return 0;
}

export async function stopService(name, ports, deps) {
  const service = SERVICES[name];
  const port = ports[name];
  const stateFile = join(deps.stateDir(), `${name}.pid`);
  const saved = readJson(deps.readFile(stateFile));
  const groups = saved && deps.isAlive(saved.pid) ? [saved.pid] : [];
  const targets = [];

  for (const listener of deps.listeners(port)) {
    if (groups.some((group) => processTree(group, deps).includes(listener))) {
      continue;
    }
    targets.push(
      ...processTree(
        resolveStopTarget(chainOf(listener, deps), service.processPattern),
        deps,
      ),
    );
  }

  const singles = [...new Set(targets)];

  for (const group of groups) {
    deps.kill(-group, "SIGTERM");
  }
  for (const pid of singles) {
    deps.kill(pid, "SIGTERM");
  }

  function gone() {
    return (
      !groups.some((group) => deps.isAlive(group)) &&
      !singles.some((pid) => deps.isAlive(pid)) &&
      deps.listeners(port).length === 0
    );
  }
  const result = await waitUntil(gone, { timeoutMs: STOP_WAIT_MS }, deps);

  if (result !== "ready") {
    for (const group of groups) {
      deps.kill(-group, "SIGKILL");
    }
    for (const pid of singles) {
      if (deps.isAlive(pid)) {
        deps.kill(pid, "SIGKILL");
      }
    }
  }

  deps.rm(stateFile);

  return {
    forced: result !== "ready",
    stopped: groups.length + singles.length > 0,
  };
}

export function tailLines(text, count = LOG_TAIL_LINES) {
  return text.trimEnd().split("\n").slice(-count).join("\n");
}

// Calls `check` until it returns true, the process dies (`alive`) or the time is up.
export async function waitUntil(
  check,
  { alive, intervalMs = POLL_MS, timeoutMs },
  deps,
) {
  const deadline = deps.now() + timeoutMs;

  for (;;) {
    if (await check(deadline - deps.now())) {
      return "ready";
    }
    if (alive && !alive()) {
      return "died";
    }
    if (deps.now() >= deadline) {
      return "timeout";
    }
    await deps.sleep(intervalMs);
  }
}

export function webPort(env = process.env) {
  try {
    const port = Number(new URL(env.E2E_WEB_URL ?? "").port);

    return port > 0 ? port : DEFAULT_WEB_PORT;
  } catch {
    return DEFAULT_WEB_PORT;
  }
}

// The page answers AND its bundle answers, so the first E2E flow does not pay the cold `--clear` bundle.
export async function webReady(port, remainingMs, deps) {
  const base = `http://localhost:${port}/`;
  const page = await deps.fetchText(base, 5000);

  if (page.status !== 200) {
    return false;
  }

  const bundle = bundleUrl(page.text, base);

  return bundle
    ? (await deps.fetchStatus(bundle, Math.max(remainingMs, 5000))) === 200
    : false;
}

// The servers outlive the restart, so they must not carry the heavy-step lock marker of this process.
function cleanEnv(env) {
  const copy = { ...env };

  delete copy[HEAVY_ENV];

  return copy;
}

function readJson(text) {
  try {
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

if (process.argv[1] && basename(process.argv[1]) === "stack.mjs") {
  main().then((code) => process.exit(code));
}
