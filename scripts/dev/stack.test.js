import {
  API_READY_MS,
  apiPort,
  apiReady,
  applyMigrations,
  bundleUrl,
  chainOf,
  main,
  parseArgs,
  parsePendingMigrations,
  processTree,
  realDeps,
  resolveStopTarget,
  restart,
  scanDestructive,
  SERVICES,
  startService,
  stateDir,
  status,
  stopService,
  tailLines,
  waitUntil,
  webPort,
  webReady,
} from "./stack.mjs";

const PORTS = { api: 3000, web: 8081 };

// Fake machine: processes by pid, listeners by port, a clock that moves with sleep.
function makeDeps(overrides = {}) {
  const files = {};
  const logs = [];
  const killed = [];
  const alive = new Set();
  const clock = { time: 0 };
  const deps = {
    backendDir: "/work/life-planner-back",
    children: () => [],
    env: {},
    exists: () => true,
    fetchStatus: jest.fn(async () => 200),
    fetchText: jest.fn(async () => ({
      status: 200,
      text: '<script src="/index.bundle?platform=web&amp;dev=true"></script>',
    })),
    isAlive: (pid) => alive.has(Math.abs(pid)),
    kill: jest.fn((pid, signal) => {
      killed.push([pid, signal]);
    }),
    listeners: () => [],
    log: (line) => logs.push(line),
    mkdir: jest.fn(),
    now: () => clock.time,
    processInfo: () => null,
    readFile: (path) => files[path] ?? null,
    rm: (path) => delete files[path],
    root: "/work/life-planner",
    run: jest.fn(() => ({ output: "", status: 0 })),
    sleep: async (ms) => {
      clock.time += ms;
    },
    spawnDetached: jest.fn(() => 900),
    stateDir: () => "/tmp/life-planner-stack",
    uptime: () => "01:02:03",
    writeFile: (path, text) => {
      files[path] = text;
    },
    ...overrides,
  };

  return { alive, clock, deps, files, killed, logs };
}

describe("parseArgs", () => {
  it("SHOULD default to both services AND read the flags", () => {
    expect(parseArgs(["restart"])).toEqual({
      allowDestructive: false,
      command: "restart",
      migrate: false,
      services: ["api", "web"],
    });
    expect(
      parseArgs(["restart", "--api", "--migrate", "--allow-destructive"]),
    ).toEqual({
      allowDestructive: true,
      command: "restart",
      migrate: true,
      services: ["api"],
    });
  });

  it("SHOULD refuse an unknown command or flag", () => {
    expect(parseArgs([])).toBeNull();
    expect(parseArgs(["kill"])).toBeNull();
    expect(parseArgs(["stop", "--force"])).toBeNull();
  });
});

describe("ports", () => {
  it("SHOULD read PORT from the backend .env AND default to 3000", () => {
    expect(apiPort("A=1\nPORT=3456\n")).toBe(3456);
    expect(apiPort('PORT="4000"')).toBe(4000);
    expect(apiPort("# PORT=1\nOTHER=2")).toBe(3000);
    expect(apiPort(null)).toBe(3000);
  });

  it("SHOULD read the web port from E2E_WEB_URL AND default to 8081", () => {
    expect(webPort({ E2E_WEB_URL: "http://localhost:19006" })).toBe(19006);
    expect(webPort({ E2E_WEB_URL: "http://localhost" })).toBe(8081);
    expect(webPort({ E2E_WEB_URL: "nope" })).toBe(8081);
    expect(webPort({})).toBe(8081);
  });

  it("SHOULD keep the state folder inside TMPDIR", () => {
    expect(stateDir({ TMPDIR: "/var/tmp/" })).toBe(
      "/var/tmp/life-planner-stack",
    );
    expect(stateDir({})).toBe("/tmp/life-planner-stack");
  });
});

