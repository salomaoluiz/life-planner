# Investment Module Context (spec 102, quotes: spec 104)

> Born on the NestJS API (no Supabase). Screens and modals render through `AdaptiveLayout` (spec 099): each folder has an `index.tsx` entry (calls the ViewModel once) and `views/Wide.tsx` (the View, which reads `useDensity()` for the compact cards). Money is integer cents in the asset currency; quantities and unit prices are decimal strings (up to 8 places), handled with `@utils/decimal` (scaled `bigint`), never floats.

## Domain

```yaml
entities:
  InvestmentEntities:
    path: src/domain/entities/investment/InvestmentEntities.ts
    notes: plain interfaces (InvestmentAsset, InvestmentAssetDetail, InvestmentOperation, InvestmentFee, InvestmentPosition, InvestmentValuation, *Result)
  enums:
    path: src/domain/entities/investment/enums.ts
    notes: InvestmentAssetClass, AssetStatus, FeeKind, OperationType, ValuationSource, ASSET_CLASS_ORDER, TICKER_REQUIRED_CLASSES, MAX_FEES_PER_OPERATION
  position:
    path: src/domain/entities/investment/position.ts
    notes: port of the API's PositionCalculator for the form preview (computeTotals, previewOperation); the API result is the source of truth after saving

errors: src/domain/entities/errors/investment/ (TickerExists, InvestmentArchived, InvestmentClassLocked, InvestmentFeesAboveSale, InvestmentNegativePosition(date), InvestmentAccountNotChangeable, InvestmentRowUseOperation)

interfaces:
  InvestmentRepository:
    path: src/domain/repositories/investment/investmentRepository.ts
    methods:
      [
        createAsset,
        createOperation,
        deleteAsset,
        deleteOperation,
        deleteValuation,
        getAsset,
        getAssets,
        getOperationLink,
        updateAsset,
        updateOperation,
        upsertValuation,
      ]
```

## Application

```yaml
use_cases: src/application/useCases/cases/investment/*UseCase.ts (createInvestmentAsset, createInvestmentOperation, deleteInvestmentAsset, deleteInvestmentOperation, deleteInvestmentValuation, getInvestmentAsset, getInvestmentAssets, getInvestmentOperationLink, updateInvestmentAsset, updateInvestmentOperation, upsertInvestmentValuation) — pass-through with addContext; they return domain entities (no DTO layer)
query_keys: src/application/queryKeys/investmentKeys.ts (investment, investment/assets/<status>, investment/asset/<id>)
```

## Infrastructure

```yaml
repository: src/data/repositories/repos/investment/investmentRepositoryImpl.ts (no cache: React Query caches the reads)
datasource (NestJS API): src/data/datasource/data/investment/api/index.ts
  errors: investmentApiError.ts (409 ticker, 422 messages -> domain errors, negative-position date parsed from the message, 403 "account you can't change")
  endpoints: GET/POST /v1/investments/assets, GET/PATCH/DELETE /v1/investments/assets/:id, POST /v1/investments/assets/:id/operations, PATCH/DELETE /v1/investments/operations/:id, PUT /v1/investments/assets/:id/valuations/:date, DELETE /v1/investments/valuations/:id, GET /v1/finance/transactions/:id (getOperationLink reads `investment`)
  fix-6: the approve body holds only `APPROVE_BODY_KEYS` (incomeApi.ts; no `withFinance`); a 400 with `details` becomes `FieldInvalid.fields` (financialApiError `refusedFields`) and `getInvestmentErrorMessage` shows `common.errors.fieldInvalid` (labels `common.errors.fieldLabels.*`) or `common.errors.fieldUnknown` (field unknown to the form)
  validation: quantities/prices are normalized ("10,5" -> "10.5") and must be > 0 BEFORE the call (FieldInvalid)
model: src/data/models/investment/InvestmentModel.ts (API shape, no toJSON)
```

## Presentation

```yaml
routes: app/(app)/(tabs)/investments/{_layout,index,asset/[id]}.tsx (tab "investments" after Finances; the Stack lives in Investment/Layout)
screens:
  List: src/presentation/screens/Investment/List (owner chips via the finance owner filter, All/Archived SegmentedControl with counts, search by ticker/name, spec 140: PortfolioSummaryCard (BRL total, result, cost, quotes line + refresh, AllocationBar that filters by class), PendingStrip (income suggestions + matured titles), ListToolbar (search, tabs, sort menu, collapse/expand all), one collapsible class block per class (AssetClassBlock: BlockHeader/ColumnsHeader/BlockFooter slices of a CardSlice) with BRL totals, share and result, lean 4-column AssetRowItem (phone variant with 3 lines, class-specific columns, badge only for old/manual/missing quotes), open blocks and sort remembered per user in `@investment_list_ui_<userId>`, footnote; states skeleton/error/empty/no results; archived family = read-only)
  Detail: src/presentation/screens/Investment/Detail (6 summary cards, operations list -> operation modal, value history with delete, "More actions" sheet: edit / archive-reactivate / delete with a ConfirmDialog that lists operations and finance entries, archived banner with Reactivate; `?operation=<id>` opens that operation once)
modals (MODAL_ROUTES names):
  investment_asset: Modals/AssetModal (class SelectField, ticker upper-cased and filling the name, owner chips, currency (USD suggested for foreign stock, read-only for B3 classes and locked after the first operation), optional first value)
  investment_operation: Modals/OperationModal (Buy/Sell, date, quantity, price, up to 10 fees (kind, amount, description for Other), summary, "Generate finance entry" switch + account SelectField (active, asset currency, writable owner, BROKERAGE first), preview: new average price / realized result; sell above the held quantity blocks saving; read-only when the linked account is not reachable)
  investment_valuation: Modals/ValuationModal (date + value per unit, "Position: q x price = value")
helpers: Investment/models/{assetList (buildEntries by class, summarizePortfolio, classTotals, sortRows, figuresOf),format,quoteInfo (rowBadge)}.ts, Investment/utils/investmentErrorMessage.ts, Investment/hooks/invalidateInvestments.ts (invalidates investment queries AND finance data)
testIds: src/presentation/screens/Investment/testIds.ts (investment.list.*, investment.detail.*, investment.asset-modal.*, investment.operation-modal.*, investment.valuation-modal.*)
finance_integration: Financial/Transactions rows of INVESTMENT_CONTRIBUTION / INVESTMENT_REDEMPTION ("Compra ITSA4", category translated from the key, "outside totals" caption) open the operation (`onInvestmentPress` -> getInvestmentOperationLinkUseCase -> /investments/asset/<assetId>?operation=<id>); they are never edited as transactions
```

## Design deviations (spec 102)

- One View per screen that adapts through `useDensity()`; the artboard's mobile "fees collapsed into one line with Edit" is not built: the fee list stays expanded on compact.
- The fee breakdown panel of the detail artboard is not a separate panel: tapping an operation opens the operation modal, which lists its fees.
- The archive banner and the list use the app's own components (SegmentedControl for the Assets/Archived tabs).

## Automatic quotes (spec 104)

