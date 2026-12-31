# Routing (`app/`, expo-router v4)

Route files are **one-line re-exports** of screens; no logic in `app/`.

```
app/
  _layout.tsx                    root Stack + ErrorBoundaries + GlobalProviders
  login.tsx, signup.tsx
  (app)/_layout.tsx              redirects to /login when !useUser().logged; Stack of (tabs) and (modals)
  (app)/(tabs)/settings.tsx      Config screen, a hidden tab (`href: null`) so the rail/tab bar stay visible; opened from the profile button
  (app)/config.tsx               redirect to /settings (old URL)
  (app)/(tabs)/_layout.tsx       Tabs with custom tabBar (AppTabBar): index/index, financial, investments, stock/index, family/index; backBehavior "initialRoute"; tabBarPosition "left" + rail on expanded (>= 1024 px); hidden tabs settings, notifications, notification-settings and integrations (spec 165) with `href: null`
  (app)/(tabs)/index/index.tsx   Home
  (app)/(tabs)/investments/_layout.tsx  Stack (Investment/Layout) with overview (spec 110, the default: Overview section), index (asset list = Assets section) and asset/[id] (asset detail; under `asset/` so `/investments/<modal>` is not read as an id) (spec 102)
  (app)/(tabs)/stock/_layout.tsx  StockLayout (spec 118): nested Stack of index (Items), lists/index, list/[id], catalog and locations/[id] (spec 117: the stock list filtered by one location, QR / deep link target); sections come from `STOCK_SECTIONS`, switching uses router.replace; family/index.tsx
  (app)/(tabs)/financial/_layout.tsx   FinancialLayout: ScreenHeader (overline "Finances" + section title; below `expanded` the title opens the section picker) + nested Stack (index, inbox, overview, categories, tags, accounts, cards, history); sections come from `FINANCIAL_SECTIONS` and switching uses router.replace (spec 044). Spec 165: `FINANCIAL_SECTIONS` has `inbox` "To record" `/financial/inbox` after Transactions; `inbox.tsx` re-exports `@screens/Financial/Inbox` (two columns wide / one compact, list grouped Reinvestment then by date, summary + iPhone card, record modal over `/financial/inbox/add_new_transaction`); the drawer/rail child and the collapsed Finances item show the open count badge (`useFinancialInboxCount`, hidden at 0)
  (app)/(modals)/_layout.tsx     Stack, presentation "transparentModal", headerShown false; one screen, the catch-all
  (app)/(modals)/[...modal].tsx  ModalRoute (src/navigation): the last URL segment is the modal, resolved through MODAL_ROUTES (src/navigation/modalRoutes.tsx)
```

## Add a screen

1. Export it in `src/presentation/screens/index.tsx`.
2. Route file imports the screen module directly: `export { default } from "@screens/Financial/Accounts";`. Never import the `@screens` barrel from `app/` or from code a layout loads: it would put every screen in the web entry chunk (spec 089).
3. Register in the parent layout. `Tabs` order is the order of `NAVIGATION_ITEMS` (`src/presentation/screens/Navigation/models/navigationItems.ts`); a new tab needs an entry there (icon, `navigation.tabs.*` key, route name) and a `<Tabs.Screen>`. "Add" buttons live in quick add or in the screen (no FAB). Icons are MaterialCommunityIcons names via `@components/Icon`.

## Web code splitting (spec 089)

- `app.config.ts` sets `expo-router` `asyncRoutes: { default: false, web: true }`: on web every route is its own chunk; native is unchanged.
- Metro hoists a module imported by two async chunks into the entry chunk, so keep screens and their modals reachable from one route only. Import a modal by its own folder (`@screens/Financial/Transactions/modals/FiltersModal`), not through a `modals/index` barrel that also pulls its siblings.
- `src/navigation/modalRoutes.tsx` loads every modal with `React.lazy` (`lazyModal`), and `ModalRoute` wraps it in `Suspense` (fallback `null`).
- `metro.config.js` resolves `@sentry-internal/replay`, `replay-canvas` and `feedback` to `scripts/metro/sentryWebShim.js` on web (replay and feedback are not configured). Import date-fns by function (`date-fns/addDays`), never from the `date-fns` root.
- The icon font is the single MaterialCommunityIcons file the app already uses; it is an asset, not part of the JS budget.

## Navigation

Tab screens hide the navigator header (the title comes from `ScreenHeader`). Quick add is `QUICK_ADD_PATH`. Android back goes to Home (`backBehavior: "initialRoute"`). `/config` redirects to `/settings`.

