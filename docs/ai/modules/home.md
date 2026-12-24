# Home Module Context

> Screens and modals render through `AdaptiveLayout` (spec 100): each folder has an `index.tsx` entry (calls the ViewModel once) and `views/Wide.tsx` (the View). View paths below point to `views/Wide.tsx`.

## Application

```yaml
use_cases:
  getMonthSummaryUseCase:
    path: src/application/useCases/cases/home/getMonthSummaryUseCase.ts
    uniqueName: home.get_month_summary_use_case
    params: "{ month: Date, ownerIds: string[] }"
    returns: MonthSummaryDTO # balance, income, expense, (spec 033) toPay / toReceive and (spec 034) projectedExpense / projectedIncome, zero for the current and past months (Home shows the current month)
    behavior: Sums income and expenses of the transactions inside the local calendar month of `month`; balance = income - expense (integer cents).
  getUpcomingItemsUseCase:
    path: src/application/useCases/cases/home/getUpcomingItemsUseCase.ts
    uniqueName: home.get_upcoming_items_use_case
    params: "{ ownerIds: string[] }"
    returns: UpcomingDTO # overdue (all), next (cut by the API to 5 of the next 7 days), nextTotal, overdueExpenseCents
    behavior: One call to GET /v1/finance/upcoming (spec 062): unpaid account rows, open card invoices (one item per card and month) and account recurrence projections, already split into overdue and next. Never cached.
  getStockAttentionUseCase:
    path: src/application/useCases/cases/home/getStockAttentionUseCase.ts
    uniqueName: home.get_stock_attention_use_case
    params: "{ ownerIds: string[], now?: Date }"
    returns: StockAttentionDTO
    behavior: Items expired or expiring within the shared domain rule (src/domain/entities/stock/stockExpiration.ts, 7 local calendar days, owned by spec 011), ordered by urgency, capped at 3; also returns attentionCount and totalItems.

dtos:
  - name: MonthSummaryDTO
    path: src/application/dto/home/MonthSummaryDTO.ts
  - name: StockAttentionDTO
    path: src/application/dto/home/StockAttentionDTO.ts
  - name: UpcomingDTO
    path: src/application/dto/home/UpcomingDTO.ts

rules:
  - Month is the local calendar month (day 1 to last day).
  - Caps: 3 attention items; the upcoming list shows every overdue item and at most 5 of the next 7 days (the API cuts them).
  - Pure balance rules live in src/domain/entities/home/balanceProjection.ts (projectedEndOfMonth, deriveBreakdown, lowestBalanceDay).
```

## Presentation

```yaml
screen:
  path: src/presentation/screens/Home/views/Wide.tsx
  testIds: src/presentation/screens/Home/testIds.ts (screen id `home.home.screen`, section ids `home.finance.section` / `home.stock.section`, used by E2E flows)
  layout: Screen (maxWidth 960, pull to refresh) with two sections, Finance then Stock (spec 062). Each section is two columns on the `expanded` breakpoint (Finance = balance card + lowest-balance card | upcoming card; Stock = summary card | attention list card), stacked otherwise.
  uses: ScreenHeader (with ProfileButton), ChipGroup (owner filter), Section, Skeleton, kit cards, ScrollBox (the upcoming list scrolls inside its card, 440 px on web / 320 px compact)

view_model:
  useHomeViewModel: src/presentation/screens/Home/hooks/useHomeViewModel.ts
  homeOwnerFilterStore: src/presentation/screens/Home/hooks/homeOwnerFilterStore.ts (session-only owner filter, survives tab switches, not persisted)
  notes: blocks balance (month summary + this month's daily balances + accounts), lowest (daily balances of this and next month), upcoming and stock load and fail on their own (`toBlock` / `combineBlocks`); the balances reuse `getFinancialDailyBalancesUseCase` (spec 035) and the accounts `getFinancialAccountsUseCase` (the current balance of the breakdown). Handlers open the Overview (`/financial/overview`), the transaction modal (a row, or a projection with `recurrenceId`/`occurrenceNumber`/`month`) and, for an invoice, the transactions screen filtered by that card (origin CARD) and the invoice's month through `setTransactionFilters`.

ui_models:
  - HomeHeaderUIModel
  - FinanceBalanceUIModel (projected end of month = last day total of the daily balances; breakdown always adds up)
  - LowestBalanceUIModel (this month from today, next month whole; ties pick the earliest day)
  - UpcomingUIModel / UpcomingRowUIModel (badges: overdue days, to receive, projected; an invoice is one row)
  - StockAttentionUIModel
  - ownerFilter (ALL / PERSONAL / one chip per family)
  path: src/presentation/screens/Home/models/

components:
  - FinanceBalanceCard
  - LowestBalanceTiles (web: hover tooltip with the balance by account through the kit `Tooltip` and `DayBalanceLine`; mobile: chevron expands the same lines)
  - UpcomingList (overdue group header with its expense total, "Next 7 days" group, empty "All set" state, invoice row with "See transactions")
  - StockSummaryCard (attention count and items in stock)
  - StockShoppingListCard (spec 118: `getRestockSummaryUseCase` → `ShoppingListSummaryUIModel`, AUTO/AUTO_EDITED/FORECAST rows (spec 123) of every readable list grouped by list, at most 5, total per currency, "Ver tudo (+N)" opens `/stock/lists`; hidden without rows; testIDs `home.shopping-list.*`)
  - StockAttentionListCard (testIDs `home.stock-attention.*` in `Home/testIds.ts`; rows open `/stock?filter=EXPIRING`; E2E `stock/home-attention-card`, spec 021)
  path: src/presentation/screens/Home/components/

routes_opened:
  - /settings (profile button)
  - /financial/overview (Finance section link, balance card, lowest-balance tiles)
  - /financial/transaction (upcoming See all, an invoice row filtered by its card)
  - /add_new_transaction (modal over Home, spec 057; an upcoming row or projection, empty state)
  - /add_new_account (modal, from the lowest-balance tiles when the filter has no account)
  - /stock (See all, filter=EXPIRING)
  - /add_new_stock_item (modal over Home)
```