```yaml
entities: InvestmentAsset gains quote (InvestmentQuote), priceSource (QUOTE|MANUAL), fx (rate of the day, USD assets), averageFxRate, brl (InvestmentBrlResult: cost, marketValue, result, resultFromAsset, resultFromFx, resultPercent) and operationsWithoutFxRate; InvestmentOperation.fxRate; new InvestmentPriceHistory/InvestmentPricePoint, InvestmentQuotesRefresh, InvestmentTickerSuggestion; enums InvestmentPriceKind, InvestmentPriceRange, InvestmentPriceSource, InvestmentQuoteMarket and QUOTED_CLASS_MARKET
errors: TickerNotFound (422 TICKER_NOT_FOUND), QuoteSourceUnavailable (503 QUOTE_SOURCE_UNAVAILABLE), QuoteRefreshTooSoon(retryAfterSeconds) (429 REFRESH_TOO_SOON); mapped in investmentApiError.ts from the `code` of the body
repository/use cases: searchTickers, refreshQuotes, getPriceHistory (searchInvestmentTickersUseCase, refreshInvestmentQuotesUseCase, getInvestmentPriceHistoryUseCase); query keys investmentKeys.priceHistory / tickerSearch
datasource: GET /v1/investments/tickers/search?market=&q=, POST /v1/investments/quotes/refresh { assetIds? }, GET /v1/investments/assets/:id/price-history?range=; operations send fxRate ("5,2236" -> "5.2236"; undefined = the API defaults it, null/"" = none)
list: columns Asset, Quantity, Price, Today, Current value (BRL below for USD), Result (BRL for USD), Updated (models/quoteInfo.ts: time / yesterday / date / manual, warning color when stale or manual over a quote); header "Quotes from 13:00 · updated every hour" + "Refresh now" (hooks/useQuoteRefresh.ts: 1 per minute, countdown from nextRefreshAt or the 429, source-down banner)
detail: price block, "Today's quote" panel, ChartPanel (LineChart over detail/models/priceChart.ts: price or "Position in BRL" for USD, ranges 1M/6M/1Y/All, points before the first close dashed), BRL result card + average rate, "Enter manual value" / "Back to automatic quote" (deletes the newest manual value)
asset modal: TickerAutocomplete (@components, over AutocompleteField, 300 ms debounce, 10 results) for quoted classes; a ticker typed but not picked blocks saving ("No asset found for ..."); the market sets the currency (read-only); quote box with the picked price; spec 111: each result carries `assetClass` (badge "Ação"/"FII"), picking a ticker of the other B3 class moves the class with a notice (`classNotice`), the mirrored check (`classMismatch` in `assetFormState`) and the API's `422 TICKER_CLASS_MISMATCH` (domain error `TickerClassMismatch`, `expectedClass`) show on the ticker field; editing an asset with operations only offers Ações and FIIs (`classOptions`, hint `classHintLocked`) and asks "Mudar classe" (`classChange`) before sending
operation modal: "Exchange rate (BRL per USD)" for non-BRL assets, placeholder = the current rate
```

Design deviations (spec 104): the purchase markers of the chart are not drawn (the shared `LineChart` has no markers; the dashed segment and the legend carry the history start); the "fee breakdown" panel of spec 102 is unchanged; the asset list drops the Cost, Average price and Realized columns (they stay on the detail) to fit Price, Today and Updated.

## Fixed income calculated (spec 105)

```yaml
entities: InvestmentAsset.fixedIncome (InvestmentFixedIncome: product, taxExempt, maturityDate, liquidity, liquidityDate, currentEffectiveRate, maturityPending, today {gross, iof, ir, net}; the detail adds rates, adjustments, lots, atMaturity), InvestmentOperation.netAmount/redemptionKind; results InvestmentFixedIncomeWriteResult, InvestmentFixedIncomeAdjustmentResult, InvestmentFixedIncomeRedemptionPreview, InvestmentFixedIncomeSimulation; enums InvestmentFixedIncomeProduct/Liquidity/RateMode/RedemptionKind, InvestmentFeeKind.INCOME_TAX/IOF, TAX_EXEMPT_PRODUCTS
errors: InvestmentRedemptionTooLarge(availableNet | date) (422 with details), InvestmentUseFixedIncomeActions (422)
repository/use cases: createFixedIncomeTitle/Rate/Contribution/Redemption, upsertFixedIncomeTerms/Adjustment, updateFixedIncomeRate, deleteFixedIncomeRate/Adjustment, simulateFixedIncome, previewFixedIncomeRedemption (use cases createInvestmentFixedIncome*UseCase and friends, one per method); the datasource lives in data/datasource/data/investment/api/fixedIncomeApi.ts (percentages "14,90" -> "14.9", the mode decides which rate fields go)
query keys: investmentKeys.fixedIncomePreview / fixedIncomeSimulation
```

```yaml
presentation:
  models: Investment/FixedIncome/models/fixedIncome.ts (defaultTaxExempt, rate form + previewEffectiveRate, rateSummary/rateEntry, chipsOf, liquidityWarningOf, lotTaxesKey); hooks useEligibleAccounts (active BRL accounts of a writable owner, brokerage first), useDebouncedValue (400 ms); components RateFields (mode control + fields + effective rate)
  new title: AssetModal "Calculate from the rate" switch (new FIXED_INCOME asset, on by default) -> replaceModal investment_fixed_income -> Modals/FixedIncomeTitleModal (product, owner, name, tax exempt, amount, date, account, maturity, liquidity (+ grace date), rate, estimate at maturity from simulate)
  detail: Detail/components/FixedIncomeSection (rate line, five cards, pending banner, tabs Lots/Rates/Operations with edit/delete, "At maturity" panel; the header shows the four actions, Redeem + "More actions" on compact); the manual price/quote/valuation sections are not rendered for a calculated title
  modals (MODAL_ROUTES): investment_fixed_income, investment_fixed_income_contribution, investment_fixed_income_redeem (partial/total, liquidity warning, debounced preview, opens as TOTAL on the maturity date from the pending card), investment_fixed_income_rate (update, or edit with rateId), investment_fixed_income_adjust (compares with the gross of today)
  list: the matured titles are rows of the PendingStrip (confirm redemption), the liquidity chip is a badge in the asset cell (grace period in the warning tone)
testIds: investment.fixed-income-modal.*, investment.redeem-modal.*, investment.contribution-modal.*, investment.rate-modal.*, investment.adjust-modal.*, investment.detail.fi-*, investment.list.pending-*
e2e: e2e/flows/investment/fixed-income-calculated.yaml, fixed-income-pending-maturity.yaml (spec-105)
```

Design deviations (spec 105): the adjust modal compares the statement with the app only for today (the detail has no curve for other dates; the API returns `computedGross` after saving); the operations tab of a calculated title lists contributions and redemptions read-only with delete (editing goes through new actions); the estimate of the rate in the forms is a client preview, the API derives and stores the real effective rate.

## Investment income (spec 107)

