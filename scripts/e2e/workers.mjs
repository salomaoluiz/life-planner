const DEFAULT_SECONDS = 40;
const DEFAULT_WORKERS = 6;
export const RETRY_WORKERS = 3;

// Last known duration (seconds) per flow file, read from a Maestro JUnit report.
export function parseDurations(xml) {
  const durations = {};
  for (const match of xml.matchAll(/<testcase\b([^>]*?)(?:\/>|>)/g)) {
    const file = /\bfile="([^"]+)"/.exec(match[1]);
    const time = /\btime="([\d.]+)"/.exec(match[1]);
    if (file && time) {
      durations[file[1]] = Number(time[1]);
    }
  }
  return durations;
}

export function resolveWorkers({ env, option }) {
  const value = Number(option ?? env.E2E_WORKERS);
  return Number.isInteger(value) && value >= 1 ? value : DEFAULT_WORKERS;
}

const GIGABYTE = 1024 ** 3;
const WORKERS_BY_MEMORY = [
  { minGigabytes: 6, workers: DEFAULT_WORKERS },
  { minGigabytes: 4, workers: 4 },
  { minGigabytes: 0, workers: RETRY_WORKERS },
];

// Workers and the one-line reason for summary.md. An explicit --workers / E2E_WORKERS always wins;
// (no note then: the owner chose it); without macOS memory data (Linux, CI) the default stays.
export function chooseWorkers({ availableBytes, env, option }) {
  const explicit = Number(option ?? env.E2E_WORKERS);

  if (Number.isInteger(explicit) && explicit >= 1) {
    return { note: null, workers: explicit };
  }

  if (availableBytes === null || availableBytes === undefined) {
    return {
      note: `${DEFAULT_WORKERS} workers (default)`,
      workers: DEFAULT_WORKERS,
    };
  }

  const gigabytes = availableBytes / GIGABYTE;
  const { workers } = WORKERS_BY_MEMORY.find(
    (tier) => gigabytes >= tier.minGigabytes,
  );

  return {
    note: `${workers} workers (${gigabytes.toFixed(1)} GB of memory available)`,
    workers,
  };
}

// Available memory on macOS (fix-13): free + inactive + speculative pages of `vm_stat`, in bytes.
export function parseAvailableMemory(vmStat) {
  const pageSize = Number(/page size of (\d+) bytes/.exec(vmStat)?.[1]);
  const pages = ["free", "inactive", "speculative"].map((name) =>
    Number(new RegExp(`^Pages ${name}:\\s+(\\d+)`, "m").exec(vmStat)?.[1]),
  );

  if (!pageSize || pages.some((count) => !Number.isFinite(count))) {
    return null;
  }

  return pages.reduce((sum, count) => sum + count, 0) * pageSize;
}

// Greedy, longest first, onto the worker with the smallest total, so heavy flows land on different workers.
export function splitFlows(files, durations, workers) {
  const groups = Array.from({ length: workers }, () => ({
    files: [],
    seconds: 0,
  }));
  const weighted = files
    .map((file) => ({ file, seconds: durations[file] ?? DEFAULT_SECONDS }))
    .sort((a, b) => b.seconds - a.seconds || a.file.localeCompare(b.file));
  for (const { file, seconds } of weighted) {
    const target = groups.reduce((best, group) =>
      group.seconds < best.seconds ? group : best,
    );
    target.files.push(file);
    target.seconds += seconds;
  }
  return groups.map((group) => group.files).filter((list) => list.length > 0);
}
