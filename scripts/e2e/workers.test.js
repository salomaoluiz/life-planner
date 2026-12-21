import {
  chooseWorkers,
  parseAvailableMemory,
  parseDurations,
  resolveWorkers,
  splitFlows,
} from "./workers.mjs";

describe("splitFlows", () => {
  it("SHOULD put the heaviest flows on different workers", () => {
    const durations = {
      "a.yaml": 160,
      "b.yaml": 150,
      "c.yaml": 10,
      "d.yaml": 5,
    };

    expect(
      splitFlows(["a.yaml", "b.yaml", "c.yaml", "d.yaml"], durations, 2),
    ).toEqual([
      ["a.yaml", "d.yaml"],
      ["b.yaml", "c.yaml"],
    ]);
  });

  it("SHOULD count 40s for flows with no known duration AND drop empty workers", () => {
    expect(splitFlows(["a.yaml"], {}, 3)).toEqual([["a.yaml"]]);
    expect(splitFlows(["a.yaml", "b.yaml"], { "a.yaml": 100 }, 2)).toEqual([
      ["a.yaml"],
      ["b.yaml"],
    ]);
  });
});

describe("parseDurations", () => {
  it("SHOULD read file and time of every testcase", () => {
    const xml =
      '<testsuite><testcase id="x" file="e2e/flows/a.yaml" time="33.677" status="SUCCESS"></testcase><testcase file="e2e/flows/b.yaml" time="2" /></testsuite>';

    expect(parseDurations(xml)).toEqual({
      "e2e/flows/a.yaml": 33.677,
      "e2e/flows/b.yaml": 2,
    });
  });
});

describe("resolveWorkers", () => {
  it("SHOULD prefer the option, then E2E_WORKERS, then 6", () => {
    expect(resolveWorkers({ env: { E2E_WORKERS: "3" }, option: "4" })).toBe(4);
    expect(resolveWorkers({ env: { E2E_WORKERS: "3" } })).toBe(3);
    expect(resolveWorkers({ env: {} })).toBe(6);
    expect(resolveWorkers({ env: { E2E_WORKERS: "x" }, option: "0" })).toBe(6);
  });
});

const VM_STAT = `Mach Virtual Memory Statistics: (page size of 16384 bytes)
Pages free:                               100000.
Pages active:                             200000.
Pages inactive:                           150000.
Pages speculative:                         50000.
Pages wired down:                         300000.
`;

describe("parseAvailableMemory", () => {
  it("SHOULD add free, inactive and speculative pages times the page size", () => {
    expect(parseAvailableMemory(VM_STAT)).toBe(300000 * 16384);
  });

  it("SHOULD return null WHEN the output is not vm_stat", () => {
    expect(parseAvailableMemory("")).toBeNull();
    expect(parseAvailableMemory("page size of 16384 bytes")).toBeNull();
  });
});

describe("chooseWorkers", () => {
  function gigabytes(count) {
    return count * 1024 ** 3;
  }

  it("SHOULD pick 6, 4 or 3 workers by the available memory", () => {
    expect(
      chooseWorkers({ availableBytes: gigabytes(6), env: {} }).workers,
    ).toBe(6);
    expect(
      chooseWorkers({ availableBytes: gigabytes(5.9), env: {} }).workers,
    ).toBe(4);
    expect(
      chooseWorkers({ availableBytes: gigabytes(4), env: {} }).workers,
    ).toBe(4);
    expect(
      chooseWorkers({ availableBytes: gigabytes(3.9), env: {} }).workers,
    ).toBe(3);
  });

  it("SHOULD say the memory in the note", () => {
    expect(
      chooseWorkers({ availableBytes: gigabytes(3.5), env: {} }).note,
    ).toBe("3 workers (3.5 GB of memory available)");
  });

  it("SHOULD keep --workers and E2E_WORKERS above the memory", () => {
    expect(
      chooseWorkers({ availableBytes: gigabytes(1), env: {}, option: "6" }),
    ).toEqual({ note: null, workers: 6 });
    expect(
      chooseWorkers({ availableBytes: gigabytes(1), env: { E2E_WORKERS: "2" } })
        .workers,
    ).toBe(2);
  });

  it("SHOULD keep the default of 6 WHEN memory is unknown (Linux, CI)", () => {
    expect(chooseWorkers({ availableBytes: null, env: {} })).toEqual({
      note: "6 workers (default)",
      workers: 6,
    });
  });
});