```yaml
entities: InvestmentIncome (netAmount cents, quantity/amountPerUnit decimal strings, status PLANNED|RECEIVED, overdue, estimatedGross/Withheld, withholdingRate), InvestmentIncomeDefaults, InvestmentIncomePage (+ summary), InvestmentIncomeSuggestion (canApproveDirectly, estimatedNet), InvestmentIncomeLink; enums InvestmentIncomeType/InvestmentIncomeStatus, defaultIncomeType(class) and incomeWithholdingBps(type, class) in domain/entities/investment/enums.ts (display only, the API is the source of truth)
errors: InvestmentCurrencyMismatch (422 CURRENCY_MISMATCH), InvestmentIncomeIncomplete(missing) (422 INCOME_INCOMPLETE), InvestmentIncomeLocked (422 EXTERNALLY_LOCKED), InvestmentIncomeReceived (409 ALREADY_RECEIVED); mapped in investmentApiError.ts from the `code` of the body
repository/use cases: createIncome, updateIncome, receiveIncome, deleteIncome, getIncome, getIncomes (keyset page), getIncomeDefaults, getIncomeLink, getIncomeSuggestions, approveIncomeSuggestion, rejectIncomeSuggestion (use cases createInvestmentIncomeUseCase ... rejectInvestmentIncomeSuggestionUseCase); income writes also drop the finance caches
datasource: data/datasource/data/investment/api/incomeApi.ts (spread into investmentApi): POST|GET|PATCH|DELETE /v1/investments/incomes, POST .../:id/receive, GET /v1/investments/assets/:id/income-defaults, GET /v1/investments/income-suggestions, POST .../:id/approve|reject; decimals normalized ("0,47" -> "0.47") and above zero BEFORE the call; undefined leaves a field out, null clears it
detail: Detail/components/IncomeSection (own view model Detail/hooks/useIncomeSectionViewModel): pending suggestion cards on top, received-this-year and planned tiles, All/Planned/Received filter, rows with status badge (Planned, Overdue in warning, Received in income colors), check button on planned rows, "+ Add income" action
modals (MODAL_ROUTES): investment_income (Modals/IncomeModal: create `assetId`, edit `id`, approve-with-edit `suggestionId`; BottomSheet size "form" with FormColumns = two columns on web/tablet, one stack on mobile; net amount follows quantity x per unit until typed, estimate card for JCP / US dividend, account and category defaults with the "asset default" / "last used" hints), investment_month_income (Modals/MonthIncomeModal, spec 134: reads `GET /investments/incomes` for the current month per owner of the home filter, all pages; header totals come from the home summary query (same cache key as the card); Late / To receive / Received groups via MonthIncomeUIModel, Wide = BottomSheet dialog, Compact = BottomSheet, both one column (rows: ticker, type · date, Recurring badge under them, amount, Confirm); Confirm opens investment_income_receive, a row opens investment_income; the income modal's status follows the payment date until touched (`statusTouched`)), investment_income_receive (Modals/IncomeReceiveModal: planned value, net received, received on, account, gross estimate; Confirm and Delete income)
inbox: app/(app)/(tabs)/investments/suggestions.tsx -> Investment/Suggestions (SuggestionCard shared with the detail, empty state; fix-8: the API only returns suggestions with a payment date from today on, so the card shows "Pagamento dd/mm · data-com dd/mm" with no past hint and no "a definir" text, order and counts come from the API; data sources lists the NASDAQ provider and the INCOME_PAYMENT_DATE chain); the list screen shows the count in the PendingStrip (List/components/PendingStrip, one extra request: budget investment.list.mount.cold 3 -> 4)
finance_integration: Financial/Transactions rows with `externalLock: "INVESTMENT"` (TransactionUIModel.isInvestmentIncome) show the "Income" tag, never the regular pay button, open the income modal on press (onIncomePress -> getInvestmentIncomeLinkUseCase) and the receive modal from their check (onIncomeReceive)
testIds: investment.income.*, investment.income-modal.*, investment.income-receive-modal.*, investment.suggestions.*, investment.list.suggestions-card, financial.transactions.row.income-tag
e2e: e2e/flows/investment/income-manual-received.yaml, income-confirm-from-transactions.yaml, suggestions-inbox-empty.yaml (spec-107, fix-8: new empty text; approving a suggestion needs provider events in the database, so it is covered by the unit tests)
```

Design deviations (spec 107): the detail lists the first 50 incomes (no "load more" yet; the API pages by keyset); the web modal uses the app's `form` sheet, whose width follows `formDialogMaxWidth` (880 px).

## Home summary (spec 109)

`getHomeSummary({ ownerIds, today })` on the repository and datasource (`GET /v1/investments/summary`), consumed only by the home section (`home.getInvestmentsSummaryUseCase`, see `home.md`); entity `InvestmentsHomeSummary`.

## Corporate events (spec 108)

```yaml
entities: InvestmentOperationType gains SPLIT | REVERSE_SPLIT | BONUS (isInvestmentEvent, INVESTMENT_EVENT_TYPES, wholeUnitsAfterEvent(class) in enums.ts); InvestmentOperation gains corporateEvent (InvestmentOperationEvent: quantityBefore/After, averagePriceBefore/After, fractionQuantity, fractionCost, ratioFrom/To, bonusPercent/UnitCost) and fractionOfOperationId (the sale of a fraction); an event's money fields are "0" / 0 in the entity (the API omits them); InvestmentPosition.pendingFractions [{ eventId, date, quantity, cost }]; InvestmentAsset.pendingFractionCount and pendingEventSuggestions (list only); InvestmentEventSuggestion (date = data-com, preview fields)
position: domain/entities/investment/position.ts ports CorporateEventMath: previewEvent(existing, assetClass, draft) (floor to whole units for BR_STOCK/BR_REIT, fraction leaves with round_half_up(cost x fraction / raw), bonus cost) and previewOperation(existing, draft, assetClass) replays events and fraction sales (same-day order: buys/sells, events, fraction sales)
errors: InvestmentNoPosition(date) (422 "no position on"), InvestmentFractionBreaks(date) (422 "removes the fraction sold on"), InvestmentFractionAlreadySold (409 FRACTION_ALREADY_SOLD); a negative position keeps InvestmentNegativePosition; mapped in investmentApiError.ts and investmentErrorMessage.ts
repository/use cases: createEvent, createFractionSale, getEventSuggestions, approveEventSuggestion, rejectEventSuggestion (use cases createInvestmentEventUseCase, createInvestmentFractionSaleUseCase, getInvestmentEventSuggestionsUseCase, approveInvestmentEventSuggestionUseCase, rejectInvestmentEventSuggestionUseCase); editing an event or a fraction sale goes through updateOperation (ratioFrom/To, bonusPercent/UnitCost (null clears), grossAmount), deleting through deleteOperation; only the fraction sale drops the finance caches
datasource: data/datasource/data/investment/api/eventApi.ts (spread into investmentApi): POST /v1/investments/assets/:id/operations with an event body, POST .../operations/:id/fraction-sale, GET /v1/investments/event-suggestions, POST .../event-suggestions/:id/approve|reject; ratios and percent normalized ("0,5" -> "0.5") and above zero BEFORE the call, an empty cost per new share is sent as null
detail: Events/components/EventBanner (StatusBanner role=status, "Ver sugestão" opens the oldest suggestion in the event modal), Events/components/EventSuggestionsSection + EventSuggestionCard (Recusar / Editar / Aprovar, "Depois do evento" block, past-sells hint), Detail/components/EventRow (neutral chip, ratio, before -> after, fraction cost, quantity delta, "sem lançamento", "Vender fração de X" while pending), "Fração a vender" summary card, fraction sale rows labelled "Venda de fração" (sell count excludes them)
modals (MODAL_ROUTES): investment_operation gains the Evento segment (hidden for FIXED_INCOME; opens straight into it for an event being edited or for suggestionId): Modals/OperationModal/views/EventForm + hooks/useEventFormViewModel + models/eventFormState (type picker, data-com, ratio or percent + cost per new share, before/after table, fraction box, "Lançamento no finance: nenhum", Aprovar evento / Recusar sugestão, delete with the listing of the fraction sale); investment_fraction_sale (Modals/FractionSaleModal: create with eventId, edit with id; date, auction amount, optional brokerage/exchange fees, account, write-off switch (amount 0, no finance entry), realized result strip)
inbox: Investment/Suggestions has the tabs Todas / Proventos / Eventos (two requests: income and event lists; budget investment.suggestions.mount.cold 1 -> 2); the home "Sugestões" card sums the income count and pendingEventSuggestions of the loaded assets (no extra request)
testIds: investment.event.* (banner, row, sell-fraction, modal fields), investment.fraction.* (pending card, fraction sale modal), investment.suggestions.event.*, investment.suggestions.tabs
e2e: e2e/flows/investment/corporate-events.yaml, corporate-event-no-position.yaml (spec-108; approving a suggestion needs provider events in the database, so it is covered by the unit tests)
```