describe("bundleUrl", () => {
  it("SHOULD prefer the .bundle script AND decode the query", () => {
    const html =
      '<script src="/a.js"></script><script defer src="/x/index.bundle?platform=web&amp;dev=true"></script>';

    expect(bundleUrl(html, "http://localhost:8081/")).toBe(
      "http://localhost:8081/x/index.bundle?platform=web&dev=true",
    );
  });

  it("SHOULD fall back to the first script AND return null with none", () => {
    expect(bundleUrl('<script src="/a.js"></script>', "http://h/")).toBe(
      "http://h/a.js",
    );
    expect(bundleUrl("<html></html>", "http://h/")).toBeNull();
  });
});

describe("scanDestructive", () => {
  it("SHOULD find every destructive statement with file and line", () => {
    const sql = [
      "-- DROP TABLE ignored;",
      'CREATE TABLE "a" (id int);',
      'ALTER TABLE "a" DROP COLUMN "x";',
      "/* TRUNCATE ignored */",
      'ALTER TABLE "a"',
      '  ALTER COLUMN "y" SET DATA TYPE text;',
      'ALTER TABLE "a" RENAME COLUMN "y" TO "z";',
      "DELETE FROM a;",
      "TRUNCATE a;",
      "DROP TYPE old;",
      'DROP INDEX "i";',
      "DROP SCHEMA s;",
      "DROP TABLE t;",
    ].join("\n");

    const found = scanDestructive(sql, "m/migration.sql");

    expect(found.map((finding) => finding.line)).toEqual([
      3, 6, 7, 8, 9, 10, 11, 12, 13,
    ]);
    expect(found[0]).toEqual({
      file: "m/migration.sql",
      line: 3,
      statement: 'DROP COLUMN "x"',
    });
    expect(found[1].statement).toBe('ALTER COLUMN "y" SET DATA TYPE text');
  });

  it("SHOULD find nothing in an additive migration", () => {
    const sql =
      'CREATE TYPE "k" AS ENUM (\'A\');\nALTER TABLE "a" ADD COLUMN "k" "k";\nCREATE INDEX "i" ON "a"("k");\nALTER TYPE "k" ADD VALUE \'B\';';

    expect(scanDestructive(sql, "f")).toEqual([]);
  });
});

describe("parsePendingMigrations", () => {
  it("SHOULD list the migrations after the marker", () => {
    const output = [
      "2 migrations found in prisma/migrations",
      "",
      "Following migrations have not yet been applied:",
      "20261225100000_first",
      "20261225100100_second",
      "",
      "To apply migrations in development run prisma migrate dev.",
    ].join("\n");

    expect(parsePendingMigrations(output)).toEqual([
      "20261225100000_first",
      "20261225100100_second",
    ]);
  });

  it("SHOULD return nothing WHEN the database is up to date", () => {
    expect(parsePendingMigrations("Database schema is up to date!")).toEqual(
      [],
    );
  });
});

describe("process discovery", () => {
  const info = {
    10: { command: "node dist/main", pid: 10, ppid: 20 },
    20: {
      command: "node /x/node_modules/.bin/nest start --watch",
      pid: 20,
      ppid: 30,
    },
    30: { command: "yarn start:dev", pid: 30, ppid: 40 },
    40: { command: "-zsh", pid: 40, ppid: 1 },
  };

  it("SHOULD climb from the listener to the nest watcher AND not to the shell", () => {
    const { deps } = makeDeps({ processInfo: (pid) => info[pid] ?? null });
    const chain = chainOf(10, deps);

    expect(chain.map((entry) => entry.pid)).toEqual([10, 20, 30, 40]);
    expect(resolveStopTarget(chain, SERVICES.api.processPattern)).toBe(20);
  });

  it("SHOULD use the listener itself WHEN no watcher is in the chain", () => {
    expect(
      resolveStopTarget(
        [
          { command: "node server.js", pid: 5 },
          { command: "-zsh", pid: 6 },
        ],
        SERVICES.web.processPattern,
      ),
    ).toBe(5);
  });

  it("SHOULD find the expo watcher for the web", () => {
    expect(
      resolveStopTarget(
        [{ command: "node /x/.bin/expo start --web --clear", pid: 7 }],
        SERVICES.web.processPattern,
      ),
    ).toBe(7);
  });

  it("SHOULD list the target before its descendants", () => {
    const tree = { 10: [12], 20: [10, 11] };
    const { deps } = makeDeps({ children: (pid) => tree[pid] ?? [] });

    expect(processTree(20, deps)).toEqual([20, 10, 11, 12]);
  });
});