## Investments section (spec 109)

```yaml
use_case: getInvestmentsSummaryUseCase (src/application/useCases/cases/home, uniqueName home.get_investments_summary_use_case, params { ownerIds, today }) -> InvestmentsHomeSummary (BRL cents), one call to GET /v1/investments/summary through investmentRepository.getHomeSummary (datasource investment/api/summaryApi.ts, model InvestmentModel.toHomeSummary); query key investmentKeys.homeSummary(ownersKey)
view_model: useHomeViewModel adds `investments` (own BlockState, refetched on pull to refresh and, when stale, on focus through [...investmentKeys.all(), "home-summary"], so every investment write refreshes it), `canAddInvestmentAsset` (false for an archived-family filter) and the handlers onInvestmentsPress (/investments), onInvestmentsSuggestionsPress (/investments/suggestions), onInvestmentsMaturityPress(assetId) (/investments/asset/<id>), onInvestmentsAddAssetPress (modal investment_asset)
ui_model: models/InvestmentsSummaryUIModel (result tone and signed percentage from basis points, quotes footer `when` kind today|yesterday|date, income month, received / planned / overdue and the card variant empty|receivedOnly|plannedOnly|split with the progress, maturity date label and days left)
components: components/InvestmentsSection (index decides loading / error / empty / two cards on `expanded` / one compact card; PortfolioBlock = value, cost MetricBlock, result HighlightRow, footer or amber Highlight; IncomeBlock = income of the month as received + to receive (progress bar, split line, "N late to confirm" line, income block opens the investment_month_income modal), suggestions link, maturity ListItem; spec 134)
testIds: home.investments.{section,currentValue,invested,result,quotesFooter,income,suggestions,nextMaturity,empty,empty-action (the Add asset button),loading,error}
e2e: flows/financial/home/investments-section and investments-section-empty (tags financial, home, investment, spec-109); the result tile is asserted by its label (an accessible row does not expose its testID on web)
perf: home.home.mount.cold maxRequests 9 -> 10 (the new summary request); tests/perf/respond.ts answers /v1/investments/summary
```

Design deviations (spec 109): the result tile sits under the cost tile (full width) instead of beside it, the section title has no icon, and the maturity row has no chevron (kit components only; screens do not style visual details).

## Removed

```yaml
- The old stock dashboard container, view model, use case and DTO (replaced by getStockAttentionUseCase)
```

## E2E (spec 062)

Flows `financial/home/finance-section` (overdue + upcoming rows, projected balance, lowest-balance tile, section link to the Overview) and `finance-section-empty` ("All set" empty state and the create-account link), tags `financial`, `home`, `spec-062`. `financial/transactions/home-latest-transactions` was updated for the new list (an unpaid overdue row shows as `home.finance.upcomingItem-title`). New helper `e2e/scripts/upcoming-dates.js` (`OVERDUE_DATE` three days ago, `UPCOMING_DATE` two days ahead). Row ids: `home.finance.upcomingItem` (title `-title`), `home.finance.upcomingOverdueHeader`, `home.finance.upcomingInvoiceButton`, `home.finance.upcomingEmpty`, `home.finance.projectedBalance`, `home.finance.lowestCurrent|lowestNext|lowestDetail`, `home.finance.lowestToggle-<current|next>` (native chevron), section links `home.finance.section-action` / `home.stock.section-action`.