Design deviations (spec 108): "Ver sugestão" opens the suggestion in the event modal instead of scrolling (the screen has no scroll anchors); the inbox card has no past-sells hint (the inbox has no operations; the detail shows it); fee rows of the fraction sale are Brokerage / Exchange fees only; the delete confirmation lists the sale and its finance entry without the account name (no extra request).

## Investments overview (spec 110)

```yaml
sections: Overview and Assets are DRAWER sections like finance (owner decision, the artboard's in-page tabs are not built): Investment/Layout/models/investmentSections.ts (INVESTMENT_SECTIONS, getInvestmentSection, getInvestmentSectionPath), rail children in Navigation/models/navigationItems.ts, `section_picker` shared with finance (Financial/SectionPicker picks the module from the path, testIDs investment.layout.section-sheet-*), the investments tab opens /investments/overview (AppTabBar) and a re-press on the bottom bar opens the picker; Investment/Layout/components/SectionHeader (overline "Investimentos" + section title, title opens the picker below expanded) is used by the Overview and the asset list
owner filter: hooks/useInvestmentOwnerFilter.ts (module store shared by both sections)
data: GET /v1/investments/dashboard -> InvestmentsDashboard (InvestmentEntities.ts), investmentApi.getDashboard (api/dashboardApi.ts), InvestmentModel.toDashboard, getInvestmentsDashboardUseCase, investmentKeys.dashboard
screen: Investment/Overview (route app/(app)/(tabs)/investments/overview.tsx): hooks/useInvestmentOverviewViewModel (period from models/investmentPeriod.ts: no future, 10-year custom range; selections reset with the owner or the period), components OverviewToolbar (reuses the finance PeriodArrows and CustomPeriodSheet through optional props), Tiles, EvolutionBlock (LineChart: market accent with area + invested dashed), AllocationBlock (DonutChart + legend buttons + USD detail of the selected class), RankingBlock (10 rows, See all, class chip), IncomeBlock (ColumnChart incomeOnly), StateBanners; models seriesModel / allocationModel / rankingModel / incomeModel
testIds: investment.overview.* (Overview/testIds.ts)
e2e: e2e/flows/investment/overview.yaml, overview-empty.yaml (spec-110); the subflow open-investments now taps the Assets section
perf: investment.overview.mount.cold / render.mount (perf/budgets/investment.json)
```

Design deviations (spec 110): Overview and Assets are drawer sections, not tabs (owner); the phone shows the same five tiles in two columns instead of one combined card; the USD detail opens when the Foreign class is selected (no web hover); the preset is kept in memory like the finance Overview; slice and legend colours come from `investmentClassPalette` (light and dark).

## Target allocation and "Where to invest" (spec 139)

```yaml
sections: Allocation is a DRAWER section after Assets (INVESTMENT_SECTIONS "allocation", path /investments/allocation, rail testID navigation-rail-investment-allocation); the module owner filter: one owner, or "All" = one allocation per active owner (OwnerAllocation component, each with its own targets; no consolidated target)
entities: InvestmentAllocation (classes with targetBp/currentBp/gapCents/status, assets with score/effectiveScore/currentInClassBp/idealInClassBp, settings, quotes), InvestmentContribution (blocks ASSET|CLASS with unitPrice/amountUsd/fxRate, after rows, notices), InvestmentAsset.score (0..100, optional)
data: data/datasource/data/investment/api/allocationApi.ts (GET /v1/investments/allocation, PUT .../targets, PUT .../settings, POST .../simulate), InvestmentModel.toAllocation/toContribution, use cases getInvestmentAllocationUseCase, setInvestmentAllocationTargetsUseCase, setInvestmentContributionSettingsUseCase, simulateInvestmentContributionUseCase, investmentKeys.allocation/contribution; score travels on createAsset/updateAsset
screen: Investment/Allocation (route app/(app)/(tabs)/investments/allocation.tsx): hooks/useAllocationViewModel (owner filter, owner ids) and hooks/useOwnerAllocationViewModel(ownerId) (class chips, score drafts saved 600 ms after the last tap through updateInvestmentAssetUseCase, amount -> opens the modal), components TargetsCard (TargetBar per class), ScoresCard (NumberStepper per asset), SimulatorCard (amount, summary, furthest from target), models/allocationModel (formatBp, formatPp, parseMoneyToCents, parsePercentToBp, purchaseQuantity, furthestFromTarget)
modals (MODAL_ROUTES): investment_allocation_targets (Modals/AllocationTargetsModal: percent per class, blank = outside, sum must be 100% or empty, StackedBar preview, HighlightRow sum), investment_contribution (Modals/ContributionModal: amount, max 1/2/3, minimum block remembered per owner 400 ms after the change, blocks, after table, "Record purchase" opens investment_operation with quantity and unitPrice params)
asset modal: Modals/AssetModal gets the score field (NumberStepper, "No score = 50")
kit: TargetBar (value + target marker) and StackedBar (segments) in src/presentation/components
history: ActivityEntityType ALLOCATION_TARGETS / ALLOCATION_SETTINGS (label and target path /investments/allocation)
testIds: investment.allocation.* (Allocation/testIds.ts)
e2e: e2e/flows/investment/allocation.yaml (spec-139)
perf: investment.allocation.mount.cold / render.mount, investment.allocation-targets.*, investment.contribution.* (perf/budgets/investment.json)
```

Design deviations (spec 139): Allocation is a drawer section, not an in-page tab (owner rule); on the phone "Adjust" is not a separate bottom sheet, the settings sit above the blocks in the same full-screen modal; "Invest in an existing one" for a class block goes to the Assets list (no asset picker), "New title" opens the fixed income or asset modal; "Record purchase" keeps the default account of the operation form.

## Asset conversion (spec 112)