describe("waitUntil", () => {
  it("SHOULD return ready AS SOON AS the check passes", async () => {
    const { deps } = makeDeps();
    let calls = 0;

    const result = await waitUntil(
      async () => {
        calls += 1;

        return calls === 3;
      },
      { timeoutMs: 60_000 },
      deps,
    );

    expect(result).toBe("ready");
    expect(calls).toBe(3);
  });

  it("SHOULD stop WHEN the process died OR the time is up", async () => {
    const { deps } = makeDeps();

    expect(
      await waitUntil(
        async () => false,
        { alive: () => false, timeoutMs: 5000 },
        deps,
      ),
    ).toBe("died");
    expect(
      await waitUntil(
        async () => false,
        { alive: () => true, timeoutMs: 3000 },
        deps,
      ),
    ).toBe("timeout");
  });
});

describe("ready checks", () => {
  it("SHOULD call the API ready WHEN health answers 200 OR 503", async () => {
    for (const [status, expected] of [
      [200, true],
      [503, true],
      [500, false],
      [null, false],
    ]) {
      const { deps } = makeDeps({ fetchStatus: async () => status });

      expect(await apiReady(3000, deps)).toBe(expected);
    }
  });

  it("SHOULD ask the health route of the API port", async () => {
    const { deps } = makeDeps();

    await apiReady(3456, deps);

    expect(deps.fetchStatus).toHaveBeenCalledWith(
      "http://localhost:3456/api/v1/health",
      5000,
    );
  });

  it("SHOULD call the web ready only WHEN the page AND the bundle answer 200", async () => {
    const { deps } = makeDeps();

    expect(await webReady(8081, 300_000, deps)).toBe(true);
    expect(deps.fetchStatus).toHaveBeenCalledWith(
      "http://localhost:8081/index.bundle?platform=web&dev=true",
      300_000,
    );
  });

  it("SHOULD NOT call the web ready WHEN the bundle fails, the page fails or has no script", async () => {
    expect(
      await webReady(
        8081,
        1000,
        makeDeps({ fetchStatus: async () => 500 }).deps,
      ),
    ).toBe(false);
    expect(
      await webReady(
        8081,
        1000,
        makeDeps({ fetchText: async () => ({ status: 503, text: "" }) }).deps,
      ),
    ).toBe(false);
    expect(
      await webReady(
        8081,
        1000,
        makeDeps({ fetchText: async () => ({ status: 200, text: "<html/>" }) })
          .deps,
      ),
    ).toBe(false);
  });
});

