import { CACHE_ARGS, main, selectLintFiles } from "./lint-changed.mjs";

describe("selectLintFiles", () => {
  function exists() {
    return true;
  }

  it("SHOULD keep only existing TypeScript files, sorted AND without duplicates", () => {
    expect(
      selectLintFiles(
        [
          "src/b.tsx",
          "src/b.tsx",
          "README.md",
          "src/a.ts",
          "package.json",
          ".claude/x.ts",
        ],
        exists,
      ),
    ).toEqual(["src/a.ts", "src/b.tsx"]);
  });

  it("SHOULD drop deleted files", () => {
    expect(selectLintFiles(["src/b.tsx"], () => false)).toEqual([]);
  });
});

describe("main", () => {
  function runner(stdoutByCommand, status = 0) {
    return jest.fn((command, args) => ({
      status,
      stdout: stdoutByCommand[`${command} ${args[0]}`] ?? "",
    }));
  }

  it("SHOULD run eslint with the cache on the changed files", () => {
    const write = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    const run = runner({ "git diff": "src/c.ts\n", "git ls-files": "" }, 3);

    const code = main(run, () => true);

    expect(code).toBe(3);
    expect(run).toHaveBeenLastCalledWith(
      "yarn",
      ["eslint", "--no-warn-ignored", ...CACHE_ARGS, "src/c.ts"],
      { stdio: "inherit" },
    );

    write.mockRestore();
  });

  it("SHOULD say so AND exit 0 WHEN nothing changed", () => {
    const write = jest
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);

    expect(main(runner({}), () => true)).toBe(0);
    expect(write).toHaveBeenCalledWith(
      "lint:changed: no changed TypeScript files\n",
    );

    write.mockRestore();
  });
});
