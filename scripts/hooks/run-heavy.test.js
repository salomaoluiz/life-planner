import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import { join, resolve } from "node:path";

const script = resolve(__dirname, "run-heavy.mjs");

function run(env, ...command) {
  return spawnSync("node", [script, ...command], { encoding: "utf8", env });
}

function setup() {
  const tmp = mkdtempSync(join(os.tmpdir(), "heavy-"));
  const env = {
    ...process.env,
    HEAVY_NOTICE_MS: "100",
    HEAVY_POLL_MS: "50",
    TMPDIR: tmp,
  };
  delete env.LIFE_PLANNER_HEAVY_LOCK;

  return { env, lock: join(tmp, "life-planner-heavy.lock") };
}

describe("run-heavy", () => {
  beforeEach(() => jest.useRealTimers());

  it("SHOULD keep the exit code and stream the output of the command", () => {
    const { env, lock } = setup();

    const result = run(env, "node", "-e", "console.log('hi'); process.exit(3)");

    expect(result.status).toBe(3);
    expect(result.stdout).toContain("hi");
    expect(existsSync(lock)).toBe(false);
  });

  it("SHOULD print usage WHEN no command is given", () => {
    const { env } = setup();

    expect(run(env).status).toBe(2);
  });

  it("SHOULD take over a lock whose pid is dead", () => {
    const { env, lock } = setup();
    writeFileSync(
      lock,
      JSON.stringify({ command: "x", pid: 2 ** 22 + 1, repo: "r" }),
    );

    const result = run(env, "node", "-e", "0");

    expect(result.stdout).toContain("Taking over a stale heavy-step lock");
    expect(result.status).toBe(0);
  });

  it("SHOULD wait for a live holder and run after it is gone", async () => {
    const { env, lock } = setup();
    const holder = spawn("node", ["-e", "setTimeout(() => {}, 30000)"]);
    writeFileSync(
      lock,
      JSON.stringify({ command: "yarn test", pid: holder.pid, repo: "other" }),
    );

    const child = spawn("node", [script, "node", "-e", "console.log('ran')"], {
      env,
    });
    let out = "";
    child.stdout.on("data", (data) => (out += data));
    await new Promise((done) => setTimeout(done, 500));

    expect(out).toContain(`Waiting for yarn test in other (pid ${holder.pid})`);
    expect(out).not.toContain("ran");

    holder.kill();
    await new Promise((done) => child.on("close", done));

    expect(out).toContain("ran");
    expect(existsSync(lock)).toBe(false);
  });

  it("SHOULD run a nested call directly WHEN the lock is already held", () => {
    const { env, lock } = setup();
    const inner = `require('node:child_process').spawnSync('node',[${JSON.stringify(script)},'node','-e',"console.log('nested')"],{stdio:'inherit'})`;

    const result = run(env, "node", "-e", inner);

    expect(result.stdout).toContain("nested");
    expect(result.status).toBe(0);
    expect(existsSync(lock)).toBe(false);
  });

  it("SHOULD hold the lock while running AND release it on SIGINT", async () => {
    const { env, lock } = setup();
    const child = spawn(
      "node",
      [script, "node", "-e", "setTimeout(() => {}, 30000)"],
      { env },
    );
    await new Promise((done) => setTimeout(done, 500));

    expect(JSON.parse(readFileSync(lock, "utf8")).pid).toBe(child.pid);

    child.kill("SIGINT");
    await new Promise((done) => child.on("close", done));

    expect(existsSync(lock)).toBe(false);
  });
});