describe("stopService", () => {
  it("SHOULD stop the watcher first, then its children, AND leave the shell alone", async () => {
    const info = {
      10: { command: "node dist/main", pid: 10, ppid: 20 },
      20: { command: "node nest start --watch", pid: 20, ppid: 40 },
      40: { command: "-zsh", pid: 40, ppid: 1 },
    };
    let listening = true;
    const { alive, deps, killed } = makeDeps({
      children: (pid) => (pid === 20 ? [10] : []),
      listeners: () => (listening ? [10] : []),
      processInfo: (pid) => info[pid] ?? null,
    });
    [10, 20, 40].forEach((pid) => alive.add(pid));
    deps.kill.mockImplementation((pid, signal) => {
      killed.push([pid, signal]);
      alive.delete(pid);
      listening = false;
    });

    const result = await stopService("api", PORTS, deps);

    expect(killed).toEqual([
      [20, "SIGTERM"],
      [10, "SIGTERM"],
    ]);
    expect(result).toEqual({ forced: false, stopped: true });
  });

  it("SHOULD stop the process group saved by the script AND remove the pid file", async () => {
    const { alive, deps, files, killed } = makeDeps({
      listeners: () => [],
    });
    files["/tmp/life-planner-stack/web.pid"] = JSON.stringify({
      log: "l",
      pid: 900,
    });
    alive.add(900);
    deps.kill.mockImplementation((pid, signal) => {
      killed.push([pid, signal]);
      alive.delete(Math.abs(pid));
    });

    const result = await stopService("web", PORTS, deps);

    expect(killed).toEqual([[-900, "SIGTERM"]]);
    expect(files["/tmp/life-planner-stack/web.pid"]).toBeUndefined();
    expect(result.stopped).toBe(true);
  });

  it("SHOULD send SIGKILL WHEN the process is still there after 10 s", async () => {
    const { alive, deps, killed } = makeDeps({
      listeners: () => [10],
      processInfo: (pid) => ({ command: "node server.js", pid, ppid: 1 }),
    });
    alive.add(10);

    const result = await stopService("api", PORTS, deps);

    expect(killed).toEqual([
      [10, "SIGTERM"],
      [10, "SIGKILL"],
    ]);
    expect(result.forced).toBe(true);
  });

  it("SHOULD report that nothing was running", async () => {
    const { deps, killed } = makeDeps();

    expect(await stopService("api", PORTS, deps)).toEqual({
      forced: false,
      stopped: false,
    });
    expect(killed).toEqual([]);
  });
});

describe("startService", () => {
  it("SHOULD start the api detached, save the pid file AND wait for the health route", async () => {
    const { alive, deps, files, logs } = makeDeps();
    alive.add(900);

    expect(await startService("api", PORTS, deps)).toBe(true);
    expect(deps.spawnDetached).toHaveBeenCalledWith(["yarn", "start:dev"], {
      cwd: "/work/life-planner-back",
      log: "/tmp/life-planner-stack/api.log",
    });
    expect(JSON.parse(files["/tmp/life-planner-stack/api.pid"])).toMatchObject({
      pid: 900,
      port: 3000,
    });
    expect(logs[0]).toContain("api: ready on port 3000");
  });

  it("SHOULD start the web with the cache cleared AND its port", async () => {
    const { alive, deps } = makeDeps();
    alive.add(900);

    await startService("web", PORTS, deps);

    expect(deps.spawnDetached).toHaveBeenCalledWith(
      ["yarn", "web", "--clear", "--port", "8081"],
      { cwd: "/work/life-planner", log: "/tmp/life-planner-stack/web.log" },
    );
  });

  it("SHOULD print the last 30 log lines WHEN the server is not ready in time", async () => {
    const lines = Array.from(
      { length: 50 },
      (_, index) => `line ${index}`,
    ).join("\n");
    const { alive, clock, deps, files, logs } = makeDeps({
      fetchStatus: async () => 500,
    });
    alive.add(900);
    files["/tmp/life-planner-stack/api.log"] = lines;
    deps.rm = () => {};

    expect(await startService("api", PORTS, deps)).toBe(false);
    expect(clock.time).toBeGreaterThanOrEqual(API_READY_MS);
    expect(logs[0]).toContain("not ready in time");
    expect(logs[1].split("\n")).toHaveLength(30);
    expect(logs[1]).toContain("line 49");
  });

  it("SHOULD stop waiting WHEN the server exits", async () => {
    const { deps, logs } = makeDeps({ fetchStatus: async () => null });

    expect(await startService("api", PORTS, deps)).toBe(false);
    expect(logs[0]).toContain("exited before it was ready");
  });
});

