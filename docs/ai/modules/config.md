# Config Module Context

Settings (Configurações): the Config screen at `/settings` (hidden tab), its actions and the Integrations screen with scoped API tokens (spec 165 F5).

## Screens & routes

```yaml
routes:
  app/(app)/(tabs)/settings.tsx: Config (`@screens/Config`, hidden tab)
  app/(app)/(tabs)/notification-settings.tsx: Configurações › Notificações (`@screens/Notifications/Settings`, spec 124)
  app/(app)/(tabs)/integrations.tsx: Integrações (`@screens/Integrations`, hidden tab sibling of notification-settings, spec 165)
```

- **Config (`src/presentation/screens/Config/`)**: `views/Wide.tsx` renders the theme/language card, `NotificationsLink`, `IntegrationsLink` (right under Notifications, spec 165), logout/delete account and the Versions footer.
- **`Config/containers/IntegrationsLink`**: `Button.Secondary` (icon `connection`, label `configurations.integrations.title`, trailing `Badge` with `count_one`/`count_other`, hidden at 0) opening `/integrations` with `router.push`; testIDs `config.integrations.link` and `config.integrations.count`. `hooks/useIntegrationsLinkViewModel` reads `getApiTokensUseCase` under `apiTokenKeys.list()` (shared with the screen; `invalidateApiTokens()` refreshes both).
- **Integrations (`src/presentation/screens/Integrations/`)**:
  - `index.tsx` -> `useIntegrationsViewModel` -> `AdaptiveLayout` with one responsive `views/Wide.tsx` (`useDensity().density === "compact"` picks the phone layout: one column + sticky bottom create button; web/tablet: two columns of cards + header create button).
  - Header: back link (`Button.Ghost` icon `arrow-left`, `router.push("/settings")`), title, explanation, `+ Create token` (`config.integrations.create`). Footnote about VPN and the 10-token limit.
  - States: loading (`Skeleton.Card` x2, `integrations.skeleton`), error (`ErrorState` + `configurations.integrations.loadError`, retry), empty (`EmptyState` `configurations.integrations.empty.*` with create action on web; the compact sticky button covers it on the phone), list of `TokenCard` (`components/TokenCard.tsx`) in a two-column grid on web/tablet.
  - **`TokenCard`**: name, state `Badge` (`ACTIVE` income / `EXPIRED` neutral / `NO_ACCESS` warning / `REVOKED` expense), monospace prefix (`lpt_xxxx…`), scope, owner (`ownerName`, else owners list, else `ownerUnavailable`), last use (`NEVER` when null), expiry (`expiresUntil` with `DAYS_90`/`YEAR_1` derived from `createdAt`→`expiresAt`, else `NEVER`), the "No access" reason (`noAccessReason` for a family token, `noAccessReasonMissing` otherwise) and a destructive `Revoke` button (`config.integrations.token.<id>.revoke`).
  - **Revoke**: `ConfirmDialog` (`config.integrations.revoke-dialog`) -> `revokeApiTokenUseCase` -> `invalidateApiTokens()`, toast `configurations.integrations.revoked`; errors map through `models/integrationsErrorKey.ts` to `configurations.integrations.errors.*`. Pull-to-refresh retries the list; focus calls `refetchStaleFetcherData` on owners and the token list.
  - **`models/TokenUIModel.ts`**: pure mapping of `ApiTokenEntity` to the card fields (state label/tone, prefix, owner fallback, localized dates via `Intl.DateTimeFormat`).
  - **testIDs (`Integrations/testIds.ts`)**: `integrations.screen`, `config.integrations.back`, `config.integrations.create`, `config.integrations.token.<id>.revoke`, `integrations.token.<id>` (+ `.state`, `.prefix`, `.no-access`), `integrations.empty`, `integrations.error`, `integrations.loading`/`integrations.skeleton`, `integrations.footnote`, `integrations.toast`, `config.integrations.revoke-dialog`.