```yaml
entities: InvestmentOperationType gains CONVERSION_OUT | CONVERSION_IN (isInvestmentConversion in enums.ts); InvestmentOperation gains conversion (InvestmentOperationConversion: counterpart assetId/ticker, ratio, cash part, locked) and conversionCost; InvestmentAsset gains convertedTo / convertedFrom (InvestmentConversionLink); InvestmentConversion (+ side, result) in InvestmentEntities.ts
position: domain/entities/investment/conversion.ts previewConversion(draft) ports the API's ConversionMath (raw = quantity x ratioTo / ratioFrom, whole units for BR_STOCK/BR_REIT, fraction cost, cash cost) for the modal preview
errors: InvestmentConversionChainLocked(ticker, date), InvestmentConversionLaterOperations(ticker, date, dates), InvestmentConvertedOrigin(ticker), InvestmentUseConversionRoute, InvestmentArchivedDestination (mapped in investmentApiError.ts and investmentErrorMessage.ts)
repository/use cases: createConversion, getConversion, updateConversion, deleteConversion (createInvestmentConversionUseCase, getInvestmentConversionUseCase, updateInvestmentConversionUseCase, deleteInvestmentConversionUseCase); datasource api/conversionApi.ts: POST /v1/investments/assets/:id/conversions, GET|PATCH|DELETE /v1/investments/conversions/:id
modal (MODAL_ROUTES): investment_conversion (params assetId, id to edit) - Modals/ConversionModal: two columns on web/tablet (FormColumns), bottom sheet on mobile; destination = existing asset (same owner, class, currency, active, not the origin) or a new one (TickerAutocomplete + name); ratio, optional cash (account + reference value prefilled from the stored close); right column = before/after of both positions, fraction box, finance strip
detail: Detail/components/ConversionRow (row menu: edit, sell fraction, delete; edit/delete disabled with the reason while locked), ConversionBanners ("Convertido em" with Abrir, one "Veio de" per incoming conversion), ConversionMenu and ConversionDeleteDialog in views/Wide.tsx; models/conversionModel.ts (canConvert, conversionOutcome, conversionDeleteSummary); the actions menu gains "Converter em outro ativo" (active, non-fixed-income asset with a position)
testIds: investment.conversion.* (modal fields in testIds.modal.conversion, detail items in testIds.conversion)
e2e: e2e/flows/investment/asset-conversion.yaml, asset-conversion-empty.yaml, asset-conversion-delete.yaml (spec-112); subflow setup/create-investment-conversion.yaml
perf: investment.conversion.mount.cold / render.mount (perf/budgets/investment.json)
```

Design deviations (spec 112): the banners use the app's StatusBanner (warning tone) instead of the artboard's blue notice; the disabled menu items show the locked reason as their subtitle; the ticker search of "Criar novo" is the same TickerAutocomplete as the asset modal.

## Market indexes and Settings (spec 113)

```yaml
sections: Settings is the third DRAWER section (Overview, Assets, Settings): INVESTMENT_SECTIONS gains `settings` (path /investments/settings, rail testID navigation-rail-investment-settings), getInvestmentSection maps /investments/settings, Layout Stack gains `settings`; the section header reuses Investment/Layout/components/SectionHeader
data: GET /v1/investments/market-indexes, GET .../:index/history?from=&to=, POST .../refresh -> InvestmentMarketIndexes / InvestmentMarketIndexHistory (InvestmentEntities.ts), investmentApi marketIndexApi.ts (spread into investmentApi, 429 REFRESH_TOO_SOON -> QuoteRefreshTooSoon), InvestmentModel.toMarketIndexes/toMarketIndexHistory, use cases getInvestmentMarketIndexesUseCase / getInvestmentMarketIndexHistoryUseCase / refreshInvestmentMarketIndexesUseCase, investmentKeys.marketIndexes / marketIndexHistory
shared hook: Investment/hooks/useMarketIndexes (key shared by Settings, the rate form and the title detail rate line)
screen: Investment/Settings (route app/(app)/(tabs)/investments/settings.tsx): hooks/useInvestmentSettingsViewModel (refresh mutation, 429 toast, stale notice, history modal, plus `reinvestment` from hooks/useReinvestmentSettingsViewModel), models/settingsModel (percentLabel, updatedWhen, staleNotice, isEmptyIndexes), models/reinvestmentModel (owner items, preview texts, error mapping), components IndexCards (CDI, Selic, IPCA cards with "See history"), FxCards (read only), ReinvestmentCards (spec 165 monthly reinvestment block, rendered after the source box in every state of the index body), views/Wide (header, subtitle, updated-at + Refresh now, stale StatusBanner, empty state with Fetch now, skeletons, error retry, source box, minute-limit Toast + reinvestment error Toast)
modal: investment_index_history (Modals/IndexHistoryModal, param ?index=CDI|SELIC|IPCA): period chips 6m/12m/5y/first (first = the 30 years the API allows), LineChart of the step points (monthly IPCA), changes table with delta, followers linking to the title; two columns through FormColumns on web/tablet, stacked on mobile; models/historyModel (historyRange, chartPoints, deltaLabel)
fixed income: the rate form and entities no longer carry indexRate; RateFields shows the CDI/IPCA info box with a link to Settings and "Changes by itself when the CDI changes"; previewEffectiveRate(form, indexes) uses the stored daily CDI / Focus expectation (null until stored); rateSummary(rate, locale, cdiAnnual) writes "110% of the CDI (CDI 14.9% today)"; InvestmentFixedIncome gains indexMissing (totals are zero, the detail shows a banner) and needsReview (banner with the redemption date)
testIds: investment.settings.* (Settings/testIds.ts), investment.detail.fi-index-missing-banner, fi-needs-review-banner
e2e: e2e/flows/investment/settings-indexes.yaml, settings-refresh-limit.yaml (spec-113)
perf: investment.settings.* and investment.indexHistory.* (perf/budgets/investment.json)
```

## Recurring income (spec 115)