describe("restart", () => {
  const options = {
    allowDestructive: false,
    command: "restart",
    migrate: true,
    services: ["api"],
  };
  const statusOutput =
    "Following migrations have not yet been applied:\n20261225100000_first\n";

  function runner(sql, statusText = statusOutput) {
    return jest.fn((command) =>
      command[2] === "migrate" && command[3] === "status"
        ? { output: statusText, status: 1 }
        : { output: "", status: 0 },
    );
  }

  function withMigration(sql, extra = {}) {
    const made = makeDeps({ run: runner(sql), ...extra });
    made.files[
      "/work/life-planner-back/prisma/migrations/20261225100000_first/migration.sql"
    ] = sql;
    made.alive.add(900);

    return made;
  }

  it("SHOULD stop, generate, deploy AND start WHEN the migration is additive", async () => {
    const { deps, logs } = withMigration('ALTER TABLE "a" ADD COLUMN "b" int;');

    expect(await restart(options, PORTS, deps)).toBe(0);
    expect(
      deps.run.mock.calls.map(([command]) => command.slice(1).join(" ")),
    ).toEqual([
      "prisma migrate status",
      "prisma generate",
      "prisma migrate deploy",
    ]);
    expect(deps.spawnDetached).toHaveBeenCalledTimes(1);
    expect(logs).toContain("api: migrations applied");
  });

  it("SHOULD exit 3, print the statement AND apply nothing WHEN the migration is destructive", async () => {
    const { deps, killed, logs } = withMigration(
      'ALTER TABLE "a"\nDROP COLUMN "b";',
    );

    expect(await restart(options, PORTS, deps)).toBe(3);
    expect(deps.run).toHaveBeenCalledTimes(1);
    expect(deps.spawnDetached).not.toHaveBeenCalled();
    expect(killed).toEqual([]);
    expect(logs.join("\n")).toContain(
      'prisma/migrations/20261225100000_first/migration.sql:2: DROP COLUMN "b"',
    );
  });

  it("SHOULD apply it WHEN --allow-destructive is given", async () => {
    const { deps } = withMigration('ALTER TABLE "a" DROP COLUMN "b";');

    expect(
      await restart({ ...options, allowDestructive: true }, PORTS, deps),
    ).toBe(0);
    expect(deps.run).toHaveBeenCalledTimes(3);
  });

  it("SHOULD exit 2 WHEN the migration status cannot be read", async () => {
    const { deps, logs } = withMigration("", {
      run: jest.fn(() => ({
        output: "Error: P1001 cannot reach database",
        status: 1,
      })),
    });

    expect(await restart(options, PORTS, deps)).toBe(2);
    expect(logs[0]).toContain("could not read the migration status");
  });

  it("SHOULD apply nothing WHEN the database is up to date", async () => {
    const { deps } = makeDeps({
      run: jest.fn(() => ({
        output: "Database schema is up to date!",
        status: 0,
      })),
    });
    deps.isAlive = () => true;

    expect(await restart(options, PORTS, deps)).toBe(0);
  });

  it("SHOULD exit 2 WHEN generate fails", async () => {
    const { deps, logs } = withMigration("ALTER TABLE a ADD COLUMN b int;");
    deps.run.mockImplementation((command) =>
      command[2] === "generate"
        ? { output: "boom", status: 1 }
        : { output: statusOutput, status: 1 },
    );

    expect(await restart(options, PORTS, deps)).toBe(2);
    expect(logs.at(-1)).toContain("prisma generate failed: boom");
    expect(deps.spawnDetached).not.toHaveBeenCalled();
  });

  it("SHOULD ignore --migrate for a web only restart", async () => {
    const { alive, deps, logs } = makeDeps();
    alive.add(900);

    expect(await restart({ ...options, services: ["web"] }, PORTS, deps)).toBe(
      0,
    );
    expect(deps.run).not.toHaveBeenCalled();
    expect(logs[0]).toContain("--migrate only applies to the api");
  });

  it("SHOULD stop AND start the api before the web", async () => {
    const { alive, deps } = makeDeps();
    alive.add(900);

    await restart(
      { ...options, migrate: false, services: ["api", "web"] },
      PORTS,
      deps,
    );

    expect(
      deps.spawnDetached.mock.calls.map(([command]) => command[1]),
    ).toEqual(["start:dev", "web"]);
  });

  it("SHOULD return 2 WHEN a server does not start", async () => {
    const { deps } = makeDeps({ fetchStatus: async () => null });

    expect(await restart({ ...options, migrate: false }, PORTS, deps)).toBe(2);
  });
});