- **Modals** (registered in `MODAL_NAMES`/`MODAL_ROUTES`, lazy-loaded by folder):
  - **`api_token_create`** (`screens/Integrations/modals/CreateTokenModal`, `BottomSheet size="form" wideMaxWidth={820}`, `FormColumns` two columns on web/tablet, one on phone): left — name (`TextField`, required 1–60), scope (`SelectField` disabled, single `FINANCE_INBOX_CREATE` option, helper `help.scopeNote`), owner (`SelectField` from `useActiveOwners` + `buildOwnerChoices`, archived families excluded, personal first/default), expiry (`SegmentedControl` `NEVER`/`DAYS_90`/`YEAR_1`, default `NEVER`); right — `components/HelpPanel` ("How to use it": `Callout` with monospace `POST https://<your API host>/api/v1/finance/inbox`, `Authorization: Bearer <token>`, JSON body example, numbered Shortcuts steps, `field.*` mappings, kind and VPN notes); on compact the panel sits behind the `Button.Secondary` toggle (`useSheetLayout().columns === 1`). Submit disabled until valid; success stores `{ item, token }` in `modals/createdTokenStore.ts`, invalidates API tokens, resets the mutation and `replaceModal("api_token_created")`. Errors `ApiTokenLimit`/`ApiTokenOwnerArchived`/generic map to `configurations.integrations.errors.*`. testIDs `integrations.create-token.*`.
  - **`api_token_created`** (`screens/Integrations/modals/TokenCreatedModal`, `BottomSheet size="dialog"` ≤ 520 px web, bottom sheet phone): title `createdTitle`, warning `Callout` (`created`: "Copy your token now. You will not see it again."), token in a raised `Card` with monospace `Text`, Copy (`copyText` from `@infrastructure/clipboard`, label switches to `copied`) and Close (`closeModal`). The VM reads the token from the in-memory store once, never logs it, and clears it on close and unmount. testIDs `integrations.token-created.*`.

## Data & i18n

- Use cases (F1): `getApiTokensUseCase` -> `ApiTokenEntity[]`, `createApiTokenUseCase({ name, ownerId, scope, expiresIn })` -> `{ item, token }`, `revokeApiTokenUseCase({ id })`; keys `apiTokenKeys`; `Config/hooks/invalidateApiTokens`; errors `ApiTokenLimit`, `ApiTokenOwnerArchived`.
- i18n namespace `configurations.integrations.*` (both locales): screen, cards, states, expiry options, help panel (`help.sampleUrl`, `help.body`, `help.field.*`, `help.step1..4`, `help.authHeader`, `help.scopeNote`, `help.title`, `vpnNote`), empty state, errors, created modal (`createdTitle`, `created`, `copyToken`, `copied`, `close`), revoke confirmation (`revoke*`, `revoked`), `ownerUnavailable`, `loadError`. The URL always uses the placeholder host `https://<your API host>/api/v1/finance/inbox`.
- Kit tweaks for F5: `Button` accepts `trailing` (count chip), `Text` accepts `monospace` (token/prefix/code).

## Tests & perf

- Tests: `TokenUIModel.test.ts`, `integrationsErrorKey.test.ts`, `useIntegrationsViewModel.test.ts`, `Integrations/index.test.tsx`, `CreateTokenModal/hooks/useCreateTokenViewModel.test.ts`, `CreateTokenModal/index.test.tsx`, `TokenCreatedModal/hooks/useTokenCreatedViewModel.test.ts`, `TokenCreatedModal/index.test.tsx`, `Config/containers/IntegrationsLink/*.test.ts(x)`.
- E2E: `e2e/flows/config/integrations/create-and-revoke-token.yaml` (tags `config`, `spec-165`): Config › Integrations empty state (no count chip), the create modal fields (`integrations.create-token.*`) and help panel, the token result (`integrations.token-created.*`, copy), the token card (state `-state-label`, `-prefix`), revoke with the confirm dialog (`config.integrations.revoke-dialog-confirm`) and the card's Revoked state label.
- Perf: `perf/budgets/configs.json` adds `configs.integrations.mount.cold` (route `app/(app)/(tabs)/integrations.tsx`, 2 requests: token list + owners), `configs.integrations.render.mount`, `configs.tokenCreate.mount.cold` (modal `api_token_create`, 1 request `/user/me`), `configs.tokenCreate.render.mount`, `configs.tokenCreated.mount.cold` (modal `api_token_created`, 0 requests), `configs.tokenCreated.render.mount`; `configs.settings.mount.cold` now allows the 1 token request of the Config count chip (`settings.perf.test.tsx` mounts `useIntegrationsLinkViewModel`). `tests/perf/respond.ts` answers `GET /v1/api-tokens` with the empty `apiTokens` fixture. `scripts/perf/modules.mjs` maps `integrations` paths to the `configs` module.

## Language (fix 14)

- `Config/containers/Language`: picking a language applies it (`changeLocale` also saves it in the device configs) and sends `updateUserLanguageUseCase` (`PATCH /v1/user/me { language }`). A failed request keeps the language applied (no rollback), is captured and shows `Toast` `errors.generic.description` (`settings.language.error`); the next app start retries while the server value is null. The picker keeps testID `language-picker` (options `language-picker-option-<tag>`).
- `Logout` button testID `settings.logout.button`.
- E2E: `e2e/flows/auth/language-kept-after-logout.yaml`, `auth/language-from-server.yaml` (tags `auth`, `config`, `spec-fix-14`; subflow `setup/set-user-language.yaml`).