```yaml
entities: InvestmentIncome gains withFinance, seriesId, occurrenceNumber; InvestmentIncomeSeries (frequency { unit, interval } from the 114 RecurrenceFrequency, endDate, exDateOffsetDays, withFinance, endedAt/endReason, nextPaymentDate, plannedCount), InvestmentIncomeSeriesCreated, InvestmentIncomeSeriesPreview, InvestmentProjectedIncome; enums InvestmentIncomeSeriesEndReason (END_DATE|POSITION_ZERO|MANUAL|SPLIT) and InvestmentIncomeScope (ONLY_THIS|THIS_AND_NEXT|ALL)
errors: InvestmentNoPositionAtStart(firstBuyDate) (422 NO_POSITION_AT_START), InvestmentTooManyOccurrences(count, max) (422 TOO_MANY_OCCURRENCES); copy in utils/investmentErrorMessage.ts
repository/use cases: createIncomeSeries, previewIncomeSeries, getIncomeSeries(assetId), getIncomeSeriesById, getIncomeSeriesProjections({from,to}), updateIncomeSeries (create/preview/get/getById/getProjections/updateInvestmentIncomeSeriesUseCase); deleteIncome takes { id, scope? } and updateIncome takes scope + the series rule fields
datasource: data/datasource/data/investment/api/incomeSeriesApi.ts (POST /v1/investments/income-series[/preview], GET .../?assetId, GET .../:id, GET .../projections?from&to, PATCH .../:id); incomeApi sends `withFinance` and the `scope` query; the per-unit value is normalized ("1,10" -> "1.1") and above zero before the call
modal: IncomeModal gains the "Add to Finance" switch (off: no account or category, explanation card), the "Repeat" switch (create only) with the shared RecurrenceBlock (spec 114), end date, ex-date offset, "mark past as received", the API preview (debounced 400 ms: counts, next dates, ends-by-position) and the count in the button ("Add N incomes", disabled with the 600 limit or an error); editing an income of a series opens the scope dialog first (OptionRow list: only this, this and next, all), ONLY_THIS keeps the single form, THIS_AND_NEXT adds the rule block, ALL edits per unit/account/category/notes/finance; `?seriesId=` edits the series header (end date included, clearing it reopens an ended series); IncomeReceiveModal hides the account for an income without finance and deletes only the occurrence of a series
detail: IncomeSection shows a card per series ("Series · Monthly yield", rule, "Edit series", ONE ended reason line per END_DATE/POSITION_ZERO/MANUAL/SPLIT) and hides the card of an ended series whose `plannedCount` is 0 (`hasCard` in useIncomeSectionViewModel; `seriesById` keeps every series for the "n/total" labels; a missing `plannedCount` from an older API keeps the card; spec 169), "n/inf" on the rows, the next 3 projected occurrences of each active series (dashed "Projected" badge); OperationModal warns that a sale that zeroes the position ends the series ("N planned will be deleted", from the planned incomes of the asset)
finance: projected items that come from a series carry assetId/investmentIncomeSeriesId (UpcomingModel, ProjectedOccurrenceModel -> toTransactionDTO sets externalLock INVESTMENT and investmentAssetId): the Home upcoming row shows the "Income" badge and opens the asset, the transactions list row opens the asset and has no confirm check
testIds: investment.income.{withFinance,repeat,repeatInterval*,repeatUnit,endDate,exDateOffset,markPastReceived,seriesPreview,seriesSummary} (modal.income), investment.incomeSeries.{card,edit,ended,sell-warning,scope.<SCOPE>}
e2e: e2e/flows/investment/income-series-create.yaml, income-without-finance.yaml, income-series-edit-this-and-next.yaml, income-series-ends-on-sale.yaml (spec-115; spec-169 asserts the card is gone after the sale), income-series-ended-hidden.yaml (spec-169); setup script create-investment-income-series.js, today-dates.js gains THREE_MONTHS_AGO_KEY/SIX_MONTHS_AGO_KEY
```

Design deviations (spec 115): the modal keeps the app's two-column `form` sheet (the artboard's exact grouping is not reproduced: the repeat block sits under the account and category fields of the right column); the scope dialog is the sheet's option list, shown before the form; "Edit series" reuses the income modal on the series (no separate modal route); the projected rows come from the projections endpoint of the whole owner scope, filtered to the asset; the series total shows "n/inf" only (the count of a series with an end date is not computed).

## Activity history (spec 127)

The Investments menu has a "Histórico" section (`/investments/history`, between Assets and Settings) that mounts the same screen as Finance with the Investments module preselected, wrapped by `Investment/History` (a padded `Screen` + `SectionHeader section="history"`, since the investments layout is a bare Stack and the Finance layout supplies those); see `docs/ai/modules/financial.md`. Investment entries open the asset (`/investments/asset/<id>`) or the operation/income modal using `summary.extra.assetId`.

## Data sources (spec 132)

Needs API 7.5.0. The Investments menu has a fifth section "Fontes de dados" (`/investments/data-sources`, `INVESTMENT_SECTIONS` item `dataSources`, rail testID `navigation-rail-investment-dataSources`, route `app/(app)/(tabs)/investments/data-sources.tsx`). Deviation from the artboard: the artboard shows it under the app Settings list; it is an Investments section like Settings (spec 113), because that is where Indexes live.
data: `GET /v1/investments/data-sources` and `POST /v1/investments/data-sources/:provider/test` (`dataSourceApi.ts`, `InvestmentModel.toDataSources`/`toDataSourceTest`; 429 `REFRESH_TOO_SOON` -> `QuoteRefreshTooSoon`), use cases `getInvestmentDataSourcesUseCase`/`testInvestmentDataSourceUseCase`, `investmentKeys.dataSources`.
screen: `Investment/DataSources` (`hooks/useDataSourcesViewModel`: query, one test at a time, the answer or "wait N s" per provider; `models/dataSourcesModel`: status tone, usage progress, the 85% mark, banner, dates; `components/ProviderCard`: name + status badge, usage bar (`ProgressBar` gained `markAt`) or the unlimited line, last success/error, used for, "Test now"; `views/Wide`: subtitle + month/renewal, warning banner (brapi reserved/exhausted or a failing provider), card grid (2 columns when wide, 1 on a phone), "what comes from where" rows). Perf entries `investment.dataSources.mount.cold` and `.render.mount`.
asset detail: the price block shows "Source: {provider} · {time}" from `quote.source` + `quote.fetchedAt` (new `InvestmentQuote.fetchedAt`) and a link to the section (`onOpenDataSources`); the "updated every hour" line is gone (the B3 schedule is now 11:05, 13:05, 15:05 and 18:30).
notifications: type `MARKET_DATA_SOURCE` (module `INVESTMENT`) has its switch in the preferences; a notice item of it carries `snapshot.reason/percent/count/resetsOn` and the center reads its label from `notifications.marketData.<reason>`; its route `/investments/data-sources` opens the section (`resolveNoticeTarget`).

## Spaced reviews (spec 141)

Needs API 9.2.0. The Investments menu has a "Revisões" section (`/investments/reviews`, `INVESTMENT_SECTIONS` item `reviews`, icon `calendar-check-outline`, rail testID `navigation-rail-investment-reviews`, after Allocation).
data: `reviewApi.ts` (`GET /v1/investments/reviews?ownerId=`, `GET /reviews/summary`, `PUT /reviews/settings`, `GET|POST /assets/:id/reviews`, `POST|DELETE /assets/:id/reviews/postpone`) mapped by `ReviewModel`; entities in `domain/entities/investment/ReviewEntities.ts`; use cases `getInvestmentReviewsUseCase`, `getInvestmentReviewsSummaryUseCase`, `setInvestmentReviewSettingsUseCase`, `markInvestmentReviewedUseCase`, `postponeInvestmentReviewUseCase`, `undoPostponeInvestmentReviewUseCase`, `getInvestmentAssetReviewsUseCase`; keys `investmentKeys.reviews|reviewsSummary|assetReviews`.
screen: `Investment/Reviews` (`hooks/useReviewsViewModel`: ONE owner at a time (the module filter; "All" asks to pick one unless the user has a single owner), postpone with the 10-minute undo toast; `models/reviewsModel`: window days, badge, agenda dots, month labels; components `FeaturedCard`, `QueueCard`, `AgendaStrip`). Empty state with "Turn on reviews", read-only notice for an archived family.
modals: `investment_review` (`Modals/ReviewModal`: snapshot left, note/score/range of the next date right, footer "Postpone 7 days") and `investment_review_settings` (`Modals/ReviewSettingsModal`: switch, window 3/6/12/other 1-24, reminder switch saved through the 124 preferences as `INVESTMENT_REVIEW_DUE`, agenda preview). Both are two columns on web/tablet, one on the phone.
elsewhere: asset detail `Detail/components/ReviewsSection` (next date, "Review now", history with "Load more"); asset list row chip "Revisar" for the due assets (`hooks/useReviewsSummary`, shared query, never breaks the list); overview card `Overview/components/ReviewsCard`; notification type `INVESTMENT_REVIEW_DUE` and activity types `INVESTMENT_REVIEW`/`INVESTMENT_REVIEW_SETTINGS`.
Not built: a dedicated "Reviews:" phrase in the daily summary (the generic summary lists the due assets by ticker); an undo of a review made by mistake; the "full agenda" list (the queue is the accessible alternative of the dots).