describe("applyMigrations", () => {
  it("SHOULD return null WHEN both commands pass", () => {
    expect(applyMigrations(makeDeps().deps)).toBeNull();
  });
});

describe("status", () => {
  it("SHOULD print pid, port, uptime AND log for a running server", () => {
    const { alive, deps, files, logs } = makeDeps({
      listeners: (port) => (port === 3000 ? [123] : []),
    });
    files["/tmp/life-planner-stack/api.pid"] = JSON.stringify({
      log: "/tmp/life-planner-stack/api.log",
      pid: 900,
    });
    alive.add(900);

    status(["api", "web"], PORTS, deps);

    expect(logs).toEqual([
      "api: running pid 123 port 3000 uptime 01:02:03 log /tmp/life-planner-stack/api.log",
      "web: stopped (port 8081)",
    ]);
  });

  it("SHOULD say a server started by hand has no log", () => {
    const { deps, logs } = makeDeps({ listeners: () => [5] });

    status(["web"], PORTS, deps);

    expect(logs[0]).toContain("log none (started by hand)");
  });
});

describe("main", () => {
  it("SHOULD print usage AND exit 2 WHEN the command is unknown", async () => {
    const { deps, logs } = makeDeps();

    expect(await main(["dance"], deps)).toBe(2);
    expect(logs[0]).toContain("usage:");
  });

  it("SHOULD exit 2 with one line WHEN the backend folder is missing", async () => {
    const { deps, logs } = makeDeps({ exists: () => false });

    expect(await main(["restart", "--api"], deps)).toBe(2);
    expect(logs).toEqual(["../life-planner-back not found"]);
  });

  it("SHOULD read the API port from the backend .env for status", async () => {
    const { deps, files, logs } = makeDeps();
    files["/work/life-planner-back/.env"] = "PORT=3999";

    expect(await main(["status", "--api"], deps)).toBe(0);
    expect(logs).toEqual(["api: stopped (port 3999)"]);
  });

  it("SHOULD stop the services AND say what happened", async () => {
    const { deps, logs } = makeDeps();

    expect(await main(["stop"], deps)).toBe(0);
    expect(logs).toEqual(["api: was not running", "web: was not running"]);
  });

  it("SHOULD restart through the restart flow", async () => {
    const { alive, deps } = makeDeps();
    alive.add(900);

    expect(await main(["restart", "--web"], deps)).toBe(0);
  });
});

describe("tailLines", () => {
  it("SHOULD keep the last lines", () => {
    expect(tailLines("a\nb\nc\n", 2)).toBe("b\nc");
  });
});

describe("realDeps", () => {
  it("SHOULD resolve the backend as the sibling folder AND report a free port as no listener", () => {
    const deps = realDeps({ TMPDIR: "/tmp" }, "/work/life-planner");

    expect(deps.backendDir).toBe("/work/life-planner-back");
    expect(deps.stateDir()).toBe("/tmp/life-planner-stack");
    expect(deps.listeners(1)).toEqual([]);
    expect(deps.isAlive(process.pid)).toBe(true);
    expect(deps.processInfo(process.pid).pid).toBe(process.pid);
  });
});