## Settings: app and API versions (spec 056)

- `src/presentation/screens/Config/containers/Versions` — footer pill below "Delete account": `App X · API Y · <Environment>` + status chip; opens the modal. The Login screen shows the same line as plain text (`Login/components/VersionLine`).
- `src/presentation/screens/Config/modals/Versions` — Versions modal (modal `versions`, URL `/settings/versions`, registry `src/navigation/modalRoutes.tsx`): two cards (app, API) and the "What changed" view (`components/ChangesList`), driven by `hooks/useVersionsViewModel`.
- `src/presentation/hooks/useVersionInfo` — shared hook: version query (start, foreground, every 30 min, stale 10 min), web `/version.json`, banner dismissal (`@version_banner_dismissed`); `labels.ts` maps status to chip keys.
- `src/presentation/screens/Navigation/containers/UpdateBanner` — banner slot at the top of the signed-in layout (`StatusBanner` from `@components`).
- Pure rules: `src/domain/entities/version/versionStatus.ts` (`resolveVersionStatus`, `newerReleases`, `isNewerVersion`).

## Favorite account (spec 094)

- Currency (spec 103): `useHomeViewModel` reads the accounts first and `useScreenCurrency` (Financial/hooks) gives `vm.currency = { value, options, visible, onChange }`; the summary and daily-balance queries carry the currency in their keys and `getMonthSummaryUseCase` takes `currency` (rows read with `{ currency }`, no card invoices outside BRL, projections cut by currency); `FinanceBalanceCard` and `LowestBalanceTiles` take `currency`. A small `SelectField` (`hideLabel`, 96 wide, codes only, `home.finance.currency`) sits left of the Overview link through `Section.actionLeading`; "Upcoming" keeps every item, each in its own currency.
- `useHomeViewModel` resolves the favorite with `resolveFavoriteAccount` over the accounts the balances cover and passes it to `FinanceBalanceUIModel` (6th argument) and `LowestBalanceUIModel` (`{ id, name }`).
- `getMonthSummaryUseCase` returns `MonthSummaryDTO.byAccount` (income, expense, toPay, toReceive per account id: account rows plus the invoices already paid from the account), computed from the data it already reads: no new request.
- With a favorite the balance card shows a `Badge` (star + name, `home.finance.favoriteBadge`), the favorite's balance on the last day of the month as the projected end, a breakdown derived so it adds up to that end (`deriveBreakdown`), its income and expenses (expenses include the invoices the daily balances say it still pays), and a muted "Total of accounts" line (`home.finance.totalOfAccounts`, the 062 number). The lowest-balance tiles follow the favorite's daily balance ("Lowest balance day · name"); the detail lists it first (highlighted) and ends with the total of the filter on that day (`LowestBalanceTile.filterTotalCents`). The Upcoming list does not change.
- Without a favorite everything is as in spec 062.

Spec 120: `PendingPurchaseBanner` (own `useQuery` of `getPendingPurchasesUseCase`) shows one card per forgotten (open 12 h) or ended purchase with "Fechar" (opens `/stock/purchases/:id`) and "Descartar" (confirm when rows are checked).

Spec 131: `TodaySummaryCard` (`@screens/Notifications/containers/TodaySummaryCard`, own `useQuery` of the first page of the unread notices) is the first block of the Home (above `NotificationPermissionCard`) while today's SUMMARY notice is unread: label "Resumo de hoje · HH:mm", title, up to 2 item lines, "e mais N itens", "Ver resumo" (opens the notice in the center, which marks it read) and a dismiss (X on mobile, "Dispensar" in two columns on web/tablet) kept per notice id on the device. It adds no request to `useHomeViewModel` (budget `notification.todaySummary.mount.cold`, 1 request). testIDs `home.todaySummary.card|open|dismiss`.

## Travel section (spec 154)