## Fundamental matrix (spec 142)

Needs API 9.4.0. The Investments menu has a "Matriz Fundamentalista" section (`/investments/matrix`, `INVESTMENT_SECTIONS` item `matrix`, icon `clipboard-check-outline`, rail testID `navigation-rail-investment-matrix`, after Reviews). The owner asked for module sections in the rail/drawer, so the "Fundamental matrix" tab of the spec is this section, not an in-page tab of Reviews.
data: `matrixApi.ts` (`GET|POST /v1/investments/analysis-groups`, `PATCH /analysis-groups/:id`, `PUT /analysis-groups/order`, `GET|POST /analysis-groups/template`, `POST /analysis-groups/copy`, `GET /assets/:id/analysis[/form|/history]`, `PUT /assets/:id/analysis-groups`) mapped by `MatrixModel`; entities in `domain/entities/investment/MatrixEntities.ts`; `MatrixRefused` (`matrixCode` of a `MATRIX_*` 409/422) mapped to `investment.matrix.errors.<code>`; use cases `getInvestmentMatrixGroupsUseCase`, `createInvestmentMatrixGroupUseCase`, `updateInvestmentMatrixGroupUseCase`, `reorderInvestmentMatrixGroupsUseCase`, `getInvestmentMatrixTemplateUseCase`, `importInvestmentMatrixTemplateUseCase`, `copyInvestmentMatrixGroupsUseCase`, `getInvestmentAssetAnalysisUseCase`, `getInvestmentAssetAnalysisFormUseCase`, `getInvestmentAssetAnalysisHistoryUseCase`, `setInvestmentAssetAnalysisGroupsUseCase`; `markReviewed` takes `answers` and answers `matrix`; reviews carry `matrix { score, failed }`.
screen: `Investment/Matrix` (`hooks/useMatrixViewModel`: ONE owner like Reviews; class chips with counts, "Archived"; group cards with Edit / Duplicate / Move up / Move down / Archive; empty state with the template, "Create from scratch" and "Copy groups from…"; `models/matrixModel`). Groups reorder with the Move up/down buttons (no drag).
modals: `investment_matrix_group` (`Modals/MatrixGroupModal`: group data left, ordered questions right; edit, duplicate and create), `investment_matrix_template`, `investment_matrix_copy`, `investment_asset_groups` ("Groups of this asset"). The review modal (`Modals/ReviewModal`) shows the matrix in the left column (`components/MatrixBlock`: collapsible groups, Yes / No / Don't know, tap again to clear, "changed" marker against the previous answer) and the score card in the right column (`components/MatrixScoreCard`); the score field is pre-filled with the suggested score (`models/matrixScore` repeats the API rules for the live result; the API recomputes on save). Spec 170 changed the score rule, the required answers and the layout: see its section below.
elsewhere: asset detail `Detail/components/MatrixSection` (latest score, evolution, changes, "See answer history", "Groups of this asset"); history route `app/(app)/(tabs)/investments/asset/[id]/matrix-history.tsx` (`Investment/MatrixHistory`: question x review grid on web, one review at a time with arrows on the phone; changed cells are tinted and tagged "changed"); activity types `INVESTMENT_ANALYSIS_GROUP`, `INVESTMENT_ASSET_ANALYSIS_GROUPS`.
Not built: drag to reorder groups, the fixed bottom score bar and the "Continue" step of the phone review (the phone stacks the matrix, the score card and the note in one column), the orange outline of changed history cells (a tint plus the text "changed" is used because screens cannot style borders), the exact "Removes this group from N assets" count (the warning shows the asset count of the group as an upper bound).

## Balanced matrix score, required answers and support panel (spec 170)

Needs the API with spec 170 (`POST /assets/:id/reviews` answers 422 `MATRIX_ANSWERS_INCOMPLETE`, `GET /assets/:id/review-context`, limits and sector fields).

- **Score:** `Investment/models/matrixScore.ts` mirrors the API: `computeLiveMatrix` = `round(50 + 50 x (sum of Yes weights - sum of No weights) / sum of the weights of the weighted groups)`, question weight = group weight / questions of the group, "Don't know" and blank neutral, nothing answered = 50, no weighted group (or weight 0, or no questions) = `null` (never NaN), an eliminatory No = 0 with `wouldBe` = the formula value. `LiveGroupResult` carries `answered` (Yes+No), `blank` (no answer at all), `no`, `unknown`, `total`; `LiveMatrix.blank` is the sum. `firstBlankQuestion(groups, answers)` (group order, then question order), `groupState(group, answers)` and `MATRIX_RULE_CHANGED_ON = "2026-12-22"` (a previous review older than it gets the one-line "the score rule changed" hint under the delta). `MatrixGroupResult` (stored/API) gains `no` and `unknown`. Stored scores are never recomputed.
- **Required answers:** the review modal disables "Mark as reviewed" while a question is blank (`matrix.missing`), shows the hint "Answer the K blank questions..." (`reviews.modal-answer-hint`) and, on a phone, replaces "Continue: score and note" with "Go to the next blank (K left)". A 422 `MATRIX_ANSWERS_INCOMPLETE` (`MatrixAnswersIncomplete.missing`, mapped in `investmentApiError.ts`) keeps the modal open, keeps the hint and reads the form again (new questions start blank). "Postpone 7 days" never needs answers.
- **Matrix block:** `components/MatrixBlock` shows "X of Y answered · K left", the "Go to the next blank" button (`onNextBlank`: opens the group, `SegmentedControl.focusToken` takes the focus, the left pane scrolls through `FormColumns.leftScrollRef`), each group complete (green, check, "complete · N of N") or incomplete (orange, "x of N left"), a tinted blank row. `components/MatrixScoreCard`: score, delta, bar with the tick at 50 (`ProgressBar.markAt`) and "0 / 50 neutral / 100", one line per group ("8 yes · 2 no" or "2 left"), the rule text.
- **Support panel:** `Modals/ReviewModal/components/SupportPanel` (blocks: concentration with `ProgressBar` limit bars (tick at the limit, `warning` tone when near or over, room line in text), sector with the 5 largest positions and "same sector", class vs target, price/result/12 months/income/yield on cost, quote time and stale badge); rules in `models/panelModel.ts` ("near" = room under 20% of the limit). It reads `GET /assets/:id/review-context?today=` through `getInvestmentReviewContextUseCase` (key `investmentKeys.reviewContext(assetId)`, enabled only for an asset with matrix groups, invalidated by every investment write). Layout in `views/Wide.tsx`: window >= 1200 px (`THREE_COLUMNS_MIN_WIDTH`) three panes through `FormColumns.middle` (matrix 1.4, panel 1, score/note 0.85); narrower, the panel is the first block of the right column with a Hide/Show toggle; on a phone the "Data" button of the matrix header opens it in a `BottomSheet`. Loading = three skeleton cards; a business error shows `ErrorState` with a retry and the matrix stays usable (a network failure still reaches the global boundary like every query).
- **Limits:** `AllocationTargetsModal` gains the field "Maximum share of one asset in the portfolio" (`maxAssetPortfolioBp`, saved with `setInvestmentContributionSettingsUseCase` only when changed) and a "Max. of one asset in the class" input per class (`maxAssetInClassBp`, sent with the targets; blank = `null` = no limit; 0.01-100%). Entities: `InvestmentContributionSettings.maxAssetPortfolioBp`, `InvestmentAllocationClass.maxAssetInClassBp` (both optional/nullable). They only inform.
- **Sector:** `InvestmentAsset.sector` / `sectorSource` (`AUTO` | `MANUAL`); `UpdateInvestmentAssetParams.sector` (string = manual, `null` clears) and `sectorAuto: true`. `Investment/Sector` (`SectorDialog` + `useSectorDialogViewModel`) is a dialog, not a route (it must not replace the review modal and lose its answers): text field (max 60), chips with the sectors the owner already uses (from the context query), "Back to the automatic sector" for a `MANUAL` BR_STOCK/BR_REIT sector. Opened from the panel ("Edit" / "No sector - Set") and from the asset edit modal (row "Sector" + "Edit", editing only).
- **Kit changes:** `FormColumns.middle/middleFlex` (third pane of a fluid sheet), `ProgressBar` tone `warning`, `SegmentedControl.focusToken`.
- **testIDs:** `investment.reviews.panel*` (`reviewsTestIds.panel`), `investment.reviews.modal-answer-hint`, `investment.matrix.review-{missing,next-blank,question-<id>,group-status-<id>,rule-changed}`, `investment.sector.*`, `investment.asset-modal.{sector,sector-edit}`, `investment.allocation.{max-portfolio-input,max-in-class-input-<class>}`.
- **Perf:** `investment.review.mount.cold` goes from 4 to 5 requests (the context query; depth stays 2); fixtures `tests/perf/fixtures/investment.ts` `investmentReviewContext`.
- **E2E:** `flows/investment/review-required-answers.yaml` (blank counter, next blank, save refused until every answer, "Don't know" counts, clear by tapping again) and `review-support-panel.yaml` (sector set from the panel, limits set in the targets, limit bars and room lines), shared setup `subflows/investment/open-review-with-matrix.yaml`; the spec 142 flow `matrix.yaml` answers the only question of its group, so it still saves.
- **Design deviations:** the "Data" button sits in the matrix header (the `BottomSheet` has no header action); the limit bars use a scale of 125% of the limit (the artifact mixes scales); "next blank" scrolls programmatically only in the fluid web sheet (on a phone it opens the group and moves the focus); the panel error with a retry covers business errors (404), other failures go to the global boundary.

## Monthly reinvestment settings (spec 165)

Investments › Settings has a "Monthly reinvestment" section (`Settings/components/ReinvestmentCards.tsx`, after the source box; visible in every state of the index body): a title/help card and one card per readable owner (Personal + families sorted as owners come), with the owner name, kind (`kind.personal|family`) and switch on the right; archived families show a `ReadOnlyNotice` and every control is disabled.

- **Domain:** `InvestmentReinvestmentSettingsEntity` (`owner`, `ownerId`, `enabled`, `categoryId`, `accountId`, `preview { month, receivedCents, amountCents, missingFxCount }` in BRL cents); `InvestmentRepository` adds `getReinvestmentSettings({ ownerId })` and `setReinvestmentSettings({ ownerId, enabled, categoryId?, accountId? })` (`null` clears a default); errors `ReinvestmentInvalidCategory` (422 `INVALID_CATEGORY`) and `ReinvestmentInvalidAccount` (422 `INVALID_ACCOUNT`).
- **Data:** `ReinvestmentSettingsModel`, `api/reinvestmentApi.ts` (spread into `investmentApi`): `GET /v1/investments/reinvestment-settings?ownerId=` and `PUT /v1/investments/reinvestment-settings?ownerId=` with `{ accountId, categoryId, enabled }` (nulls explicit; PUT replaces the defaults and recalculates the current month when turned on); 403 → `FinancialOwnerNotAllowed`, 422 `Family is archived` → `FamilyArchived`; `investmentRepositoryImpl` forwards both methods.
- **Application:** use cases `getInvestmentReinvestmentSettingsUseCase` and `setInvestmentReinvestmentSettingsUseCase`; key `investmentKeys.reinvestmentSettings(ownerId)`; `@infrastructure/fetcher` gains `useQueries` (one query per owner with its own key, same defaults/error wrapping as `useQuery`).
- **Screen:** `Settings/hooks/useReinvestmentSettingsViewModel` (called by `useInvestmentSettingsViewModel` as `reinvestment`): reads owners (`useOwners`), the categories (`financeKeys.categories.raw()`) and accounts (`financeKeys.accounts.raw()`) of every readable owner, and one settings query per owner (`useQueries`, key `investmentKeys.reinvestmentSettings(ownerId)`); a focused screen refetches stale categories/accounts (to pick the category created from `add_new_category`). The switch and the pickers save at once with the effective values (optimistic draft, controls disabled while saving); on success it invalidates `investmentKeys.reinvestmentSettings(ownerId)` and `financeKeys.inbox.all()` (the API recalculates the month's item) and clears the draft; on error it reverts the draft and shows a Toast with the mapped copy (`reinvestmentErrorMessageKey`: 422 category/account, archived family, fallback `investment.settings.reinvestment.errors.generic`). When on, the card shows the expense `CategoryTreeField` (126 picker with `none` row), a `Button.Secondary` "Create ..." when the owner has no active expense category with the default name (opens `add_new_category` with `{ name: defaultCategoryName(localeTag), ownerId, type: "EXPENSE" }`, then selects the new category id), the optional account `SelectField` (first option "None" = `null`), the preview line (`investment.settings.reinvestment.preview`, money formatted in BRL) and the missing-FX plural note when `preview.missingFxCount > 0`; off shows `offHint`.
- **i18n:** `investment.settings.reinvestment.*` (title, help/helpExtra, preview, createCategory, defaultCategoryName, kind.personal|family, category/account pickers, off hint, missing-FX plurals, errors) in both locales; `getFinancialErrorMessageKey` maps the two 422 errors to `investment.settings.reinvestment.errors.invalidCategory|invalidAccount`.
- **testIDs:** `investment.settings.reinvestment` (root), `investment.settings.reinvestment.<ownerId>.switch` (spec), `.card`, `.category` (CategoryTreeField base), `.create-category`, `.account`, `.preview`, `.missing-fx`, `.read-only`, and `investment.settings.reinvestment.error|retry|toast`.
- **Perf:** `investment.settings.mount.cold` goes from 2 to 5 requests (market indexes + owners + categories + accounts + one settings query per owner; depth 2) and `investment.settings.render.mount` from 4 to 6 commits; `tests/perf/fixtures/investment.ts` gained `reinvestmentSettings` answered by `tests/perf/respond.ts`.
- **E2E:** no dedicated flow for the toggle (the API recalculation is covered by backend tests and the block by `Settings/index.test.tsx` + `useReinvestmentSettingsViewModel.test.ts`); the spec 165 flows cover the inbox and the Integrations tokens with an API-created token.