## Modals (spec 057)

A modal URL is `<base>/<modal>`: `<base>` is the screen it was opened from, `<modal>` is only the modal name (one segment, no folder), params stay in the query (`/financial/overview/add_new_transaction?id=…`, `/settings/versions`, `/invite?token=…` falls back to Family). Valid bases (`VALID_BASES` in `Navigation/models/modalPath.ts`, derived from `FINANCIAL_SECTIONS` and `INVESTMENT_SECTIONS` (spec 110: `/investments/overview` joins `/investments`)): `/`, `/financial/transaction`, `/financial/overview`, `/financial/inbox`, `/financial/categories`, `/financial/tags`, `/financial/accounts`, `/financial/cards`, `/investments`, `/stock`, `/stock/lists`, `/stock/catalog`, `/family`, `/settings`, plus the detail of an asset `/investments/asset/<id>` (matched by pattern in `isValidBase`). Transactions is `/financial/transaction`; `/financial` redirects there.

- Pure rules: `splitModalPath`, `buildModalPath`, `isValidBase`, `fallbackBase`, `screenPath` (strips the modal segment; use it before `getFinancialSection(usePathname())`) in `src/presentation/screens/Navigation/models/modalPath.ts`.
- Valid bases include `/settings` and (spec 165) `/integrations`, the siblings of the Config screen; both open the `api_token_*` modals.
- Open/close only through `useModalNavigation()` (`@screens/Navigation/hooks/useModalNavigation`): `openModal(name, params?)` pushes, `replaceModal(name, params?)` replaces keeping the base, `closeModal()` goes back or, with nothing below, replaces to the base. Never build modal paths by hand or call `router.back()` in a modal. Tests assert `modalNavigation.openModal|replaceModal|closeModal` from `@tests/modalNavigation` (global mock in `tests/setup.tsx`).
- Fresh load (F5, direct link): `app/(app)/_layout.tsx` sets `unstable_settings.initialRouteName = "(tabs)"` and `useScreenBehindModal` (`src/navigation`) rebuilds `[(tabs) at base, (modals)]` (dismissAll → navigate(base) → push(modal)) behind an opaque cover. Invalid or missing base → Home behind (invite → Family). Unknown modal name → not found.

## Add a modal

1. Add the name to `MODAL_NAMES` in `modalPath.ts` and the component to `MODAL_ROUTES` in `src/navigation/modalRoutes.tsx` (typed `Record<ModalName, ComponentType>`, so TypeScript flags a missing entry). No route file and no `Stack.Screen`.
2. Open it with `openModal("<name>", params)` and close it with `closeModal()` from `useModalNavigation()`.

- The signed-in layout `app/(app)/_layout.tsx` renders `UpdateBanner` above the stack (spec 056); the versions modal is `versions` (opened from the Settings footer).

Investments sections (spec 110, 113, 139): like finance, `INVESTMENT_SECTIONS` (`Investment/Layout/models/investmentSections.ts`: Overview, then Assets, then Allocation at `/investments/allocation` (spec 139, modals `investment_allocation_targets` and `investment_contribution`), then Reviews at `/investments/reviews` (spec 141, modals `investment_review` and `investment_review_settings`), then Matrix at `/investments/matrix` (spec 142, modals `investment_matrix_group`, `investment_matrix_template`, `investment_matrix_copy`; the asset detail adds `investment_asset_groups` and the route `/investments/asset/<id>/matrix-history`), then History, then Settings at `/investments/settings`; the modal `investment_index_history` opens over it) feeds the side rail children, the shared `section_picker` modal and the bottom-bar re-press; the investments tab opens `/investments/overview`, switching uses `router.replace`; the asset detail and the suggestions inbox belong to the Assets section.

Deep links (spec 117): `app.config.ts` adds `associatedDomains` (iOS) and `intentFilters` (Android, `autoVerify`) for the host of `EXPO_PUBLIC_PROJECT_WEBSITE_URL`, path prefix `/stock/locations`; the web deploy serves `/.well-known/apple-app-site-association` and `assetlinks.json` (`public/.well-known`, placeholders `<APPLE_TEAM_ID>` and `<ANDROID_RELEASE_CERT_SHA256>` to fill at release, `nginx.web.conf` answers them as JSON, never the SPA fallback). Without them the link opens the web app, which logs in and returns to the location.

