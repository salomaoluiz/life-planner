# Stock Module Context

> Screens and modals render through `AdaptiveLayout` (spec 100): each folder has an `index.tsx` entry (calls the ViewModel once) and `views/Wide.tsx` (the View). View paths below point to `views/Wide.tsx`.

## Domain

```yaml
entities:
  StockEntity:
    path: src/domain/entities/stock/StockEntity.ts
    properties:
      - (Properties define the stock/inventory item structure)
      - createdAt (optional; also optional on StockDTO and StockModel)
  stockExpiration:
    path: src/domain/entities/stock/stockExpiration.ts
    description: Single source of truth for the 7-day expiration rule (calendar-day based, local time)
    exports:
      - CLOSE_TO_EXPIRATION_DAYS (7)
      - StockExpirationStatus (EXPIRED | EXPIRING | OK)
      - daysUntilExpiration(expirationDate, now)
      - getStockExpirationStatus(expirationDate, now)

interfaces:
  StockRepository:
    path: src/domain/repositories/stock/stockRepository.ts
    methods:
      - createStockItem
      - deleteStockItem
      - getStockItems
      - updateStockItem
```

## Application

```yaml
use_cases:
  createStockItemUseCase:
    path: src/application/useCases/cases/stock/createStockItemUseCase.ts
    behavior: Creates a new stock/inventory item.

  deleteStockItemUseCase:
    path: src/application/useCases/cases/stock/deleteStockItemUseCase.ts
    behavior: Deletes a stock item by ID.

  getStockItemsUseCase:
    path: src/application/useCases/cases/stock/getStockItemsUseCase.ts
    behavior: Retrieves all stock items for the user/family.

  updateStockItemUseCase:
    path: src/application/useCases/cases/stock/updateStockItemUseCase.ts
    behavior: Updates an existing stock item.

dtos:
  - name: StockDTO
    path: src/application/dto/stock/StockDTO.ts
```

Home attention rule: `getStockAttentionUseCase` (see `home.md`); the Stock tab's own rule is spec 011.

## Infrastructure

```yaml
repositories:
  stockRepositoryImpl:
    path: src/data/repositories/repos/stock/stockRepositoryImpl.ts
    implements: StockRepository

datasources:
  stockDatasource (NestJS API, `@infrastructure/api`):
    path: src/data/datasource/data/storage/items/api/
    errors: src/data/datasource/data/storage/items/api/stockApiError.ts (session/connectivity re-thrown, everything else GenericError with ids-only context)
    methods:
      - createStockItem: POST /v1/stock/items
      - deleteStockItem: DELETE /v1/stock/items/:id
      - getStockItems: GET /v1/stock/items?ownerId=<id>
      - updateStockItem: PATCH /v1/stock/items/:id (only defined fields; owner and ownerId together)

models:
  StockModel:
    path: src/data/models/stock/StockModel.ts
    notes: API camelCase shape, also the cache shape (cache key CACHE_STOCK_DATA is versioned `_v2`); no status field
```

## Presentation

```yaml
screens:
  Stock (list):
    path: src/presentation/screens/Stock/views/Wide.tsx
    composition: Screen + FlashList (ScreenHeader, SearchField, ChipGroup filters, grouped rows with ListItem/IconTile/Badge); sort sheet; states Skeleton/ErrorState/EmptyState/no-results; route param `/stock?filter=EXPIRING|EXPIRED|ALL` preselects the filter; toolbar add button; testIDs in `Stock/testIds.ts` (`stock.list.*`), form ids in `NewStockItemModal/testIds.ts` (`stock.item-form.*`), details ids in `StockItemDetails/testIds.ts` (`stock.item-details.*`)
  Home: see home.md

containers:
  - name: StockItemDetails
    path: src/presentation/screens/Stock/containers/StockItemDetails/index.tsx
    behavior: BottomSheet with the filled fields of one item; delete via ConfirmDialog (deleteStockItemUseCase)

modals:
  - name: NewStockItemModal
    path: src/presentation/screens/Stock/modals/NewStockItemModal/views/Wide.tsx
    behavior: BottomSheet modal `add_new_stock_item` (URL `/stock/add_new_stock_item` from Stock) (optional `ownerId` param preselects the owner); "More details" collapsed; quantity is digits-only (number-pad, >= 1); discard confirm when dirty

view_models:
  - useStockViewModel: src/presentation/screens/Stock/hooks/useStockViewModel.ts (query, 200 ms search debounce, filter/sort state, route param, sheets)
  - useStockItemDetailsViewModel: src/presentation/screens/Stock/containers/StockItemDetails/hooks/useStockItemDetailsViewModel.ts
  - useNewStockItemViewModel: src/presentation/screens/Stock/modals/NewStockItemModal/hooks/useNewStockItemViewModel.ts (+ useForm.ts: validateStockForm, buildStockParams)

ui_models:
  - StockItemUIModel: src/presentation/screens/Stock/models/StockItemUIModel.ts (status, badge, icon tile, date info, detail rows)
  - StockListUIModel: src/presentation/screens/Stock/models/StockListUIModel.ts (search, filter, sort, grouping "Needs attention"/"OK", counts; Expiring filter includes expired items)
  - NewStockItemUIModel: src/presentation/screens/Stock/modals/NewStockItemModal/models/NewStockItemUIModel.ts

notes: E2E flows in `e2e/flows/stock/` (spec 021) and `e2e/flows/family/family-stock-item.yaml` (spec 022; owner chips `stock.item-form.owner-<ownerId>`, filter chips `stock.list.filter-<ownerId|PERSONAL>`); status badges expose `stock.list.status-expired|expiring`, there is no out-of-stock status; no edit flow (spec 011 out of scope); i18n namespace `stock` (units shown via common.units.*)
```

