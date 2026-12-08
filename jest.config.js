/* eslint-disable no-undef */

// Heavy steps run one at a time on the machine (scripts/hooks/run-heavy.mjs), so Jest stays small too.
const requestedWorkers = Number.parseInt(
  process.env.JEST_MAX_WORKERS ?? "",
  10,
);
const maxWorkers = requestedWorkers > 0 ? requestedWorkers : 2;

module.exports = {
  collectCoverageFrom: [
    "src/**/*.{js,jsx,ts,tsx}",
    "!src/**/*.d.ts",
    "!src/**/mocks/**/*.stories.tsx",
    "!**/*.fixture.ts",
    "!**/*.fixture.tsx",
    "!**/*.mocks.tsx",
    "!**/*.mocks.ts",
  ],
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
  maxWorkers,
  moduleDirectories: ["node_modules", "src"],
  moduleNameMapper: {
    "\\.svg": "<rootDir>/tests/svgMock.ts",
  },
  preset: "jest-expo",
  setupFilesAfterEnv: ["<rootDir>/tests/setup.tsx"],
  testPathIgnorePatterns: ["/node_modules/", "/tests/", "/.claude/worktrees/"],
  modulePathIgnorePatterns: ["/.claude/worktrees/"],
  workerIdleMemoryLimit: "1GB",
  transform: {
    "\\.mjs$": ["babel-jest", { presets: ["babel-preset-expo"] }],
  },
  transformIgnorePatterns: ["jest-runner"],
};