- Data: `GET /v1/travel/home` through `getHomeTripsUseCase` (`home.get_home_trips_use_case`) → `travelRepository.getHomeTrips` → `travelApi.getHomeTrips` → `TripHomeModel.toHome` (unknown line kinds are dropped); `dismissTripFromHomeUseCase` (`travel.dismiss_trip_from_home_use_case`, `PUT /v1/travel/trips/:id/home-dismissal`). Entities in `domain/entities/travel/TripHomeEntities.ts`; query key `travelKeys.home(ownersKey)` (under the travel root, plus `travelKeys.allHome()` in the finance write invalidation list and the focus refetch).
- `hooks/useTravelHomeViewModel` (composed by `useHomeViewModel` as `vm.travel`): the query, `start`/`complete` through `updateTripUseCase`, optimistic dismissal (rolled back on error), booking code copy, routes (`/travel/trip/[id]`, `.../bookings|itinerary|places|report`), "+ Expense" through the `add_new_transaction` modal with the trip locked. `homeTravelPlacementStore` keeps the last server placement for the session (FR 23).
- UI models: `models/TravelHomeUIModel.ts` (`TravelHomeSectionUIModel`, `TravelBeforeCardUIModel`, `TravelDuringCardUIModel`, `TravelAfterCardUIModel`); components in `components/TravelSection/` (`index`, `TripBeforeCard`, `TripDuringCard`, `TripAfterCard`, `TripCollapsedRow`, `CardHead`). `views/Wide.tsx` places the section by `vm.travel.placement ?? lastPlacement` (`TOP` above Finance, else between Investments and Stock). i18n under `home.travel.*`; testIDs `home.travel.*` in `testIds.ts`.
- Not built: the "Estimated to confirm" line opens the trip (the expenses list is not pre-filtered); the budget line opens the trip detail for both "open" and "create budget"; the 147 money block is redrawn in `TripDuringCard` (not extracted from the detail "Today" section).

## Inbox group in the upcoming card (spec 165 F2)

- `useHomeViewModel` adds `inbox` (`BlockState<InboxGroupUIModel>`): own query `financeKeys.inbox.list(ownersKey)` with the same owner filter as the 062 card (`getFinancialInboxItemsUseCase`), own error (hidden group), refetched on focus (`financeKeys.inbox.all()`) and pull to refresh. `InboxGroupUIModel`/`InboxRowUIModel` (`models/InboxUIModel.ts`) keep count, up to 3 rows, `hasMore` (count > 3), icon/tone by kind, date, source key, token name and card/account name or `sourceText`.
- `components/UpcomingList/InboxGroup.tsx` renders the warning `Callout` first inside the card: header "To record · N", up to 3 `ListItem` rows with the warning pill (`financial.inbox.pill`), amount colored by kind; wide (`expanded`) rows show Record/Discard buttons, compact rows open a `BottomSheet size="dialog"` action sheet (buttons keep the per-item testIDs); "See all (N)" above 3 opens `/financial/inbox` (F3). Empty/loading/error inbox renders nothing; the group also shows when there are no upcoming rows. Read-only archived family hides the actions, shows `ReadOnlyNotice` and guards Record/Discard with `useReadOnlyScope`.
- Handlers: `onInboxRecord` opens the prefilled transaction modal (`openInboxRecordModal` over `/financial/transaction/add_new_transaction`), `onInboxDiscard` calls `discardFinancialInboxItemUseCase`, invalidates the inbox and shows the 5 s undo toast (`inboxToast`), `onInboxUndo` calls `restoreFinancialInboxItemUseCase`, invalidates and shows `financial.inbox.restored` (any restore error refreshes the inbox and shows the error toast); discard 409 (`InboxItemNotOpen`) refreshes and shows `financial.inbox.notOpen`. The Home screen renders the toast and the read-only toast through `Screen overlay`.
- testIDs: `home.upcoming.inbox.group`, `financial.inbox.item.<id>.record|discard` (+ `financial.inbox.item.<id>` row and `-pill`), `home.upcoming.inbox.readOnly`, `home.upcoming.inbox.seeAll`, `home.upcoming.inbox.sheet`, `home.upcoming.inbox.toast|-undo` (`Financial/utils/inboxTestIds.ts`).
- Perf: Home adds one inbox request (`home.home.mount.cold` maxRequests 12 → 13; the mounted write invalidates the inbox root too: `home.home.write.mounted` 9 → 10); `tests/perf/respond.ts` answers `/v1/finance/inbox` and `/count` with `tests/perf/fixtures/finance.ts`'s `inboxList`.
- E2E: `financial/inbox/record-from-home` (spec 165) creates an open item through the token-only API (`subflows/setup/create-api-token` + `create-inbox-item`), sees the group and row on Home, records it through the prefilled modal and checks the group, the `tab-finances-badge` and the Home empty state; `financial/inbox/discard-and-undo` discards on Home and restores through `home.upcoming.inbox.toast-undo`.

## Checklist line (spec 155)