## Responsive modal layout (spec 037)

`NewStockItemModal` is a `BottomSheet size="form"` with `FormColumns`: main fields left, the "More details" toggle and fields right. `useNewStockItemViewModel` opens `isMoreOpen` by default on `medium`/`expanded` (read once on mount). `StockItemDetails` and Quick add stay `dialog`.

## Archived families (spec 042)

`StockListUIModel` keeps the archived families' items out of All, Personal, Expiring / Expired, the counters and the Home attention count; the owner chip of an archived family is listed last with the archive marker and shows its items read-only (`vm.readOnly`: no add button, `stock.list.readonly-banner`, tapping a row shows `stock.list.readonly-toast` instead of the details sheet). The new-item form only offers active owners.

## Spec 116: lots, movements, categories, locations

- **Contract (breaking, API 6.0.0):** items carry `lots` only in the detail; the list is lean (`quantity`, `nearestExpiration`, `expirationStatus`, `hasOpenLot`, `needsRestock`, `category`, `location`). Units `unit|kilogram|liter`; days are `YYYY-MM-DD` read/written in local time by `@domain/entities/stock/stockDay`. Cache key `CACHE_STOCK_DATA` is `_v3` (list only, never the detail).
- **Domain:** `StockEntity` (+ `StockLotEntity`, `StockMovementEntity`, `StockCatalogEntity`), pure `stockQuantity` (display g/ml below 1, adaptive input `applyInput`/`toQuantity`), `stockDay`; `stockExpiration.ts` was removed (the API sends the status). Errors `StockNotEnoughQuantity`, `StockLotAlreadyOpen`, `StockCategoryInUse`, `StockLocationInUse` (mapped in `stockApiError`).
- **Data/application:** datasource files `getStockItem`, `stockMovements`, `stockCatalog`; repository `stockMovements`, `stockCatalog`, `toStockEntity`; use cases `getStockItem`, `createStockMovement`, `getStockMovements`, `getOwnerChangePreview`, `suggestStockItems`, `get|create|update|deleteStockCategory`, `createStockCategorySuggestions` and the same for locations. Home attention also lists `RESTOCK` items.
- **Presentation:** list with Repor/Vencendo/Vencido/Aberto badges and Categoria/Local filters (descendants expanded client side from `fetchCatalog`); `StockItemDetails` (tiles, lots, history with "Carregar mais", actions); `NewStockItemModal` (create + edit with `itemId`, owner-change preview, name suggestion hint, `QuantityField`); modal `stock_movement` (`StockMovementModal`: entry/consume/open/discard/adjust) and modal `stock_catalog` (`StockCatalogModal`: tree + locations). testIds `stock.item-form.*`, `stock.movement.*`, `stock.catalog.*`, `stock.item-details.*`.

## Spec 117: quick movement (needs API 6.1.0)

- **Row:** `StockQuickRow` (list, quick add, location route) = `ListItem` + `StockQuickStepper` (− quantity +, "Abri" chip when `StockItemUIModel.canOpen`, "pending" icon while queued, quantity only for archived families via `isReadOnly`); badges sit under the subtitle. Buttons are 44 px `IconButton`s with `onLongPress` (400 ms, `LONG_PRESS_MS`) and web `onContextMenu` for the exact quantity sheet.
- **Engine:** `useStockQuickMovement({ onSettled })` (one per screen): pure `domain/entities/stock/quickGesture` (`tap`, `toRequest`, `STOCK_GESTURE_IDLE_MS` 2000) merges taps per item and direction, optimistic quantity (`displayQuantity` = server + queued deltas + gesture in flight), notice (`stock.notice`, 6 s, Desfazer / Validade) built on `Toast` with a second action, expired-lot question (`ExpiredLotPrompt`, loads the lots through `getStockItemUseCase`), `ExactSheet`, `onOpen` ("Abri", OPEN 1), undo (`undoStockGestureUseCase`) and expiry change (`setStockGestureExpirationUseCase`). `StockQuickOverlays` renders notice + sheets, `OfflineBanner` the "Sem conexão · N movimentos" bar.
- **Offline:** `@infrastructure/offlineQueue` (persistent FIFO in MMKV through `asyncStorage`, `useOfflineQueue`), entries `{ clientId, kind MOVEMENT|UNDO|EXPIRATION, itemId, ownerId, payload with signed delta }`; `clientId` is the `Idempotency-Key`. Connectivity is detected from `ConnectivityError` (no NetInfo dependency); `classifyFailure` keeps the entry on connectivity/5xx and drops 404/409/422 with a notice ("N movimento não entrou: …"). Flush on mount, app foreground and every 15 s while something waits.
- **Quick add:** `QuickAdd` has a search (`SEARCH_MIN_CHARS` 2, 300 ms), the 5 most moved items of 30 days (`getFrequentStockItemsUseCase`, not owner-scoped so it loads in parallel with the owners) and the same rows; "Nada encontrado" opens `add_new_stock_item?description=`.
- **Location QR:** card in the catalog (`LocationQrSheet`: `@infrastructure/qrcode` matrix drawn by the `QrCode` component, `@infrastructure/share`, `@infrastructure/print` over `expo-print` / hidden iframe, A6 page from `domain/entities/stock/locationQrPrint`); link = `EXPO_PUBLIC_PROJECT_WEBSITE_URL` + `/stock/locations/<id>` (`locationLink`). Route `app/(app)/(tabs)/stock/locations/[id].tsx` renders `Stock` with the `id` param: `useStockViewModel` filters by it, loads `getStockLocationUseCase` for the title, 404 → `stock.location.not-found`, archived → `stock.location.archived-banner`.
- **Item form:** "Passo do − / +" (`quickStep`, `stock.item-form.step-input`) under "Mais opções".

