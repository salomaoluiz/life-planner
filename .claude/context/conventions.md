# Conventions, lint & workflow

## Naming (actual repo practice)

| Kind                                       | Naming                                          | Example                                                                             |
| ------------------------------------------ | ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| Entity / Model / DTO / UIModel class files | PascalCase                                      | `AccountEntity.ts`, `AccountModel.ts`, `AccountDTO.ts`, `AccountUIModel.ts`         |
| Use cases                                  | camelCase + `UseCase`                           | `createAccountUseCase.ts`                                                           |
| Repository interface / impl / datasource   | camelCase                                       | `financialAccountRepository.ts`, `accountRepositoryImpl.ts`, `accountDatasource.ts` |
| Per-method files                           | camelCase verb                                  | `getAccounts.ts`                                                                    |
| Components / screens                       | PascalCase folder + `index.tsx` (+ `styles.ts`) | `NewAccountModal/index.tsx`                                                         |
| ViewModel hooks                            | `hooks/use<Name>ViewModel.ts`                   | `useAccountsViewModel.ts`, `useNewAccountViewModel.ts`                              |
| Other hooks                                | `hooks/useX.ts`                                 | `useForm.ts`                                                                        |
| Route files                                | snake_case                                      | `add_new_account.tsx`                                                               |
| Tests / mocks                              | `X.test.ts(x)` / `mocks/X.mocks.ts(x)`          |                                                                                     |

Module folder names: `financial/accounts`, `stock`, `family`, `familyMember`, `user`, `auth`, `configs`, `home`.

## ESLint rules that bite

- **perfectionist (recommended-natural)**: object keys, interface members, class members, union types, named imports/exports, JSX props are **sorted alphabetically**. Write them sorted.
- **Import groups** (blank line between): 1) builtin/external 2) `@tests` 3) internal aliases (`@assets @screens @components @presentation @domain @application @infrastructure @data @navigation @utils @providers`) 4) relative. Alphabetical inside each group.
- `func-style: declaration` (use `function x() {}`, not arrow consts, for top-level functions/components).
- `no-console`, `no-nested-ternary`, `no-plusplus`, `no-duplicate-imports`, `@typescript-eslint/prefer-nullish-coalescing` (`??` not `||`), `promise-function-async`, `no-deprecated`.
- `import-x/no-cycle` (maxDepth 3).
- `no-restricted-imports`: no `../../`; external libs only via wrappers: `@infrastructure/supabase`, `@infrastructure/fetcher`, `@infrastructure/monitoring`, `@infrastructure/storage`, `@infrastructure/googleOAuth`, `@presentation/i18n`.
- **Adaptive layout (spec 099)**: files under `screens/**/views/**` may not import use cases, `@infrastructure/*`, `expo-router`, `@react-navigation/*` or a `use*ViewModel`; screen files may not read the width (`useBreakpoint`, `useWindowDimensions`, `breakpoint`). Allow-lists and rule tests: `eslint/rules/presentation-guardrails.{mjs,test.ts}`.
- Prettier formatting (double quotes, trailing commas).
- Default exports for single-unit files; barrels re-export with `export { default as X } from "./X"`.

## Workflow

- Commands: `yarn start | ios | android | web`, `yarn test`, `yarn type-check`, `yarn lint(:fix)`, `yarn format`. Yarn 4 via Corepack.
- **Don't run lint/tests/prettier while implementing.** Commit at the end; Husky:
  - `pre-commit`: `yarn lint-staged` (lint + prettier), `yarn type-check`, `yarn test` on staged files.
  - `pre-push`: `yarn lint`, `yarn test --coverage` (90% threshold).
- Heavy steps (lint, type-check, tests, perf, E2E) never run side by side: the hooks and `yarn perf` / `yarn perf:check` / `yarn e2e` go through `scripts/hooks/run-heavy.mjs`, which takes one machine-wide lock (`$TMPDIR/life-planner-heavy.lock`, shared by both repos; waiting prints `Waiting for … (pid N)`, a dead holder is taken over, nested calls run directly). Jest uses `JEST_MAX_WORKERS` workers (default 2) and `workerIdleMemoryLimit: 1GB`; raise it for one run with `JEST_MAX_WORKERS=4 yarn test`. There is no switch to skip the lock in the hooks (fix-12).
- Hooks and caches (fix-13): `yarn lint` runs `eslint --cache --cache-strategy content` and `yarn type-check` is incremental (`tsc --incremental`), both with their cache under `node_modules/.cache/` (CI starts fresh). The `pre-push` runs `yarn lint` and `yarn test --coverage` through `scripts/hooks/verified.mjs <name> -- <command>`: on a clean working tree, if `.git/life-planner-verified/<name>-<HEAD tree hash>` exists it prints `<name>: already passed on this tree, skipped` and exits 0; otherwise it runs the command (through `run-heavy`) and writes the stamp only when it passed on a clean tree. Any change to the tree misses the stamp; stamps older than 7 days are removed. Fix loops use `yarn lint:changed` (eslint on the `.ts` files changed against `origin/main`, plus uncommitted and untracked) and `yarn test:changed` (`jest --changedSince=origin/main`), both through `run-heavy`; the full suites run once per tree.
  Fix what the hooks report, then re-commit.
- Versioning (rule 17): `yarn version:check` (`scripts/check-version.mjs`) runs on `pre-push` and in the `version-check` CI workflow; the `release` workflow tags `vX.Y.Z` and creates the GitHub release from the `CHANGELOG.md` section when `main` gets a new version. `app.config.ts` reads the version from `package.json` and derives the Android `versionCode`.
- **Secrets/personal data check before every commit** (golden rule 10 in `.claude/CLAUDE.md`): stage files by name, review `git diff --cached` for keys, tokens, DSNs, URLs with credentials, and real personal or financial data. Gitignored and never staged: `.env`, `.env*.local`, `*.jks *.p8 *.p12 *.key *.pem *.mobileprovision`.
- Conventional commits (`feat:`, `fix:`, `style:`, `test:`, `docs:`, scope optional based on the module that was worked e.g. `feat(financial): ...`).
- After code changes update `docs/ai/modules/<module>.md`; don't commit plan files (`docs/superpowers/plans` are working notes).

## Production build (spec 031)

- `EXPO_PUBLIC_*` are inlined at build time. Production values live in `.env.production` (git-ignored; Expo loads it automatically on `expo export` and release builds with `NODE_ENV=production`) or in the Portainer stack environment. `.env.example` stays placeholder-only. There are no app variants: one bundle id for every build.
- Web: `Dockerfile.web` (`npx expo export -p web` → nginx, `nginx.web.conf` SPA fallback) + `docker-compose.web.prod.yml` (host port 1016, Portainer Git stack, `refs/heads/main`).
- Android: `yarn build:android:prod` (`scripts/build-android-prod.sh`) runs `expo prebuild --clean` + `assembleRelease`. The config plugin `plugins/withReleaseSigning.js` replaces the debug signing of the release build type with the `LP_RELEASE_*` Gradle properties (keystore outside the repo) and fails the release build when one is missing; `plugins/*.js` are CommonJS and not linted (like `metro.config.js`).
- Details and owner steps: README "Production" and `docs/production.md` in `life-planner-back`.

## Bundle lint rules (spec 088)

- No `import * as` from `date-fns` (use named imports) and no root `import ... from "lodash"` (use `lodash/<name>`); the web bundle budget is in `.claude/context/performance.md`.
