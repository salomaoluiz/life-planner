import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import { join, resolve } from "node:path";

import {
  main,
  MAX_AGE_MS,
  parseArgs,
  pruneStamps,
  verify,
} from "./verified.mjs";

function makeDeps(overrides = {}) {
  const stamps = new Map();
  const logs = [];
  const deps = {
    hasStamp: (path) => stamps.has(path),
    isClean: () => true,
    listStamps: () => [...stamps.keys()].map((path) => path.split("/").pop()),
    log: (line) => logs.push(line),
    now: () => 1_000_000_000,
    removeStamp: (path) => stamps.delete(path),
    run: jest.fn(async () => 0),
    stampDir: () => "/git/life-planner-verified",
    stampTime: (path) => stamps.get(path) ?? 0,
    treeHash: () => "tree1",
    writeStamp: (_dir, path) => stamps.set(path, 1_000_000_000),
    ...overrides,
  };

  return { deps, logs, stamps };
}

describe("parseArgs", () => {
  it("SHOULD split the name and the command around the separator", () => {
    expect(parseArgs(["lint", "--", "yarn", "lint"])).toEqual({
      command: ["yarn", "lint"],
      name: "lint",
    });
  });

  it("SHOULD refuse a missing command, separator or a bad name", () => {
    expect(parseArgs(["lint"])).toBeNull();
    expect(parseArgs(["lint", "--"])).toBeNull();
    expect(parseArgs(["lint", "yarn", "lint"])).toBeNull();
    expect(parseArgs(["../x", "--", "yarn"])).toBeNull();
    expect(parseArgs([])).toBeNull();
  });
});

describe("verify", () => {
  it("SHOULD run the command AND write the stamp WHEN there is no stamp (miss)", async () => {
    const { deps, stamps } = makeDeps();

    const code = await verify(
      { command: ["yarn", "lint"], name: "lint" },
      deps,
    );

    expect(code).toBe(0);
    expect(deps.run).toHaveBeenCalledWith(["yarn", "lint"]);
    expect([...stamps.keys()]).toEqual([
      "/git/life-planner-verified/lint-tree1",
    ]);
  });

  it("SHOULD skip the command WHEN the same clean tree already passed (hit)", async () => {
    const { deps, logs, stamps } = makeDeps();
    stamps.set("/git/life-planner-verified/lint-tree1", 1_000_000_000);

    const code = await verify(
      { command: ["yarn", "lint"], name: "lint" },
      deps,
    );

    expect(code).toBe(0);
    expect(deps.run).not.toHaveBeenCalled();
    expect(logs).toEqual(["lint: already passed on this tree, skipped"]);
  });

  it("SHOULD run again WHEN the tree hash changed", async () => {
    const { deps, stamps } = makeDeps({ treeHash: () => "tree2" });
    stamps.set("/git/life-planner-verified/lint-tree1", 1_000_000_000);

    await verify({ command: ["yarn", "lint"], name: "lint" }, deps);

    expect(deps.run).toHaveBeenCalled();
  });

  it("SHOULD run AND not stamp WHEN the working tree is dirty", async () => {
    const { deps, logs, stamps } = makeDeps({ isClean: () => false });
    stamps.set("/git/life-planner-verified/lint-tree1", 1_000_000_000);

    const code = await verify(
      { command: ["yarn", "lint"], name: "lint" },
      deps,
    );

    expect(code).toBe(0);
    expect(deps.run).toHaveBeenCalled();
    expect(stamps.size).toBe(1);
    expect(logs).toEqual(["lint: the working tree is not clean, not stamped"]);
  });

  it("SHOULD return the exit code AND not stamp WHEN the command fails", async () => {
    const { deps, stamps } = makeDeps({ run: jest.fn(async () => 1) });

    const code = await verify(
      { command: ["yarn", "lint"], name: "lint" },
      deps,
    );

    expect(code).toBe(1);
    expect(stamps.size).toBe(0);
  });

  it("SHOULD not stamp WHEN the tree changed while the command ran", async () => {
    let clean = true;
    const { deps, stamps } = makeDeps({
      isClean: () => clean,
      run: jest.fn(async () => {
        clean = false;

        return 0;
      }),
    });

    await verify({ command: ["yarn", "lint"], name: "lint" }, deps);

    expect(stamps.size).toBe(0);
  });

  it("SHOULD remove stamps older than 7 days WHEN a new one is written (cleanup)", async () => {
    const { deps, stamps } = makeDeps();
    stamps.set(
      "/git/life-planner-verified/lint-old",
      1_000_000_000 - MAX_AGE_MS - 1,
    );
    stamps.set("/git/life-planner-verified/lint-recent", 1_000_000_000 - 1000);

    await verify({ command: ["yarn", "lint"], name: "lint" }, deps);

    expect([...stamps.keys()].sort()).toEqual([
      "/git/life-planner-verified/lint-recent",
      "/git/life-planner-verified/lint-tree1",
    ]);
  });
});

describe("pruneStamps", () => {
  it("SHOULD keep every stamp inside the age limit", () => {
    const { deps, stamps } = makeDeps();
    stamps.set("/d/a-1", 1_000_000_000 - MAX_AGE_MS);

    pruneStamps("/d", 1_000_000_000, deps);

    expect(stamps.size).toBe(1);
  });
});

describe("main", () => {
  it("SHOULD print usage AND exit 2 WHEN the arguments are wrong", async () => {
    const write = jest
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);

    expect(await main(["lint"], makeDeps().deps)).toBe(2);
    expect(write).toHaveBeenCalledWith(expect.stringContaining("usage:"));

    write.mockRestore();
  });

  it("SHOULD verify WHEN the arguments are right", async () => {
    const { deps } = makeDeps();

    expect(await main(["lint", "--", "yarn", "lint"], deps)).toBe(0);
    expect(deps.run).toHaveBeenCalled();
  });
});

describe("verified.mjs in a real repository", () => {
  const script = resolve(__dirname, "verified.mjs");
  function git(cwd, ...args) {
    return spawnSync(
      "git",
      ["-c", "user.name=test", "-c", "user.email=test@example.com", ...args],
      { cwd, encoding: "utf8" },
    );
  }
  function run(cwd, env) {
    return spawnSync("node", [script, "check", "--", "node", "-e", "0"], {
      cwd,
      encoding: "utf8",
      env,
    });
  }

  it("SHOULD skip on the second run of a clean tree AND run again after a change", () => {
    const repo = mkdtempSync(join(os.tmpdir(), "verified-repo-"));
    const env = {
      ...process.env,
      TMPDIR: mkdtempSync(join(os.tmpdir(), "heavy-")),
    };
    delete env.LIFE_PLANNER_HEAVY_LOCK;
    git(repo, "init", "-q");
    writeFileSync(join(repo, "a.txt"), "a");
    git(repo, "add", "a.txt");
    git(repo, "commit", "-q", "-m", "init");

    expect(run(repo, env).stdout).not.toContain("skipped");
    expect(run(repo, env).stdout).toContain(
      "check: already passed on this tree, skipped",
    );

    writeFileSync(join(repo, "a.txt"), "changed");
    git(repo, "commit", "-q", "-am", "change");

    expect(run(repo, env).stdout).not.toContain("skipped");
  });
});