## Spec 118: shopping lists (needs API 6.2.0)

- **Sections:** Stock is a section menu like Finances and Investments: `Stock/Layout` (`STOCK_SECTIONS` items `/stock`, lists `/stock/lists`, catalog `/stock/catalog`; `getStockSection` reads the path; `SectionHeader` = overline "Estoque" + section title, the title opens the shared `section_picker` below `expanded`). The tab route is now `stock` (a folder with `_layout.tsx` → `Stock/Layout`, a nested Stack: `index`, `lists/index`, `list/[id]`, `catalog`, `locations/[id]`); `NAVIGATION_ITEMS`, `VALID_BASES`, `useAppTabBarViewModel` (landing `/stock`) and `useSectionPickerViewModel` know it. "Categorias e locais" (`Stock/Catalog`) only opens the existing `stock_catalog` sheet.
- **Lists screen** (`Stock/Lists`): `useStockListsViewModel` reads every list (`getShoppingListsUseCase({ includeArchived: true })`, no owner = all readable owners), `ShoppingListsUIModel` gives the owner chips (Todas / Pessoal / each active family), the active cards (default badge, rows, automatic count, estimate and coverage, empty copy) and the archived block with "Reativar". testIds `stock.lists.*`.
- **List detail** (`Stock/ListDetail`): groups by top-level category ("Outros" last) with subtotals, rows with badge (Automático / Editado por você / Só texto), stock line, quantity, price + source, estimate and remove (×) with a 5 s undo (`POST rows` with `restore` and the previous `origin`); add field = `AutocompleteField` over `suggestStockItemsUseCase` of the list owner plus `+ Adicionar "<texto>" só como texto`; a row opens an edit sheet (`QuantityField`, `AmountInput`, description for text rows); archived family → read-only. testIds `stock.list-detail.*`. Swipe-to-remove is not built (the × button and the sheet's "Remover" cover it).
- **Modals:** `stock_shopping_list` (`ShoppingListModal`: new/edit, owner only at creation, default switch, archive, 409 → name taken) and `stock_add_to_list` (`AddToListModal`: item card, list picker of the item owner starting on `effectiveShoppingListId`, quantity = `restockQuantity` or 1, merge notice read from the chosen list). The item details sheet has "Adicionar à lista" (hidden for stock-only items) and the item form a "Lista de compras" picker (default list named, hidden for stock-only; `shoppingListId` in create/update, owner-change preview line).
- **Data:** `ShoppingListEntity.ts` (cards, detail, rows, summary), `ShoppingListModels` (`parse*`), `shoppingLists.ts` in the datasource api and the repository (no cache: React Query), use cases `get|create|update ShoppingList(s)`, `add|update|delete ShoppingListRow`, `getRestockSummary`. Items carry `shoppingListId`, `effectiveShoppingListId`, `estimatedUnitPriceCents`.
- **E2E:** `stock/shopping-list-smart-row` and `stock/shopping-list-empty` (tags `stock`, `spec-118`); `create-stock-item` takes `MIN_QUANTITY`/`IDEAL_QUANTITY`.

## Shopping mode and closing (spec 120)

- **Screens:** `Stock/Purchase` (route `stock/purchases/[id]`: totals, "A comprar" and "No carrinho", search/outside-the-list add, the "Marcar item" sheet inline, end/close/discard, offline banner), `Stock/PurchaseClose` (route `stock/purchase-close/[id]`: the 4-step wizard through `ClosingModel`: `breakdownOf`, `visibleSteps`), modal `stock_start_purchase` (`modals/StartPurchaseModal`: join an open purchase or start one with a market) and the strip + "Ir às compras" button on `ListDetail`; the Home banner is `Home/components/PendingPurchaseBanner`.
- **Data:** `PurchaseEntity.ts`, `PurchaseRepository` (merged into `StockRepository`/`StockDatasource`), `PurchaseModels.ts` parsers, `items/api/purchases.ts` (writes carry the `Idempotency-Key`), 16 use cases under `useCases/cases/stock/*Purchase*|*Market*|closing*`.
- **Offline:** `purchaseQueue` (`createOfflineQueue(StorageKeys.string.PURCHASE_OFFLINE_QUEUE)`, kinds `PURCHASE_ROW`, `PURCHASE_ROW_DELETE`, `PURCHASE_END`, `PURCHASE_DISCARD`; `ownerId` holds the purchase id, `itemId` the row id) with the overlay built by `buildPurchaseModel`; close and post-closing edits never queue. Events: `@infrastructure/sse` (`subscribeToEvents`, XHR stream with `Authorization` and `Last-Event-ID`, backoff reconnect, no polling).
- **Not built:** barcode scan ("Ler código") and item suggestions in the search, offline start of a purchase, the closed purchase screen (edit/delete UI; the use cases exist), merge UI, the per-market price chart in the sheet, the compact mobile variants of the artboards, the "Mercado padrão"/"Categoria no finance" pickers in the list form, new items with category/location choice in step 2 ("É este" or skip).

## Spec 121: barcode reader and AI suggestions (needs API 6.5.0)

- **Reader:** modal `stock_barcode` (`Stock/modals/StockBarcodeModal`, lazy: it is the only chunk that imports the camera): `useStockBarcodeViewModel` reads a code from the camera (`onScan`: UPC-E expanded by `expandUpcE`, a QR with the stock location link opens the location through `locationIdFromLink`, other QR content is "Código não reconhecido") or from the typed field (a USB reader types into it, Enter searches), cleans it (`cleanBarcode`), looks it up (`lookupStockBarcodeUseCase`, `GET /stock/barcodes/:code`) and: no match → `replaceModal("add_new_stock_item", { barcode })`, one match → the quick sheet, several → the owner picker (skipped when the `ownerId` param, the stock filter, is one of them). The sheet (`BarcodeResult`) moves the item through `useStockQuickMovement` (`onStep` + `commit`, `onOpen` for "Abri"), so the 117 notice with Desfazer, the expired-lot question and the offline queue all apply; archived families are read-only. Params: `ownerId`, `code` (look up on open). Wide = two columns (camera | field + result), Compact = full screen camera with a bottom panel (`views/Compact.tsx`).
- **Camera:** `@infrastructure/barcodeScanner` is the only importer of `expo-camera` (lint rule): `BarcodeScannerView` (native `CameraView` with the FR 5 symbologies; web: `getUserMedia` video decoded by `webScan.ts`, which polls one decode at a time; `webDetector.ts` uses the native `BarcodeDetector` or, on Safari/Firefox/iOS, the lazily imported `barcode-detector` ponyfill (`ponyfillDetector.ts`, ZXing WASM, spec 128); `isWebScanSupported` = `getUserMedia` + (`BarcodeDetector` or `WebAssembly`)). The `.wasm` is self-hosted at `/zxing/zxing_reader-<version>.wasm` (`scripts/web/zxing-wasm.mjs` copies it into `public/zxing/`, run by `yarn web` and `Dockerfile.web`; nginx serves it as `application/wasm`, immutable cache); Metro maps `barcode-detector/ponyfill` by hand in `metro.config.js`. A decoder load failure reports `unavailable` (Sentry) and never opens the camera; a refusal reaches `onError("denied")` in the reader modal and in `InlineScanner`, `useScannerPermission` (`granted|denied|loading|unavailable`) and `vibrateOnScan` (expo-haptics). Without camera support or permission the area explains it and the typed field keeps working. `app.config.ts` has the `expo-camera` plugin (permission text, no audio).
- **Entry points:** icon button in the Stock header (`stock.list.scan-button`, passes the filter owner), "Ler código" in the quick add (`quickAdd.scan`), the Home stock card (`home.stock-attention.scan`), and "Ler código com a câmera" under the barcode field of the item form (inline camera, then a duplicate lookup).
- **New item form:** `useItemSuggestions` (`POST /stock/item-suggestions` through `suggestStockItemUseCase`): with `barcode` it asks on open, with `ai=1` + `description` (quick add "Criar com IA") it asks for the name, "Preencher com IA" asks for the typed name (≥ 3 characters, disabled with "volta amanhã" when today's searches are over); only EMPTY fields are filled and each gets a badge ("Open Food Facts" / "IA", `SourceBadge`) that goes away when the user edits it; `SuggestionBanner` shows searching ("Preencher sozinho" ignores the answer), the suggestions notice, `AI_NOT_SURE`, `AI_UNAVAILABLE` or the limit; the package is a hint under the quantity (and fills the first lot of a kg/L item, a UNIT item from a code starts at 1); the usage line comes from the answer or from `getAiUsageUseCase` (read only once a name is typed). `useBarcodeField`: inline scan, duplicate lookup and the 409 `BARCODE_IN_USE` (`StockBarcodeInUse`) as "Este código já está em … / Abrir item" (opens the reader on that code). A name that matches an item without a code offers "Vincular código" (`updateStockItemUseCase`, then the reader opens that item).
- **Default owner:** the form remembers the owner of the last item created (`StorageKeys.string.LAST_STOCK_OWNER`, set on a successful create, read once on open); priority: `ownerId` param > remembered > personal; an id that is not in the user's owners is ignored.
- **Quick add:** empty search → "Criar com IA" / "Criar sem IA" and "Pesquisa completa · N de M restantes hoje" (`getAiUsageUseCase`, only while searching).
- **Data:** `StockBarcodeModels`, `StockBarcodeEntity`, datasource `stockBarcode.ts`, repository `stockBarcode.ts`, use cases `lookupStockBarcode`, `suggestStockItem`, `getAiUsage`; `stockApiError` maps 409 `BARCODE_IN_USE` and the invalid-code answers. `Stock` also reads the `item` param to open the details sheet ("Abrir detalhe").
- **Shopping mode:** the `Stock/Purchase` header has "Ler código" (`stock.purchase.scan`): the reader opens with `purchaseId` and a code calls `addPurchaseRowByCodeUseCase` (`POST /stock/purchases/:id/rows/by-code`: the item, a named row from Open Food Facts or a placeholder), then keeps scanning; online only (the row arrives through the SSE stream). `/stock/purchases/<id>` is a valid modal base (`modalPath`).
- **Scan opens "Marcar item" (spec 136, needs API 8.2.0):** in shopping mode a `by-code` answer no longer shows a notice: `useStockBarcodeViewModel` builds `shoppingSheet` with the pure `scanSheetFromResult` (`modals/StockBarcodeModal/models/ScanSheetUIModel.ts`: quantity, price = the one already typed on a re-scan else `lastPrice` per unit, expiration as `dd/mm/aaaa`, "Nome" for a row without item and list row with focus + selection when the code is unknown, `rescanCount` only when the API says `rescanned` and the quantity is known) and keeps the camera paused (`busy`) while it is open. "Salvar e ler o próximo" closes the sheet and writes in the background through `usePurchaseRowWriter` (`Stock/hooks`, the one write/queue path of a purchase row: `write`, `saveRow`, `removeRow`; the purchase screen uses the same hook), closing without saving keeps the row as the scan left it, "Remover" deletes the whole row. The fields are `Stock/components/PurchaseRowSheetForm` (shared with the purchase screen sheet; `models/purchaseSheet.ts` holds `SheetState`, `parseExpiration`, `sheetToRowParams`). Views: `components/ShoppingSheet.tsx` (`ShoppingSheetForm`, `ShoppingSheetActions`, `ShoppingSheetColumn`); Compact = `BottomSheet` over the paused camera, Wide = the right column becomes the form (two columns, camera and "Fechar o leitor e voltar à compra" on the left). `PurchaseRowByCodeEntity.rescanned` comes from the API. TextField gained `autoFocus`/`selectTextOnFocus`. Focus (spec 137 PR): the sheet opened by a scan puts the focus on the price (`PurchaseRowSheetForm` `focusPrice` → `AmountInput` `autoFocus`, text selected when already filled; the name field keeps it for an unknown code). Not built: the brand selector of spec 133 in the reader sheet. testIDs `stock.barcode.shopping-sheet`, `sheet-name|quantity|price-type|price|expiration|save|remove|rescan-notice`. E2E: `stock/shopping-scan-opens-sheet`, `stock/shopping-scan-rescan-adds-one` (`spec-136`).
- **Not built:** the closing suggestion of category/location from the light AI call, the duplicate check on blur of the typed code (the 409 on save covers it), per-field badges inside the label (they sit above the field).
- **E2E:** `stock/barcode-quick-sheet` and `stock/barcode-new-item` (tags `stock`, `spec-121`; `create-stock-item` takes `BARCODE`).

## Spec 123: forecast and waste (needs API 6.6.0)

- **Item detail** (`StockItemDetails`): "Previsão" block (`StockItemDetailsUIModel.forecast`: weekly use, days to the minimum and to zero with dates; "Ainda sem dados para prever" / "Sem consumo nos últimos 90 dias"), the 12-week chart (`getConsumptionWeeksUseCase`, `WeekBars` kit component, grey weeks are `excluded`), "Entrou na lista X como previsto · N" (`forecastRow`, link to Listas), the "Vai vencer antes de acabar" alert (`Callout` `role="alert"`, "Ver lote" highlights the lot, "Dispensar aviso" calls `dismissLeftoverUseCase`; the lot row is tinted and says "sobra ~N"), the lot price per unit and the "Desperdício" block (`waste90d`, link to `/stock/waste`). No UI undo of the dismissal yet (the use case takes `dismissed: false`).
- **Stock list:** `StockItemUIModel.badges` adds "Acaba em ~N dias" only for an item with a FORECAST row (`hasForecastRow`) and "Sobra ~N un dia DD" for a leftover; both count as `isAttention` ("Pedem atenção"). Badges carry `params`.
- **Lists:** `ShoppingListRowOrigins.FORECAST` (unknown origins parse as AUTO), badge "Previsto", the projection line (`ShoppingRowView.forecast`: has / on the next trip will have / minimum / ideal), the waste hint from 30% (`wastePercent`, the quantity never changes) and "Compro a cada N dias · próxima ida DD/MM" in the header. `ShoppingListModal` (Editar lista) has "Compro a cada N dias" (1-90, `purchaseIntervalDays`), the suggestion card ("Usar N dias") and the next trip.
- **Descartar** (`StockMovementModal`, DISCARD): lot select with the price per unit, quantity defaults to 1 (the whole lot when it expired), `discardValue` box (lot price x quantity; a lot without a price says the item's last price is used by the server).
- **Desperdício** (`Stock/Waste`, route `stock/waste`, section `waste` of `STOCK_SECTIONS` between Listas and Categorias e locais): month arrows (next disabled on the current month, previous stops at `firstMonth`), owner chips (Todos / Pessoal / families), three tiles, "Por motivo" and "Por categoria" (`BarList`), top items with "Ver mais N itens" (`getWasteUseCase({ all: true })`), tabs Motivo / Categoria / Itens on the compact width, empty and error states. Values per currency, never summed.
- **Data:** entities `StockForecast`, `StockLeftover`, `StockForecastRow`, `StockWaste90d`, `StockWasteEntity`; models `StockWasteModels` (`parseConsumptionWeeks`, `parseWaste`), datasource `items/api/stockForecast.ts`, repository `stockForecast.ts`, use cases `getConsumptionWeeks`, `dismissLeftover`, `getWaste`; `updateShoppingListUseCase` takes `purchaseIntervalDays`.
- **Kit:** `Callout` (tinted box, `tone expense|warning`, `role="alert"`) and `WeekBars` (the weekly bars with an `accessibilityLabel` summary).
- **Not built:** the entry price field on "Dar entrada" (the API accepts `unitPriceCents`), the item name link from Desperdício to the detail, the undo notice of "Dispensar aviso".
- **E2E:** `stock/forecast-and-waste` (tags `stock`, `spec-123`).
- **Categorias e locais (spec 125):** `Stock/Catalog` is the screen of section `catalog` (`/stock/catalog`; `StockCatalogModal` and the modal `stock_catalog` were removed). Tabs Categorias | Locais (`SegmentedControl`), owner chips (Todos / Pessoal / families, remembered per session), rows with `IconTile` (color + icon), "N subcategorias / sub-locais", the finance caption only for an own mapping, the item count of the subtree and the owner badge in Todos; archived rows in a collapsed group. One call per resource reads every owner (`fetchCatalog`, `getStock*UseCase({ includeArchived: true })` without owner); models `catalogEntries` (`buildCatalogEntries`, `nodesInScope`), `catalogParents` (depth, parent options, move targets, root color), `catalogTone` (`siblingTone`/`newChildTone`/`cascadeColors`, the 054 tone steps by sibling position) and `Stock/models/catalogTree` (`flattenActive`, shared with the stock filters and the item form). Components: `CatalogForm` (category and location edit, two columns on web/tablet, "+ Nova subcategoria" inside the sheet, appearance with `StockIconPicker` over the 058 catalog and the finance `CustomColorSheet`, the QR column through `LocationQrPanel`), `CatalogDelete` + `CatalogDeleteSheet` (move to / leave without, `moveTo`), `LocationQrPrintSheet` (`locationQrGridPrintHtml`) and `CatalogEmptyOwner` (suggestions from `constants/stockCatalogAppearance`, sent as `keys`). Errors `StockCatalogNameTaken` (409) and `StockCatalogRule` (422). The list filter by location expands sub-locations; `/stock?categoryId=` opens the list filtered by a category. testIds `stock.catalog.*`. Not built: the hover "+" on web rows (the action lives in the edit sheet), the icon in the printed QR labels.
- **E2E (spec 125):** `stock/catalog-suggestions`, `stock/catalog-create-category-and-child`, `stock/catalog-sub-location`, `stock/catalog-delete-with-move` (tags `stock`, `spec-125`).

Spec 126: stock item category and location, the catalog form "Inside" and "Lança em Finanças como", the purchase closing default category and the list filters Categoria/Local use the shared `CategoryTreeField`/`CategoryTreePicker` (`flattenCatalogNodes`/`mostUsedCatalogIds` in `@presentation/utils/categoryTreeNodes`; the list filters pick in multiple mode and show the owner name as a badge when several owners are listed; the item form chips are the owner's top nodes by item count). testIDs: `<select id>-field`, `<select id>-picker-*`, list filter picker `stock.list.filter-sheet-*`.

## Spec 133: brands under the item (needs API 8.0.0, breaking)

- Domain: `StockEntity.brands` (`StockBrandEntity`: `id`, `name`, `description`, `isDefault`, `archived`, `barcodes`, `estimatedUnitPriceCents`, `notes`, `quantity`; the list carries only the first five) and `nextLot`; lots and movements carry `brandId`; `brand`, `barcode`, `estimatedUnitPriceCents` left the item. Pure helpers in `domain/entities/stock/stockBrand.ts` (`brandLabel`, `hideBrands`, `activeBrands`, `preselectBrand`, `brandChipIndex`). New entities in `StockBrandEntity.ts` (`StockBrandPrices`, `StockGroupSuggestion`, `StockSimilarItem`, `StockBrandPriceHint`) and the error `StockBrandRule` (`reason` = the API code, `rowIds`).
- Data: `StockBrandModels.ts` (`parseBrandPrices`, `parseGroupSuggestions`), `StockModel` parses `brands`/`nextLot`, `api/stockBrands.ts` (create/update/delete brand, prices, group suggestions + dismiss, merge, split), `repos/stock/stockBrands.ts` (cache invalidation per owner). `stockApiError` maps the brand codes to `StockBrandRule`.
- Use cases: `createStockBrandUseCase`, `updateStockBrandUseCase`, `deleteStockBrandUseCase`, `getStockBrandPricesUseCase`, `getStockGroupSuggestionsUseCase`, `dismissStockGroupUseCase`, `mergeStockItemsUseCase`, `splitStockBrandUseCase`; `createStockItemUseCase` takes `brand?: { name, description?, barcode?, estimatedUnitPriceCents? }`, `createStockMovementUseCase` takes `brandId` | `newBrand` and `unitPriceCents`.
- Item detail (`containers/StockItemDetails`): `showsBrands` (hidden for the default brand without a code), brand chip on lots and history rows, "use primeiro" line (`nextLotText`), "Marcas" cards (`brandCards`, price per market, "Mais barata", chart with a text alternative), edit / archive / split / merge actions; the "+ Nova marca" button replaces the section while it is hidden.
- Modals: `BrandFormModal` (`stock_brand`: create or edit a brand, two columns on wide screens) and `GroupItemsModal` (`stock_group`: the assistant without `itemId`, "Juntar com outro item" with it). The entry (`StockMovementModal`) shows the brand picker (preselected from the lot bought last), "Nova marca" inline, "Ler código" and the price. The new item form keeps brand and code as the FIRST brand, hides them in edit, and offers "É uma nova marca de …?" from the suggestion's `similarItems`.
- Shopping: list rows show `brandPrices`; the cart sheet asks the brand (`RadioGroup`, preselected, price hints per brand); the closing shows a picker for the rows the API refused with `ROW_BRAND_REQUIRED`.
- testIDs: `stock.itemDetail.brands.*`, `stock.entry.brand.*`, `stock.group.*`, `stock.purchase.brandSheet.*`, `stock.barcode.newBrand.*`. Not built: the one-time "Agrupar itens" banner after the migration (the assistant is on the stock list header), `similarItems` for a barcode read inside shopping mode, a per-brand price chart window selector.
- Cart order (spec 135): `compareCartRows` (`PurchaseUIModel`) sorts cart rows by `checkedAt` desc then `id` desc; `buildPurchaseModel` keeps the server `checkedAt` of a queued edit of a row already in the cart, and the closing view model sorts `cartRows`, `newItems` and `expirations` the same way. Caption `stock.purchase.cartNewestFirst` on the purchase screen only (an extra line in wizard step 1 pushed its continue button below the fold of the E2E viewport, so the wizard just follows the order).
- **Cart unit (spec 137, needs API 8.3.0):** `SheetState` gains `itemUnit`, `itemStock`, `unitLocked` and the pure `sheetQuantityError` (`unit` takes whole numbers, "Salvar" disabled) / `unitHelperOf` (`locked` | `willChange`) in `models/purchaseSheet.ts`; `PurchaseRowSheetForm` shows the `SegmentedControl` Unidade · Kg · Litro next to the quantity (one row ~40/60 on compact, two columns on wide), the quantity label and price toggle/label follow the unit (`stock.purchase.pricePer.*`, `perKilogram`, `perLiter`, `unitSuffix.*`), disabled with the helper when `unitLocked`. `PurchaseRowEntity` gains `itemUnit`/`unitLocked`, `ClosePreviewEntity.unitConflicts`; `ToBuyRow.itemStock` comes from the list row `stock.quantity`, a cart row gets its stock from the item read for the brands (`usePurchaseViewModel` `sheetWithStock`). `usePurchaseRowWriter.saveRow` always sends `unit`. Closing step 1 (`PurchaseClose`) lists each `unitConflicts` entry as a `StatusBanner` with "Usar {unit}" (`onUseUnit` re-upserts the row with the item unit) and disables "Continuar" while any exists; a `409 UNIT_CONFLICT` on finish goes back to step 1. The spec's i18n names `stock.purchase.close.*` live under `stock.close.unitConflict|useUnit` (`stock.purchase.close` is already a string). testIDs `stock.purchase.sheet-unit|sheet-unit-helper`, `stock.barcode.sheet-unit|sheet-unit-helper`, `stock.purchase-close.unit-conflict[-rowId]`. Not built: the "asks for a quantity" rule when switching kg/L to unit with an empty quantity (the closing's own checks still apply), the lock for list rows read before the item stock arrives. E2E: `stock/shopping-mode-unit` (`spec-137`).
- **Resume the closing (spec 138, needs API 9.0.0, breaking):** `PurchaseEntity.closing` is `{ at, by: { id, name }, expiresAt }` (only while the 3-minute lock is valid) and `closingDraft` the `{ step, stepIndex, stepCount, updatedAt }` summary (also on `PendingPurchaseEntity`); `ClosePreviewEntity` adds `draft` (`ClosingDraftEntity`, version 1, reconciled with the cart by the API), `draftChanges`, `draftUpdatedAt|By`. Data: `closingLock({ id, release?, takeOver? })` sends `X-Device-Id` (`@infrastructure/deviceId`: one UUID per install in `asyncStorage`, never in payloads), `saveClosingDraft` (`PUT .../closing/draft`), `clearClosingDraft` (`DELETE`), use cases `saveClosingDraftUseCase`/`clearClosingDraftUseCase`. Wizard (`PurchaseClose`): `useClosingLock` (takes the lock, 60 s heartbeat `CLOSING_HEARTBEAT_MS`, releases on leave and on `AppState` background, takes it again on return, listens to `purchase.closing` events of the list through `lostLockFromEvent`; a 409 `PURCHASE_CLOSING` or an event of another user / another device of the same user turns it read-only: `lost` = `OTHER_USER { name }` | `SAME_USER_OTHER_DEVICE`, banner with "Assumir de volta" (confirm) / "Continuar aqui", inputs under `pointerEvents="none"`), `useClosingDraftSave` (1 s debounce, at once on a step change, flushed before the release on leave, `draftStatus` SAVED/ERROR with retry) and the pure `ClosingModel.toDraft`/`applyDraft` (state ↔ draft; a step that is no longer visible opens at the next one); the preview query has `staleTime: 0` and the state is restored once, after the lock is taken and the preview is fresh; "Recomeçar fechamento" (step 1, confirm) clears the draft; the `draftChanges` notice shows "N itens mudaram…". Where it shows: `Stock/components/ClosingNotice` (props `closing`, `closingDraft`, `purchaseId`, `rowCount`; pure `models/closingNotice.closingNoticeOf` → `DRAFT` | `MINE` | `OTHER`; "Continuar fechamento" or "Assumir" with the inline `BottomSheet` confirmation, two columns on wide with the draft summary, `useClosingNotice`) on the purchase screen (the "Fechar compra" button becomes "Continuar fechamento", disabled only offline or for another member's lock), the `ListDetail` purchase card and the Home `PendingPurchaseBanner` (replaces "Fechar"); `useCurrentUserId` = the id of the USER owner. Deviations: the REST payload carries no device id, so "(em outro aparelho)" shows whenever the lock is the user's own; `keepalive` is not used for the release on web (the 3-minute expiry covers it). Not built: unsaved typing of a read-only device is not shown separately (the screen keeps its last state). testIDs `stock.purchase-close.draft-status|draft-notice|restart|restart-confirm|retake|retry-save|take-back-confirm|to-purchase`, `stock.closing-notice.banner|sheet|sheet-confirm`, `stock.list-detail.purchase-closing-<id>`, `home.stock.pendingPurchaseClosing-<id>`. E2E: `stock/shopping-mode-resume-closing` (`spec-138`).
- **Compact list header (fix-9):** `Stock/components/StockListToolbar` (props `wide`, `hasContent`, `title`, `subtitle`, `vm`) renders the header, search and filters. Below 768 px (`useBreakpoint() === "compact"`): header = scan, `stock.list.more-actions` (⋮, opens the "Mais ações" `BottomSheet` with "Agrupar itens" `stock.group.open` and "Categorias e locais" `stock.list.catalog-button`; `isMoreOpen`/`onOpenMore`/`onCloseMore` in `useStockViewModel`, closed by `onGroupPress`/`onCatalogPress`) and add; sort sits beside the search; chips bleed to the screen edge; Categoria/Local share a row with `numberOfLines={1}`. Wide keeps today's five actions. `ScreenHeader` now wraps its actions under the title when they do not fit. E2E: `stock/stock-list-header` (`fix-9`, wide regression guard). Not built: the compact layout has no E2E (the suite runs at 1024x625), covered by unit tests.
- **Routines on the item (spec 186, front slice FS3):** the item sheet (`containers/StockItemDetails`) shows "Used in routines" (`components/RoutineTasksCard`: a `StockRoutineRow` per task of `routineTasks` with the routine dot, "<task> · <routine>" and "200 g · every day", pressable: closes the sheet then pushes the routine in a `setTimeout`; the amber `WarnPanel note` "By the routines it runs out in ~N days (date)" only for a `SCHEDULED` forecast; the frequency text is left out for `ONCE`, month and year tasks because the read carries no start date) above the history, only when `routineTaskCount > 0`; the forecast card of a `SCHEDULED` forecast says "Based on your routines" (`stock.forecast.scheduled`) and the list badge "Runs out in ~N days" also reads `SCHEDULED`; a `ROUTINE` movement is a `StockHistoryRow` (sign tile on the routine tint, "Routine: <task>, done by <name>" or "Routine (deleted)", "Open task" through `routineTaskLink` with the sheet closed first, quantity "−200 g"); the delete dialog gets the amber `WarnPanel confirm` box "N routine tasks use this item" through the new `extra` slot of `ConfirmDialog`, and the owner-change preview of `NewStockItemModal` adds the line "N routine tasks stop using this item" with their names (`routineLinksRemoved`). Ids: `stock.itemDetail.routineTasks`, `routineTask.<taskId>`, `routineForecast`, `history.routine.<movementId>`, `routineOpen.<movementId>`, `deleteRoutines`, `ownerChangeRoutines`.
- **E2E (spec 186, front slice FS4):** `stock/stock-routine-history` (tags `stock`, `routines`, `spec-186`) seeds an AUTO task through the API, marks it through the API and checks the "Used in routines" card, the history row `Routine: <task>`, "Open task" (Today on that task) and the delete box ("1 routine task uses this item"); the stock quantity is asserted through `assert-stock-item`. No item-sheet request was added on the front (the data rides `GET /stock/items/:id`, whose back budget went 9 -> 10 queries for the owner's review).