`TripHomeLine` gains `CHECKLIST` (`TripHomeModel.toLine`); `TravelHomeUIModel` builds it first on the BEFORE card: "Checklist · Create checklist" (accent) with no item, "Checklist · N of M · K late" (error tone) or "· next <date>"; all done: the server omits the line. The card shows at most four lines (the server cuts Places, then Itinerary). Pressing it opens `/travel/trip/[id]/checklist?template=open`.

- Spec 163: the AFTER card gets a first line `CLOSING` ("Closing: N items left", test id `home.trip.line.closing`) while the closing has pending items; it and "Complete trip" open `/travel/trip/[id]/closing` instead of patching the status.

## Routines section (spec 181)

One request, `GET /routines/home`, in its own block (own states; the section hides on error). Right above Finance: Trip (when `placement: "TOP"`), Routines, Finance, Investments, Trip (otherwise), Stock.

- Data: `RoutineHomeEntities` (`RoutineHome`, `RoutineHomePending`, constants `HOME_ROWS` 3, `HOME_WEEK_LINES` 2, `HOME_MARK_LINGER_MS` 4000) -> `RoutineHomeModel.toHome` (drops a row with an unknown `timeKind`) -> `routineApi.getRoutineHome({ ownerIds })` (`ownerIds` as a CSV, omitted when empty) -> `routineRepository.getRoutineHome` -> `getHomeRoutinesUseCase` (`home.get_home_routines_use_case`). Query key `routineKeys.home(ownersKey)` = `[routines, home, ownersKey]` and `routineKeys.homes()`, under the routines root, so every `invalidateRoutines()` refetches the card; the Home focus list has `routineKeys.homes()`.
- Pure helpers (`src/domain/services/routine`): `routineIsMine` (extracted from `groupRoutineDay.isKept`, the same table as the API `OnlyMine`), `routineHomeOrder` (`compareHomePending`: overdue first, EXACT by time, period, any time, name, id; `compareHomeWeekGoals`), `routineHomeRows` (recomputes each state with the client clock, merges the struck rows, takes the first 3, `moreCount`).
- `useRoutineHomeViewModel` (composed in `useHomeViewModel` as `routines`): query + `useMinuteClock(timeZone)` (a task turns Overdue without a request) + refetch once when the local date moves past `data.today` + `homeRoutinesSeenStore` (skeleton only where the card was seen) + handlers `onRoutineToggle(taskId, dueDate)`, `onRoutineOpen` (`/routines/today?date=<today>&task=<id>`), `onRoutinesSeeAll`, `onRoutineWeek`, `onRoutineOverdue`, `onRoutineRequests`. `useRoutineHomeMarks`: optimistic tick (`routineHomePatch.applyMarkToHome`: row out of `pending`, `done` + 1, `pendingTotal` - 1), 4 s linger with an undo toast, undo from the circle or the toast (`DELETE`), a failed write rolls back (only if it is still the latest write of that row), shows the 174 error text and refetches. It does not use the Today mutations.
- UI models: `RoutinesHomeSectionUIModel` (`buildRoutinesHomeSection`: `LIST | NOTHING_TODAY | ALL_DONE`, `null` without routines; the last tick keeps the list while its row is struck) and `RoutineHomeRowUIModel`. Components `components/RoutinesSection` (`index`, `RoutineHomeRow`, `RoutineHomeLines`): two columns on `expanded` ("Week" and "Needs you" groups), one column on the phone; kit `RoundCheck diameter 44 glyph 18`, `ProgressBar size="home"`, `Badge size="home"` (phone `tagCompact`), `TintLink`, `Toast variant="home|homeCompact"`.
- i18n `home.routines.*` (en-US and pt-BR, plurals `overdueLine`, `requestsLine`, `weekMore`). testIDs (`testIds.ts`): `home.routines.section`, `.section-action` (See all), `.progress`, `.row.<taskId>`, `.check.<taskId>`, `.name.<taskId>`, `.more`, `.week.<taskId>`, `.weekMore`, `.overdue`, `.requests`, `.nothingToday`, `.allDone`, `.loading`, `.toast`, `.toastUndo`.
- Perf: `home.home.mount.cold` maxRequests 13 -> 14 (the card request); `home.home.render.mount` maxCommits 3 -> 5 (the base already measured 4, the card adds one: owner review); `__perf__` test "refreshes only the routines block" (a routine write refetches `/v1/routines/home` and no finance request). `tests/perf/respond.ts` answers `/v1/routines/home` before the routine detail pattern.
- E2E (`e2e/flows/home/`, tags `home`, `routines`, `spec-181`): `home-routines-mark-undo`, `home-routines-none`, `home-routines-all-done`, `home-routines-overdue-line`.