Barcode reader (spec 121): modal `stock_barcode` (`StockBarcodeModal`, imported by its own folder so the camera stays in its own chunk) opens over `/`, `/stock`, `/stock/lists`, `/stock/catalog`; params `ownerId` and `code`.

Stock sections (spec 118, 123): like finance and investments, `STOCK_SECTIONS` (`Stock/Layout/models/stockSections.ts`: Itens `/stock`, Listas `/stock/lists`, Desperdício `/stock/waste` (spec 123, `app/(app)/(tabs)/stock/waste.tsx`), Categorias e locais `/stock/catalog`; the list detail and the lists belong to Listas, the location QR route to Itens) feeds the side rail children, the shared `section_picker` modal and the bottom-bar re-press; the stock tab route is `stock` and opens `/stock`. Modals `stock_shopping_list` and `stock_add_to_list` open over the stock screens.

Stock purchases (spec 120): `(app)/(tabs)/stock/purchases/[id].tsx` (shopping mode) and `purchase-close/[id].tsx` (closing wizard) are screens of the Stock stack and belong to the Lists section (`getStockSection`); modal `stock_start_purchase` opens over the list detail (`/stock/list/<id>`).

## Notifications (spec 124)

Hidden tabs `notifications` (the center; `?notice=<id>` from a web push) and `notification-settings` (Configurações › Notificações), both one-line re-exports of `@screens/Notifications` and `@screens/Notifications/Settings`. A push tap opens the target through `resolveNoticeTarget` (a modal path built with `buildModalPath` over `/stock` or `/financial/...`). The web service worker is `public/sw.js`, served at the root by `nginx.web.conf` (`Cache-Control: no-cache`, `Service-Worker-Allowed: /`).

## Integrations (spec 165)

Hidden tab `integrations` (`app/(app)/(tabs)/integrations.tsx` -> `@screens/Integrations`), sibling of `notification-settings`. Config has an "Integrations" button (`Config/containers/IntegrationsLink`, right under Notifications, with the token count chip from the shared `apiTokenKeys.list()` cache) opening `/integrations`; the screen has a back link to `/settings` and the scoped API token list (`/integrations` is in `VALID_BASES` so modals open over it). Modals `api_token_create` (`screens/Integrations/modals/CreateTokenModal`: two-column form + help panel, `wideMaxWidth` 820) and `api_token_created` (`TokenCreatedModal`: `size="dialog"` result with the raw token shown once) are loaded with `lazyModal` by their own folders. The raw token goes from create to result in memory only (`modals/createdTokenStore.ts`), never in the URL, storage, logs or a query cache; writes call `invalidateApiTokens()`.

