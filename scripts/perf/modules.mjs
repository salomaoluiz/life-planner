const PERF_MODULES = [
  "activity",
  "financial",
  "investment",
  "stock",
  "family",
  "familyMember",
  "home",
  "auth",
  "configs",
  "notification",
  "travel",
  "routine",
];

// Paths whose change can move the numbers of every screen.
const SHARED =
  /^(src\/infrastructure\/|src\/application\/providers\/|src\/presentation\/components\/|app\/_layout\.tsx$|package\.json$|yarn\.lock$)/;

// A path segment (lower case, no extension) -> module.
const SEGMENT_TO_MODULE = {
  activity: "activity",
  auth: "auth",
  config: "configs",
  configs: "configs",
  family: "family",
  familymember: "familyMember",
  feedback: "home",
  financial: "financial",
  home: "home",
  integrations: "configs",
  investment: "investment",
  investments: "investment",
  invite: "auth",
  login: "auth",
  notification: "notification",
  "notification-settings": "notification",
  notifications: "notification",
  quickadd: "home",
  routine: "routine",
  routines: "routine",
  signup: "auth",
  stock: "stock",
  travel: "travel",
};

// Folders of `src/presentation/screens` whose `__perf__` tests belong to each module.
const MODULE_SCREENS = {
  activity: "Activity",
  auth: "(Login|Signup|Invite)",
  configs: "(Config|Integrations)",
  family: "Family",
  familyMember: "Family",
  financial: "Financial",
  home: "(Home|QuickAdd|Feedback)",
  investment: "Investment",
  notification: "Notifications",
  routine: "Routine",
  stock: "Stock",
  travel: "Travel",
};

const COVERAGE_TEST = "scripts/perf/coverage.test.ts";

function moduleForPath(file) {
  if (SHARED.test(file)) {
    return "all";
  }
  if (!file.startsWith("src/") && !file.startsWith("app/")) {
    return null;
  }
  for (const segment of file.split("/")) {
    const name = segment.replace(/\.[a-z]+$/, "").toLowerCase();
    const exact = SEGMENT_TO_MODULE[name];

    if (exact) {
      return exact;
    }
    if (file.startsWith("app/")) {
      const prefix = Object.keys(SEGMENT_TO_MODULE).find((key) =>
        name.startsWith(key),
      );

      if (prefix) {
        return SEGMENT_TO_MODULE[prefix];
      }
    }
  }

  return null;
}

function selectModules(files) {
  const selected = new Set();

  for (const file of files) {
    const mapped = moduleForPath(file);

    if (mapped === "all") {
      return [...PERF_MODULES];
    }
    if (mapped) {
      selected.add(mapped);
    }
  }

  return PERF_MODULES.filter((name) => selected.has(name));
}

// Jest path patterns: the `__perf__` folders of the modules' screens, plus the coverage test.
function testPathsFor(modules) {
  const folders = [
    ...new Set(modules.map((name) => MODULE_SCREENS[name]).filter(Boolean)),
  ];

  return [
    ...folders.map(
      (folder) => `src/presentation/screens/${folder}/.*__perf__/`,
    ),
    COVERAGE_TEST,
  ];
}

export { moduleForPath, PERF_MODULES, selectModules, testPathsFor };