Trips (spec 143): the `travel` tab (`app/(app)/(tabs)/travel/_layout.tsx` -> `Travel/Layout`) has `index.tsx` (My trips, `@screens/Travel`) and `trip/[id].tsx` (detail, singular `trip` so `/travel/<modal>` is never read as an id; `TRAVEL_TRIP_DETAIL` in `modalPath.ts` is a valid modal base). `TRAVEL_SECTIONS` (`Travel/Layout/models/travelSections.ts`, one section) feeds the rail, the `section_picker` and the bottom-bar re-press. Modal `travel_trip_form` (create, edit, move a personal trip to a family; params `id`, `focus`, and `mode=idea` for the "Just an idea" form, spec 164). Spec 164: the list has a third tab "Ideas · N" kept in the URL (`?tab=ideas`, group `IDEAS`) and the modal `travel_plan` (params `id`; plan an idea choosing the dates, prefilled from the idea's when and duration, sends `status: PLANNING` and opens the trip detail).

- **`travel_attachment_viewer`** (spec 152): modal route (`bookingId`, `tripId`, `id`, optional `rename=1`) opened with `openModal` from the booking detail and "Itinerary today"; closing returns to the screen behind.

Financings (spec 167): `app/(app)/(tabs)/financial/financing/index.tsx` (list) and `financing/detail/[id].tsx` (detail; `detail/` keeps `/financial/financing/<modal>` from being read as an id, `FINANCING_DETAIL` in `modalPath.ts`); section `financing` in `FINANCIAL_SECTIONS`; modals `financing_form` and `financing_actions`.

Goals (spec 168): `app/(app)/(tabs)/financial/goals/index.tsx` (list) and `goals/detail/[id].tsx` (detail; `detail/` keeps `/financial/goals/<modal>` from being read as an id, `GOAL_DETAIL` in `modalPath.ts`); section `goals` in `FINANCIAL_SECTIONS` (rail `navigation-rail-financial-goals`); modal `goal_form` (`id`, `focus`, `ownerId`). The record of a GOAL item opens `add_new_transaction` (transfer form) or `investment_operation` over the current screen with the `goal*` params.

Routines (spec 173, Today in spec 174): the `routines` tab (`app/(app)/(tabs)/routines/_layout.tsx` -> `Routine/Layout`) has `today.tsx` (Today, the landing, `@screens/Routine/Today`), `index.tsx` (list, `@screens/Routine/List`) and `detail/[id].tsx` (detail, `@screens/Routine/Detail`; `ROUTINE_DETAIL` in `modalPath.ts` is a valid modal base and never matches a modal name). `ROUTINE_SECTIONS` (`Routine/Layout/models/routineSections.ts`: Today `/routines/today` first, then Routines `/routines`; `SECTIONED_LANDINGS.routines` = `/routines/today`) feeds the rail (item `tab-routines`, children `navigation-rail-routines-today` and `navigation-rail-routines-routines`), the `section_picker` (module key `routines`) and the bottom-bar re-press; the item sits between Trips and Family, so the compact bar holds 7 destinations and the quick-add button (about 45 px each on a 360 px phone: touch targets stay, long labels are cut). Modals: `routines_routine_form` (param `id` edits), `routines_task_form` (params `routineId`, `id`), `routines_move_family` (param `id`), `routines_skip` and `routines_mark_by` (params `date`, `dueDate`, `ownerId`, `routineId`, `taskId`; opened from the row menu, which closes first, so the push runs inside `setTimeout(..., 0)`). Spec 185 adds the static modals `routines_rooms` (params `ownerId`, `ownerType`; opened from the task form with `openModal`, over it) and `routines_mark_done` (params `routineId`, `taskId`, `dueDate`, `date`; opened from the row menu inside `setTimeout`), and spec 186 added `routines_mark_stock` (params `routineId`, `taskId`, `dueDate`; the ask modal of a task that asks before taking out of the stock, opened by the check of Today, Week, Overdue and the task history), and spec 187 added `routines_link_expenses` (param `routineId`; "Link expenses" of a routine, a dialog on web and a sheet on the phone), so `MODAL_NAMES` has 107 names. Traps: never add a `[param]` sibling next to `today`/`index` under `routines/` (a modal path would be read as its value: the detail lives under `detail/`), and a `closeModal()` followed by `router.push()` must push inside a `setTimeout`.

Routines Summary (spec 183): `app/(app)/(tabs)/routines/summary.tsx` re-exports `@screens/Routine/Summary` (a section of `ROUTINE_SECTIONS`, after Split, `?kind=WEEK|MONTH&start=YYYY-MM-DD&owner=<ALL|PERSONAL|familyId>` is the deep link of the report push); the modal `routines_person_report` (`@screens/Routine/Modals/PersonReportModal`, params `userKey`, `period`, `start`, `ownerId`) opens over `/routines/summary`; the task history reads an optional `month=YYYY-MM` param (ignored outside the 12 months).

Routines Maintenance (spec 185): `app/(app)/(tabs)/routines/maintenance.tsx` re-exports `@screens/Routine/Maintenance`, a section of `ROUTINE_SECTIONS` after Routines (rail `navigation-rail-routines-maintenance` with the danger pill `routines.menu.maintenance.badge`; `VALID_BASES` 40, no `[param]` sibling); the filters live in `routines.maintenance.ui.<userId>`, never in the route params; "New maintenance" and the empty state push `routines_task_form` / `routines_new` inside a `setTimeout` after the sheet closes.

Routines Templates (spec 184): `app/(app)/(tabs)/routines/templates.tsx` re-exports `@screens/Routine/Templates` (a stack screen like Overdue, in `VALID_BASES`, not in `ROUTINE_SECTIONS`, `?group=HOME|PET|WORKOUT|HEALTH|STUDY|MINE` filters once); the modals `routines_new` (over `/routines` and `/routines/templates`, params `presetKey`, `templateId`, `ownerId`), `routines_add_template` and `routines_save_template` (over `/routines/detail/<id>`, param `routineId`) and `routines_template_edit` (over `/routines/templates`, param `id`) are static modal names (`MODAL_NAMES` 103, `VALID_BASES` 39); `closeModal()` followed by a push (scratch, create -> detail) pushes inside a `setTimeout`.

