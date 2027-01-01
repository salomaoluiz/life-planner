# Financial Module Context

> Screens and modals render through `AdaptiveLayout` (spec 100): each folder has an `index.tsx` entry (calls the ViewModel once) and `views/Wide.tsx` (the View). View paths below point to `views/Wide.tsx`.

## Domain

```yaml
entities:
  AccountEntity:
    path: src/domain/entities/financial/AccountEntity.ts
    properties:
      - id
      - balance
      - icon
      - name
      - owner
      - ownerId
      - projectedBalance # balance at the end of the current month (defaults to balance)
      - status
      - currency # spec 103: BRL | USD | EUR, chosen on create and read-only afterwards (the API refuses it on PATCH)
      - type # spec 101: AccountType CHECKING | SAVINGS | BROKERAGE | CASH | OTHER (defaults to CHECKING; `toAccountType` falls back for an old API)
  CategoryEntity:
    path: src/domain/entities/financial/CategoryEntity.ts
    properties:
      - depthLevel
      - icon
      - iconColor
      - id
      - name
      - owner
      - ownerId
      - parentId
      - status # ACTIVE | ARCHIVED (spec 041)
  CreditCardEntity:
    path: src/domain/entities/financial/CreditCardEntity.ts
    properties:
      - brand
      - closingDay
      - color
      - dueDay
      - id
      - lastDigits
      - limit # cents
      - owner
      - ownerId
      - paymentDay
      - status
      - title
  InvoiceEntity / CreditCardOverviewEntity:
    path: src/domain/entities/financial/{InvoiceEntity,CreditCardOverviewEntity}.ts
    notes: invoices are computed by the API (open + up to 3 closed per card), dates are YYYY-MM-DD strings, amounts in cents
  TransactionEntity:
    path: src/domain/entities/financial/TransactionEntity.ts
    properties:
      - accountId
      - category
      - categoryId
      - date
      - description
      - excludeFromTotals
      - id
      - owner
      - ownerId
      - systemKey # system category key; BALANCE_ADJUSTMENT = balance adjustment
      - type
      - value

interfaces:
  CreditCardRepository:
    path: src/domain/repositories/financial/financialCreditCardRepository.ts
    methods:
      - createCreditCard
      - deleteCreditCard
      - getCreditCards
      - getCreditCardsOverview
      - updateCreditCard
  AccountRepository:
    path: src/domain/repositories/financial/financialAccountRepository.ts
    methods:
      - createAccount
      - deleteAccount
      - getAccounts
      - updateAccount
  CategoryRepository:
    path: src/domain/repositories/financial/financialCategoryRepository.ts
    methods:
      - createCategory
      - deleteCategory
      - getCategories
      - updateCategory
      - updateCategoryAppearance # spec 058: category + descendants' icon/color in one request
      - getCategoryIcons # spec 058: icon catalog (GET /finance/category-icons)
  TransactionRepository:
    path: src/domain/repositories/financial/financialTransactionRepository.ts
    methods:
      - createTransaction
      - deleteTransaction
      - getTransactions
      - updateTransaction
```

## Application

```yaml
use_cases:
  adjustFinancialAccountBalanceUseCase:
    path: src/application/useCases/cases/financial/accounts/adjustAccountBalanceUseCase.ts
    behavior: Makes the CURRENT balance equal to a desired value; the API records the difference as a transaction.

  createAccountUseCase:
    path: src/application/useCases/cases/financial/accounts/createAccountUseCase.ts
    behavior: Creates a new financial account.

  deleteAccountUseCase:
    path: src/application/useCases/cases/financial/accounts/deleteAccountUseCase.ts
    behavior: Deletes a financial account by ID.

  getAccountsUseCase:
    path: src/application/useCases/cases/financial/accounts/getAccountsUseCase.ts
    behavior: Retrieves list of financial accounts.

  refreshAccountsUseCase:
    path: src/application/useCases/cases/financial/accounts/refreshAccountsUseCase.ts
    behavior: Invalidates the cache of financial accounts.

  updateAccountUseCase:
    path: src/application/useCases/cases/financial/accounts/updateAccountUseCase.ts
    behavior: Updates an existing financial account (name, icon, status; no balance, spec 028).

  createCategoryUseCase:
    path: src/application/useCases/cases/financial/categories/createCategoryUseCase.ts
    behavior: Creates a new financial category; owner "ALL" (no ownerId) creates one All category for Personal and every family (spec 038).

  deleteCategoryUseCase:
    path: src/application/useCases/cases/financial/categories/deleteCategoryUseCase.ts
    behavior: Deletes a category by ID.

  getCategoriesUseCase:
    path: src/application/useCases/cases/financial/categories/getCategoriesUseCase.ts
    behavior: Retrieves the financial categories.

  refreshCategoriesUseCase:
    path: src/application/useCases/cases/financial/categories/refreshCategoriesUseCase.ts
    behavior: Refreshes/invalidates category cache.

  updateCategoryUseCase:
    path: src/application/useCases/cases/financial/categories/updateCategoryUseCase.ts
    behavior: Updates an existing category; forwards name, icon, iconColor, type and parentId (null removes the parent); scope "ALL" turns a single-scope main category into an All one (no way back); status "ARCHIVED" / "ACTIVE" archives or reactivates it with its subtree (spec 041; 409 -> CategoryHasPendingItems, 422 -> CategoryArchived / CategoryParentArchived); never owner/ownerId/depthLevel.

  getMostUsedFinancialCategoriesUseCase:
    path: src/application/useCases/cases/financial/categories/getMostUsedCategoriesUseCase.ts
    behavior: 5 most used categories of a type and owner in the last 90 days, fallback by name.

  creditCards (spec 026):
    path: src/application/useCases/cases/financial/creditCards/
    useCases: createFinancialCreditCardUseCase, updateFinancialCreditCardUseCase (null clears paymentDay/lastDigits), deleteFinancialCreditCardUseCase, getFinancialCreditCardsUseCase, getFinancialCreditCardsOverviewUseCase
    dtos: src/application/dto/financial/{CreditCardDTO,CreditCardOverviewDTO}.ts

  createTransactionUseCase:
    path: src/application/useCases/cases/financial/transactions/createTransactionUseCase.ts
    behavior: Creates a new financial transaction.

  deleteTransactionUseCase:
    path: src/application/useCases/cases/financial/transactions/deleteTransactionUseCase.ts
    behavior: Deletes a transaction by ID.

  getTransactionByIdUseCase:
    path: src/application/useCases/cases/financial/transactions/getTransactionByIdUseCase.ts
    behavior: Reads one transaction by id (`GET /finance/transactions/:id`, spec 077) for the edit forms opened from outside a loaded month (Home upcoming, invoice, installment edit); `null` when the API answers 404.
  hasCategoryTransactionsUseCase:
    path: src/application/useCases/cases/financial/categories/hasCategoryTransactionsUseCase.ts
    behavior: Whether a category has any transaction in the last two years, with two single-row reads (account rows and card purchases); drives the type lock of the category form (spec 077).
  getTransactionsUseCase:
    path: src/application/useCases/cases/financial/transactions/getTransactionsUseCase.ts
    behavior: Retrieves the user's financial transactions of a period (`range` is required, spec 078/077; `creditCardId` narrows it to one card's purchases); the datasource loads every API page of the period (spec 079: lean items joined with each page's `lookups` by `TransactionModel.fromLeanJSON`; by id, create and update read `{ item, lookups }`).

  refreshTransactionsUseCase:
    path: src/application/useCases/cases/financial/transactions/refreshTransactionsUseCase.ts
    behavior: Refreshes/invalidates transaction cache or fetches latest.

  updateTransactionUseCase:
    path: src/application/useCases/cases/financial/transactions/updateTransactionUseCase.ts
    behavior: Updates an existing transaction.

dtos:
  - name: AccountDTO
    path: src/application/dto/financial/AccountDTO.ts
  - name: CategoryDTO
    path: src/application/dto/financial/CategoryDTO.ts
  - name: TransactionDTO
    path: src/application/dto/financial/TransactionDTO.ts
```

## Infrastructure

```yaml
repositories:
  accountRepositoryImpl:
    path: src/data/repositories/repos/financial/accounts/accountRepositoryImpl.ts
    implements: AccountRepository
  categoryRepositoryImpl:
    path: src/data/repositories/repos/financial/categories/categoryRepositoryImpl.ts
    implements: CategoryRepository
  transactionRepositoryImpl:
    path: src/data/repositories/repos/financial/transactions/transactionRepositoryImpl.ts
    implements: TransactionRepository

datasources:
  accountsDatasource (API):
    path: src/data/datasource/data/financial/accounts/api/
    uses: "@infrastructure/api (/v1/finance/accounts); AccountModel JSON = API shape (balance and projectedBalance in cents <-> decimal number), also the repository cache shape; create sends initialBalance; getAccounts sends ?today= (device local date via todayCalendarDate); 422 -> AccountArchived (adjust, and transaction create/update); transaction repositories also invalidate the accounts cache; TransactionModel JSON category = { excludeFromTotals, name, systemKey }"
    methods:
      - adjustAccountBalance: src/data/datasource/data/financial/accounts/api/adjustAccountBalance.ts # POST /v1/finance/accounts/:id/balance-adjustment?today=
      - createAccount: src/data/datasource/data/financial/accounts/api/createAccount.ts
      - deleteAccount: src/data/datasource/data/financial/accounts/api/deleteAccount.ts
      - getAccounts: src/data/datasource/data/financial/accounts/api/getAccounts.ts
      - updateAccount: src/data/datasource/data/financial/accounts/api/updateAccount.ts
    helpers:
      - financialApiError: src/data/datasource/data/financial/financialApiError.ts # 400 -> FieldInvalid, 403 -> FinancialOwnerNotAllowed, 404 -> FinancialNotFound, 409 on delete -> AccountHasTransactions, other -> GenericError
      - ownerQuery: src/data/datasource/data/financial/ownerQuery.ts # ?ownerId=a&ownerId=b (empty ownerIds -> no request)
      - money: src/data/models/financial/money.ts # cents <-> decimal number / decimal string
  categoriesDatasource (API):
    path: src/data/datasource/data/financial/categories/api/
    uses: "@infrastructure/api (/v1/finance/categories); never sends depthLevel, owner or ownerId on update, drops depthLevel on create; CategoryModel JSON = API shape ('black' <-> #000000 via models/financial/iconColor.ts, parentId null <-> undefined)"
    methods:
      - createCategory: src/data/datasource/data/financial/categories/api/createCategory.ts
      - deleteCategory: src/data/datasource/data/financial/categories/api/deleteCategory.ts # 409 -> CategoryHasTransactions
      - getCategories: src/data/datasource/data/financial/categories/api/getCategories.ts
      - updateCategory: src/data/datasource/data/financial/categories/api/updateCategory.ts
  creditCardsDatasource (API):
    path: src/data/datasource/data/financial/creditCards/api/
    uses: "@infrastructure/api (/v1/finance/credit-cards, /overview); CreditCardModel/CreditCardOverviewModel keep money in cents (no cache layer: invoices are server-computed); delete 409 -> CreditCardHasTransactions; error context never holds the title or last digits"
    repository: src/data/repositories/repos/financial/creditCards/{creditCardRepositoryImpl,creditCardMapper}.ts
  transactionsDatasource (API):
    path: src/data/datasource/data/financial/transactions/api/
    uses: "@infrastructure/api (/v1/finance/transactions); TransactionModel JSON = API shape (value cents <-> '234.90', date YYYY-MM-DD <-> local-midnight ISO via models/financial/calendarDate.ts, category name from the embedded category.name — the name is no longer stored or sent)"
    methods:
      - createTransaction: src/data/datasource/data/financial/transactions/api/createTransaction.ts
      - deleteTransaction: src/data/datasource/data/financial/transactions/api/deleteTransaction.ts
      - getTransactions: src/data/datasource/data/financial/transactions/api/getTransactions.ts
      - updateTransaction: src/data/datasource/data/financial/transactions/api/updateTransaction.ts
```

## Presentation

All paths below are under `src/presentation/screens/Financial/` unless noted. Financial passes the presentation lint guardrails (the `migrationAllowList` has no Financial entry).

```yaml
layout:
  SectionPicker: SectionPicker/views/Wide.tsx (+ hooks/useSectionPickerViewModel.ts, testIds.ts) # BottomSheet (modal route financial/section_picker) with one ListItem per FINANCIAL_SECTIONS entry (spec 044)
  Layout: Layout/index.tsx # FinancialLayout: Screen, header (overline + section title, pressable below `expanded`), 720 column; sections render plain Views
  files: [Layout/headerActions.tsx, Layout/hooks/useFinancialLayoutViewModel.ts, Layout/models/financialSections.ts, Layout/styles.ts]

Transactions:
  view: Transactions/views/Wide.tsx (+ styles.ts) # header: month switcher, scope chips (owner), summary card, type SegmentedControl; then FlashList of day groups (spec 025)
  hooks: Transactions/hooks/useTransactionsViewModel.ts (+ index.ts, fetchTransactions, fetchSummary)
  cacheKeys: `financeKeys` in `src/application/queryKeys/financeKeys.ts` (spec 076: every finance query key under `["finance", resource, ...]`; `list` is the composed shape a list screen caches, `raw` the use-case output the forms cache; `invalidationRoots()` is the prefix set of `invalidateFinanceData`)
  models: [Transactions/models/TransactionUIModel.ts, Transactions/models/transactionList.ts]
  components: Transactions/components/{MonthSwitcher,MonthSummary,MonthPickerSheet,TransactionRow}/index.tsx
  form: Transactions/modals/NewTransactionModal/
    - index.tsx, styles.ts
    - hooks/useNewTransactionViewModel.ts
    - models/{transactionFormState.ts,NewTransactionUIModel.ts}
    - components/MissingRecordHint/index.tsx # the category is the shared `CategoryTreeField` (spec 126; chips `financial.transaction-form.category-<id>`, picker `…category-picker-*`)

Categories:
  view: Categories/views/Wide.tsx (+ styles.ts) # type SegmentedControl, owner ChipGroup, FlashList of TreeItem rows
  hooks: Categories/hooks/useCategoriesViewModel.ts (+ index.ts, fetchCategories)
  models: [Categories/models/CategoryRowUIModel.ts, Categories/models/categoryEntries.ts] # entries = active tree, then the collapsed "Archived (N)" group (spec 041)
  form: Categories/modals/NewCategoryModal/
    - index.tsx, styles.ts
    - hooks/useNewCategoryViewModel.ts
    - models/{categoryFormState.ts,NewCategoryUIModel.ts}
    - components/{CustomColorSheet,IconPickerSheet}/index.tsx # the archive / reactivate action sits at the end of the form body; the blockers use the shared `@components` PendingItemsDialog (spec 041, reused by families in spec 042)

Accounts:
  view: Accounts/views/Wide.tsx (+ styles.ts) # total, owner chips, active accounts in one section per type with count and subtotal (spec 101), collapsible archived section
  hooks: Accounts/hooks/useAccountsViewModel.ts (+ index.ts, fetchAccounts)
  models: [Accounts/models/AccountUIModel.ts, Accounts/models/accountList.ts]
  form: Accounts/modals/NewAccountModal/
    - index.tsx, styles.ts
    - hooks/useNewAccountViewModel.ts
    - models/{accountFormState.ts,NewAccountUIModel.ts}

Account types (spec 101): `buildAccountEntries` emits one `typeSection` entry (`ACCOUNT_TYPE_ORDER`: Checking, Savings, Brokerage, Cash, Other; hidden when empty; `count`, `subtotalCents` via `totalActiveCents`) before the rows of that type; archived accounts stay in the single toggle group, ungrouped; the favorite leads its own section. The modal has a "Type" field at the top of the first column: `ChoiceTileGroup` (2-column tiles) on regular density, `ChipGroup layout="scroll"` on compact (`useDensity`), hint under it (`financial.accounts.form.typeHints.<TYPE>`). `AccountFormState.type` + `iconTouched`: `withType` suggests `DEFAULT_ICON_BY_TYPE` (`constants/accountIcons`) until `withIcon` (a manual pick) sets `iconTouched`; `stateFromDto` starts touched, so editing never moves the icon. `toUpdateParams` sends `type` when changed (a type-only edit is a real PATCH). testIDs: `financial.accounts.typeSection.<TYPE>[.subtotal]`, `financial.accounts.modal.type.<TYPE>`. The canvas' Currency select arrived with spec 103 (below).

Account currency (spec 103): `AccountFormState.currency` (default BRL; `stateFromDto` reads it; `toCreateParams` sends it, `toUpdateParams` never does); the modal has a `SelectField` (`financial.accounts.modal.currency`) at the top of the second column, disabled on edit with `currencyHintEdit`, and the initial balance `AmountInput` formats with it. `buildAccountEntries` keeps the type sections, `totalActiveCents` and `totalProjectedCents` BRL-only and adds an `otherCurrencies` entry (count, `subtotalsByCurrency` per currency, USD then EUR) plus the rows of those accounts after the type sections and before the archived toggle; the total card says `financial.accounts.totalInBrl`; rows in another currency carry a `Badge` with the code. Transactions: `useScreenCurrency` (`Financial/hooks`) returns `{ currency, options, visible, setCurrency }` from the ACTIVE accounts of the scope (dropdown only with more than one currency, in-memory choice, falls back to BRL; on Transactions it lives in the Filters modal (`FiltersModalParams.currency`, a `SelectField` at the top, applied with the filters, never a chip and not cleared by "Clear all"), on the Overview it is the inline `hideLabel` select of the toolbar); the month query key is `[...transactions.list(), month, scope, currency, ...owners]` (`monthCacheKey`, and `patchMonthLists` only adds a row to the month of its own currency), `fetchMonth` sends `currency`, the filtered list sends it too, filtered invoices are off outside BRL and filtered projections are cut by `currency`; the summary, day balances, filtered summary and favorite use the screen currency (`resolveFavoriteAccount(..., { currency })`). `hasCategoryTransactions` asks each currency (the API lists one at a time, BRL by default). The new-transaction account picker labels non-BRL accounts `Name · USD`. testIDs: `financial.accounts.otherCurrencies[.subtotal.<CODE>]`, `financial.accounts.currency-chip`, `financial.transactions.currency` (inside the Filters modal).

Cards (spec 026):
  view: Cards/views/Wide.tsx (+ styles.ts, testIds.ts) # aggregate Card (total limit, ProgressBar, used/available MetricBlocks), owner chips, CreditCardTile carousel, selected-card header with Edit, Open|Closed SegmentedControl, invoice rows, collapsible Archived list
  hooks: Cards/hooks/useCardsViewModel.ts (fetchCards: owners + overview + list)
  models: Cards/models/cardList.ts (aggregateOf follows the owner filter, buildCardEntries, formatDayMonth, formatReferenceMonth)
  components: Cards/components/InvoiceRow/
  form: Cards/modals/NewCreditCardModal/
    - index.tsx, styles.ts, testIds.ts
    - hooks/useNewCreditCardViewModel.ts
    - models/{cardFormState.ts,NewCreditCardUIModel.ts}
  constants: src/presentation/constants/cardColors.ts # 8 swatches, stored data (excluded from the color lint rule)
  kit: ProgressBar, CreditCardTile, ColorSwatchGroup (custom swatch optional)

shared:
  - models/ownerOptions.ts # ALL_OWNERS, buildOwnerChoices, buildOwnerFilterChoices, personalOwnerId, translateChoices
  - models/categoryTree.ts # buildCategoryRows, descendantIds, categoriesOf, filterRowsByQuery
  - utils/financialErrorMessage.ts # getFinancialErrorMessageKey (006 error -> i18n key)
  - src/presentation/constants/categoryColors.ts # 12-color palette (stored data, excluded from the color lint rule), isHexColor, normalizeCategoryColor
  - src/presentation/constants/categoryIcons.ts # 18 icons (12 common), filterIcons, iconLabel
  - src/presentation/constants/accountIcons.ts
  - "@utils/money (cents <-> decimal helpers)"
  - "kit: GroupHeader, TreeItem, ColorSwatchGroup, IconChoiceGroup, SegmentedControl, ChipGroup, BottomSheet, ConfirmDialog, AmountInput/AmountText"

add_transaction: quick-add tab button (`/quick_add`).
navigation_files: `screens/Navigation/*` (AppTabBar, navigationItems), `screens/QuickAdd`, `screens/Financial/Layout`, `screens/Home/containers/ProfileButton`.
```

## Presentation notes

- Forms are `BottomSheet`s (centered dialogs on wide web); create has no params, edit uses route param `id`. Delete always goes through `ConfirmDialog`. Save and delete errors are form-level copy through `getFinancialErrorMessageKey` (006 keys); the old `useFinancialErrorFeedback` hook and `/business_feedback` route are no longer used by Finances. Closing a dirty form asks to discard (`common.form.discardMessage`). `isSaving`/`isDeleting` come from `useMutation().isFetching`.
- Owner is immutable in edit for accounts and categories (the API answers 400 when PATCH carries `owner`/`ownerId`); the "Belongs to" chips are locked in edit and also when `ownerId` arrives as a route param on create (pushed by the transaction form's inline create). Transactions may change owner (the form clears the stale account/category).
- Fix 5: the quick pay (`ConfirmPayment/models/confirmPayState.ts`) sends `{ date, id, paid: true }` (+ `value`/`scope` only when the value changed), never `ownerId`. `transactions/unprocessableError.ts` maps each known 422 message (`Account is archived`, `Category is archived`, `Owner cannot change on a recurring transaction` → `RecurringOwnerLocked`, `TRANSACTION_FROM_STOCK_PURCHASE` → `StockPurchaseRowLocked`, `SPLIT_ROW_USE_SPLIT`, `EXTERNALLY_LOCKED` → `FinanceRowExternallyLocked`) and returns `undefined` otherwise, so `handleFinancialApiError` falls through to `FamilyArchived` or `GenericError`.
- Money: `@utils/money`. The transaction value (decimal string from the API) and the account balance (decimal number) are converted to cents in the form state modules (`transactionFormState`, `accountFormState`); the UI works in cents (`AmountInput`/`AmountText`). The account amount is the INITIAL balance on create and the CURRENT balance on edit (a change records a balance adjustment: `saveAccountChanges` adjusts before archiving and patches before reactivating; an archived account that stays archived cannot change its balance). Rows show an 'End of month' line only when the projected balance differs; the toolbar totals current and end-of-month. Balance adjustments (`TransactionUIModel.isAdjustment`) show a translated label, the `scale-balance` icon and no category; tapping one opens `AdjustmentSheet` (delete only, with a confirm dialog) instead of the form; month summaries (`getMonthSummaryUseCase`) and Home's latest list skip `excludeFromTotals` transactions. The transaction form no longer lists archived accounts except the one already selected.
- Transactions: month filtering and day grouping are client-side (`transactionList`); the month summary comes from `getMonthSummaryUseCase` (spec 010) for the selected month and owner (it uses only the scope/owner filter and ignores the type filter; `ownerFilter` + `typeFilter` state, `filterByOwner`/`filterByType` in `transactionList`; a scope that is no longer an owner falls back to All). Most-used rule: the category chips show the 5 most used categories of the type and owner (`getMostUsedFinancialCategoriesUseCase`) plus a "More…" that opens the shared `CategoryTreePicker` (spec 126: tree with colors, icons and a search that keeps parent, siblings and descendants of each match; `buildTreeRows`/`filterTreeByQuery` in `@components/CategoryTreePicker/treeModel`; a category created from an empty search opens `add_new_category` with `name`); changing type or owner clears the category and swaps the account; a missing account or category is created inline (the new record is selected when the stacked sheet returns).
- Categories: tree rows via `categoryTree`; palette (`categoryColors`) plus a custom `#RRGGBB` sheet ("Custom" shows as selected for a stored color outside the palette, never rewritten unless the user picks another); 12 inline icons plus a searchable sheet of 18. PATCH sends only changed fields among name, icon, iconColor, type, parentId (`null` removes the parent). Type is locked in edit when it has a parent, subcategories or transactions; changing type or owner clears the parent. Delete warns with `financial.categories.deleteConfirm.withSubcategories` for parents and shows `financial.categories.errors.hasTransactions` on 409. The form state field is `iconColor` because the guardrail forbids a `color` property key in screens.
- Accounts: total (`accounts-total`), owner chips, active list and a collapsible archived section; delete with transactions shows `financial.accounts.errors.hasTransactions` in the sheet.
- Error mapping (all three resources, `financialApiError.ts`): 400 -> `FieldInvalid`, 403 -> `FinancialOwnerNotAllowed`, 404 -> `FinancialNotFound`, 409 on account/category delete -> `AccountHasTransactions` / `CategoryHasTransactions`, other -> `GenericError`. Contexts hold ids only.

- Credit cards (spec 026): the owner (Personal or a family) is chosen on the card and CAN change on edit (unlike accounts and categories); the form has no account link. Days use `SelectField` 1-31 (payment day has a leading "Same as due day" option that sends `null` on edit); a payment after the due date only shows a warning (`isPaymentAfterDue`). Archive/Reactivate and Delete live in the form (no overflow menu); an archived card opens the same form from the collapsed Archived list. The form state field is `tint` (screens cannot use a `color` key) and the testID key `swatches` (same reason). Invoice amounts are 0 until the next spec links transactions to cards; `used`/`available` come from the API per card and the aggregate is recomputed client-side for the active scope filter.

## E2E flows (spec 018)

testIDs: `Financial/Layout/testIds.ts`, `Financial/Accounts/testIds.ts`, `Financial/Accounts/modals/NewAccountModal/testIds.ts`. Flows in `e2e/flows/financial/accounts/` (tags `financial` + spec):

- `create-account` (spec-006, spec-013, smoke), `create-account-validation` (spec-013)
- `edit-account` (spec-006, spec-013), `archive-account` (spec-013, spec-023, includes the un-archive round trip), `delete-account` (spec-006, spec-013)
- `delete-account-with-transactions` (spec-006)
- `account-currency` (spec-103): a BRL total, a USD brokerage account created from the form lands under "Other currencies" without moving the total, and Transactions switches to US$
- `account-types` (spec-101): create a brokerage account, see its section and subtotal, change it to savings and see it move

## E2E flows: categories (spec 019)

testIDs: `Financial/Categories/testIds.ts` (`financial.categories.*`; a root row is `row`, a subcategory row `child-row`) and `Financial/Categories/modals/NewCategoryModal/testIds.ts` (`financial.category-form.*`). Flows in `e2e/flows/financial/categories/` (tags `financial` + spec):

- `create-expense-category` (spec-006, spec-013, smoke), `create-income-category` (spec-013), `create-category-validation` (spec-013)
- `create-subcategory` (spec-006, spec-013), `edit-category` (spec-006, spec-013)
- `delete-category-with-subtree` (spec-006), `delete-category-with-transactions` (spec-006; the transaction is on the child, the root delete is refused)

## E2E flows: transactions (spec 020)

testIDs: `Financial/Transactions/testIds.ts` (`financial.transactions.*`; the row id is shared, use `row-title` plus the typed description to pick one; `empty-month` with its `-action`, `month-previous`, `month-next`, `month-summary`, `summary-expense`, `summary-income`, `summary-scope`, `scope-filter-<ownerId|ALL>`, `type-filter-ALL|EXPENSE|INCOME`, `filtered-empty` with its `-action`) and `Financial/Transactions/modals/NewTransactionModal/testIds.ts` (`financial.transaction-form.*`; category chips are `category-<categoryId>`, the account select options `account-select-option-<accountId>`). The list has no add button: the entry points are `empty-month-action` and the global Quick add. Flows in `e2e/flows/financial/transactions/` (tags `financial` + spec):

- `create-expense` (spec-006, spec-013, smoke), `create-income` (spec-013, asserts no EXPENSE chip), `create-from-quick-add` (spec-009, spec-013)
- `create-missing-records` (spec-013), `create-validation` (spec-013, includes a whitespace-only description)
- `edit-transaction` (spec-006, spec-013), `delete-transaction` (spec-006, spec-013)
- `month-navigation` (spec-013; the transaction is dated the 10th of last month), `home-latest-transactions` (spec-010, secondary tag `home`; spec 062 moved it to the upcoming list)

## E2E flows: family-owned records (spec 022)

Owner pickers are chip groups: `financial.account-form.owner`, `financial.category-form.owner`, `financial.transaction-form.owner` (chip = `<id>-<ownerId>`; the personal chip is the user id). Owner filters: `financial.accounts.owner-filter`, `financial.categories.owner-filter`, `financial.transactions.scope-filter` (chips `-<ownerId>` or `-ALL`; the type is `financial.transactions.type-filter-ALL|EXPENSE|INCOME`). Flows in `e2e/flows/family/`: `family-account`, `family-category`, `family-transaction`, `member-sees-family-data`.

## E2E flows: credit cards (spec 026)

testIDs: `Financial/Cards/testIds.ts` (`financial.cards.*`: `screen`, `empty-state` with `-action`, `add-button`, `total-limit`, `tile` with `tile-title`, `edit-button`, `invoice-tabs`, `invoice-row`, `no-closed`, `archived-toggle`, `row` with `row-title`, `owner-filter`) and `Cards/modals/NewCreditCardModal/testIds.ts` (`financial.card-form.*`; select options are `<id>-option-<value>`, e.g. `closing-day-option-5`; swatches `swatches` / `color`). Flows (tags `financial`/`family` + `spec-026`): `financial/credit-cards` (create -> list + aggregate -> edit -> archive -> reactivate -> delete) and `family/family-credit-card` (a member sees the family card, never another user's personal card). NOT validated on this machine at the time of writing: Maestro was not installed, `yarn e2e` exited 2.

## E2E flows: account balance (spec 028)

Flows (tags `financial` + `spec-028`): `financial/accounts/balance-from-transactions` (initial balance, an expense today, one next month and one later this month: current balance and the end-of-month line), `financial/transactions/delete-adjustment` (editing the balance records an adjustment shown with a delete-only sheet; deleting it restores the balance), `financial/transactions/archived-account` (an archived account is not offered in the transaction form). `BALANCE_CENTS` is the INITIAL balance; `BALANCE_CENTS` and `STATUS` are caller-scoped params of `setup/create-account`, not header defaults. `e2e/scripts/future-date.js` outputs `NEXT_MONTH_DATE` and `LATER_THIS_MONTH_DATE` (empty on the last day of the month). testIDs: `financial.accounts.row-projected`, `financial.accounts.total-projected`, `financial.transactions.adjustment-row|sheet|delete|delete-dialog`. NOT validated at the time of writing: Maestro was not on the PATH and the API was an older build, `yarn e2e` was not run.

## Card purchases and invoice payment (spec 029)

- Domain: `TransactionEntity` gains `creditCardId` / `invoiceMonth` (`accountId` optional); `InvoiceEntity` gains `listDate` and `payment` (`InvoicePaymentEntity`: method ACCOUNT|EXTERNAL, `paidOn`, account); `CreditCardSummaryEntity.upcomingInvoices`; new `CardInvoiceEntity` (card + invoice + purchases). Errors `InvoiceIsPaid`, `CreditCardArchived`, `InvoiceNotPayable`.
- Data: `getTransactions` merges the API default (account rows) with `?source=CARD` purchases so the form can edit both; card datasource `getCardInvoicesForMonth`, `getCardInvoice`, `payInvoice` (409/422 → `InvoiceNotPayable`), `undoInvoicePayment`. 422 on a transaction write is mapped by message (`transactions/unprocessableError.ts`).
- Use cases (`creditCards/`): `getFinancialCardInvoicesForMonthUseCase`, `getFinancialCardInvoiceUseCase`, `payFinancialInvoiceUseCase`, `undoFinancialInvoicePaymentUseCase`. `getMonthSummaryUseCase` adds the month's invoice amounts to the expenses and ignores card purchases; `getRecentTransactionsUseCase` skips them.
- Transactions list: `Transactions/models/CardInvoiceUIModel.ts` + `components/CardInvoiceRow` (grouped line on the invoice's list day, expands to purchases, "Open invoice" opens the detail); `buildEntries(items, now, invoices)`; the invoices query is separate, so a failure shows an inline `ErrorState` and keeps the account rows.
- Form (`NewTransactionModal`): "Pay with" Account | Card (only with an active card); Card mode hides the type, shows the card select, the invoice hint, the over-limit warning and the paid-invoice error (Save disabled). `Financial/models/invoiceMonth.ts` mirrors the API billing rules. Route param `creditCardId` opens the form on a card ("Add purchase").
- Cards screen: tabs Open | Closed | Upcoming; closed invoices with an amount show **Pay**; tapping a row opens the invoice detail.
- Invoice detail: modal route `financial/invoice/invoice_detail` (params `cardId`, `month`) → `Financial/Invoice` (`useInvoiceViewModel`, `PayInvoiceSheet`: method, account picker of ACTIVE accounts, paid-on date, undo with `ConfirmDialog`). After a payment the overview, the invoice, the month lists, the accounts and the month summary are invalidated. The screen caches the `CardInvoiceUIModel` under `listQueryKey(getFinancialCardInvoiceUseCase.uniqueName)`; the early payment form caches the raw `CardInvoiceDTO` under `[uniqueName, cardId, month]`. The two must never share a key (Sentry LIFE-PLANNER-5Z / -61).

### E2E flows: card purchases (spec 029)

testIDs: `financial.transactions.cardInvoice.*` (`row`, `toggle`, `title`, `status`, `amount`, `paid-info`, `purchase`, `open`, `error`), `financial.invoice.*` (`screen`, `pay`, `pay-method`, `pay-account`, `pay-date`, `pay-confirm`, `paid-info`, `undo`, `undo-confirm`, `purchase`, `add-purchase`), `financial.transactionForm.payWith`, `financial.transaction-form.card-select|invoice-hint|over-limit|invoice-paid`, `financial.cards.invoice-pay|no-upcoming`. Flow: `financial/credit-cards/purchases-and-payment` (tags `financial`, `spec-029`).

## Installments (spec 030)

- Domain: `TransactionEntity` gains `installmentPlanId` / `installmentNumber` / `installmentCount` (also on `InvoicePurchaseEntity`, without the plan id); new `InstallmentPlanEntity` (+ `InstallmentEntity`: id, number, invoice month, `invoiceStatus` CLOSED|OPEN|PAID, value; `totalValue` = SUM of the installments) and `InstallmentScope` (`ONLY_THIS` | `THIS_AND_NEXT`); error `InstallmentPaid` (422 "An installment is in a paid invoice"); `FinancialInstallmentPlanRepository`.
- Data: `InstallmentPlanModel` (cents ↔ decimal strings), datasource `installmentPlans/api/*` (`POST|GET|PATCH|DELETE /v1/finance/installment-plans`, the body carries the local `today`; PATCH sends only the changed fields so the API recalculates ONLY on a real change of total/count/card/date), repository `installmentPlans/installmentPlanRepositoryImpl.ts` (invalidates the transaction and account caches). `updateTransaction` forwards `scope` for installment rows.
- Use cases: `createFinancialInstallmentPlanUseCase` (count 2–48 checked before the call), `getFinancialInstallmentPlanUseCase`, `updateFinancialInstallmentPlanUseCase` ("All"), `deleteFinancialInstallmentPlanUseCase`.
- Form (`NewTransactionModal`): in Card mode (create only) a "Parcelar / Installments" `Switch` (off by default), count field (2–48), split preview and first/last invoice hint; the amount becomes the TOTAL and Save calls `createFinancialInstallmentPlanUseCase`. Pure helpers in `Financial/models/installments.ts` (`splitInstallmentCents`, `installmentPreview`, `installmentInvoiceRange`, `installmentTitle`, `isValidInstallmentCount`). Editing an installment from the list or the invoice redirects (`router.replace`) to the installment sheet.
- `Financial/InstallmentEdit` (modal route `financial/installment/edit_installment`, param `id` = transaction id): `RadioGroup` Only this one / This and the next ones / All; `models/installmentEditState.ts` decides what is editable (`editableFields`: in a paid invoice only description and category), whether "All" must ask "Recalculating will undo changes…" (`needsRecalcConfirm`) and builds the PATCH bodies; `InstallmentPlanSheet` lists the installments with invoice month, value and status badge; delete asks "Delete all n installments?" and removes the whole plan. Invoice lines and the invoice detail title installments as "Notebook 3/10" (`financial.installment.label`).
- Kit: `RadioGroup` (`@components`, required single choice, options get `<testID>-<value>`).
- testIDs: `financial.transactionForm.installments.{switch,count,preview,invoices}`, `financial.installmentEdit.{sheet,scope,amount,description,category,count,card,date,paid-helper,form-error,recalc-confirm,save,see-plan}`, `financial.installmentPlan.{sheet,total,count,row,delete,delete-confirm}`.

### E2E flows: installments (spec 030)

`financial/credit-cards/installments` (tags `financial`, `spec-030`): a card that closed yesterday, a 3x purchase of 30,00 created in the form (switch, count, preview), 1/3 in the next invoice line and 2/3 in the one after, "Only this one" edit of 2/3 to 15,00, plan total 35,00 in the plan sheet, delete of the whole plan. Subflow `subflows/financial/scroll-list-up.yaml`. The sheet footer hides the switch on a short viewport: scroll the form (`scroll-form-down`) before tapping it.

## Installment prepayment, card refunds and early payments (spec 032)

- Domain: `InvoiceEntity` gains `amountDue, carryIn, earlyPaid, net, total` (cents; `amount` is still what is due), `CardInvoiceEntity` gains `credits: InvoiceCreditEntity[]` (`kind` `REFUND | PREPAYMENT_DISCOUNT | EARLY_PAYMENT`) and purchases a `prepaid` flag, `InstallmentPlanEntity` gains `prepayment` (`PrepaymentEntity`: id, targetInvoiceMonth, date, discount cents) and prepaid installments, `TransactionEntity` gains `earlyPayment` (`EarlyPaymentRefEntity`, set on the account debit row of an early payment), new `PrepaymentPreviewEntity`. New errors `PrepaymentBlocksEdit`, `HasRefunds`, `RefundOverPurchase`, `OverAmountDue` (mapped from the 422 messages in `transactions/unprocessableError.ts`, copy keys in `financialErrorMessage.ts`).
- Data: `installmentPlans/api/{previewPrepayment,prepayInstallmentPlan,undoPrepayment}` and the new `cardCredits/api/{create,update,delete}{Refund,EarlyPayment}` (`POST|PATCH|DELETE /v1/finance/credit-cards/:id/refunds|early-payments`, money in cents, dates `YYYY-MM-DD`, they return nothing). Repository `financialRepository.cardCredit` invalidates the transaction and account caches.
- Use cases: `previewFinancialPrepaymentUseCase`, `prepayFinancialInstallmentPlanUseCase`, `undoFinancialPrepaymentUseCase`, `create|update|deleteFinancialRefundUseCase`, `create|update|deleteFinancialEarlyPaymentUseCase` (input checked before the call). `getMonthSummaryUseCase` now adds `invoice.earlyPaid` to `invoice.amount` for the card expense of a month.
- Shared model `Financial/models/creditSheet.ts`: `assignableInvoices(summary)` (open invoice first, then closed ones without a payment record), `defaultInvoiceMonth`, `toCalendarDate`, `todayDate`.
- `Financial/Prepayment` (route `financial/prepayment/prepay_installments`, param `planId`): invoice `RadioGroup`, preview count/total, discount switch + `AmountInput`, resulting-invoice hint; opened from the plan sheet ("Prepay installments"), which also shows the prepaid badge and "Undo prepayment" (`ConfirmDialog` in `InstallmentEdit`).
- `Financial/Refund` (route `financial/refund/card_refund`, params `creditCardId` + optional `id`, `invoiceMonth`, `refundedTransactionId|refundedPlanId`, and the stored fields when editing): the linked purchase/plan is a fixed read-only field, shown only when the sheet is opened from that purchase or plan (never from an invoice or the Cards header); description default "Refund · {{purchase}}", value, date, invoice, carry hint; opened from the Cards header, the invoice (no link), a card purchase sheet ("Refund this purchase") and the installment sheet.
- `Financial/EarlyPayment` (route `financial/early_payment/card_early_payment`, params `creditCardId` + optional `id`, `invoiceMonth`; editing reads the stored payment from the invoice detail): invoice picker (only invoices with something left), "Left to pay", value (prefilled with the amount due), date (not after today), Account / Boleto `SegmentedControl`, account picker, hint; the account debit row of an early payment hands over to this sheet (`NewTransactionModal` redirects, like installments).
- `Financial/Invoice`: "+" credit lines (refund, discount, early payment; refunds and early payments open their sheet), "Credit from {{month}}" line, "Credit of … carried to …" text, "Paid early"/"Left to pay", prepaid badge, Refund and Pay early buttons (only for an invoice that has started and has no payment record), Undo only with a payment record.
- testIDs: `financial.prepayment.*`, `financial.refund.*`, `financial.earlyPayment.*`, `financial.invoice.{credit,credit-carry,carry-in,paid-early,left-to-pay,prepaid,refund,pay-early}`, `financial.installmentPlan.{prepay,prepayment,undo-prepayment}`, `financial.cards.{refund-button,early-payment-button}`.

### E2E flows: prepayment, refund and early payment (spec 032)

`financial/credit-cards/prepayment-and-refund` (tags `financial`, `spec-032`): a card that closed yesterday with a 250,00 purchase (closed invoice) and a 3x plan of 300,00 (1/3 in the open invoice), set up through the API (`scripts/setup/create-card-with-plan.js`); prepay the other two into the open invoice with a 20,00 discount (invoice 100,00 → 280,00, prepaid badges and discount line), undo it, refund 100,00 of the purchase on the closed invoice (250,00 → 150,00 and the credit line), pay 50,00 early from the account ("Paid early", "Left to pay" 100,00, the account balance and the debit row).

## Paid status (spec 033)

- `TransactionEntity` / `TransactionDTO` / `TransactionModel` carry `paid: boolean` (account rows: stored status; card rows: derived by the API from the invoice; a response without it counts as paid). `createTransaction` / `updateTransaction` send `paid` and `?today=`; `getTransactions` sends `today` so card rows get their derived status.
- `getMonthSummaryUseCase` returns `toPay` (unpaid account expenses of the month + `amountDue` of the month's invoices that are not `PAID`) and `toReceive` (unpaid incomes); income/expense totals are unchanged.
- List: `TransactionUIModel.canPay` (unpaid, no card, no system key) and `isOverdue` (`canPay` and dated before today). `TransactionRow` shows the overdue `Badge` (`meta` of `ListItem`) and a check `IconButton`; `usePayTransaction` now only opens the confirmation modal (spec 097, below); until then it sent `{ paid: true }` and the API moved the date to today. There is no snackbar in the kit: a failure shows the generic error text under the summary and the row stays unpaid. Unpaying is only possible from the form.
- Summary: "To receive" / "To pay" sit under Income / Expenses in `MonthSummary` (a compact caption row; a separate row pushed the list below the fold of the E2E viewport).
- Form: `transactionFormState` has `paid`, `paidTouched`, `originalPaid`; `changeDate` (create follows the date until touched, edit never follows) and `changePaid` (turning on with a future date on create, or on an unpaid stored row on edit, sets the date to today). The switch (`financial.transactionForm.paid`, label Paid/Received by type) is hidden in Card mode and `toCreateParams` sends no `paid` for cards.
- Home latest transactions: `RecentTransactionDTO.isOverdue` shows the same badge (`home.latest-transactions.overdue`).
- testIDs: `financial.transactions.row.pay`, `.row.overdue`, `.summary.toPay`, `.summary.toReceive`, `financial.transactionForm.paid`.

### E2E flows: paid status (spec 033)

`financial/transactions/paid-status`: an unpaid bill from last month shows the overdue badge, the pay button and "To pay"; one tap moves it to today, the account balance counts it; turning "Paid" off in the form makes it unpaid again; the card form hides the switch. `create-transaction` takes `PAID`. The date-follow rules of the switch are covered by unit tests (the date picker has no ids).

## Recurring transactions (spec 034)

A series repeats a transaction every N days, weeks, months or years (spec 114: `frequency: { unit: DAY|WEEK|MONTH|YEAR, interval }`, limits 365/52/24/10), optionally until an end date. The API creates the real occurrences up to the end of the current month on read; later ones are projected (never stored). Owner and kind never change on a recurring row.

- Domain/data: `RecurrenceEntity`, `ProjectedOccurrenceEntity`, `RecurrenceResultEntity`; `FinancialRecurrenceRepository` (`financialRepository.recurrence`) with `createRecurrence`, `getRecurrences`, `getProjections`, `updateRecurrence` (scope ALL), `splitRecurrence` (THIS_AND_NEXT), `materializeOccurrence` (ONLY_THIS on a projected occurrence), `deleteOccurrence`, `deleteRecurrence`. `recurrences/api/*` call `/v1/finance/recurrences/*` (`today` is the device's local day). `TransactionEntity` / `TransactionDTO` / `TransactionModel` gain `recurrenceId`, `occurrenceNumber`, `occurrenceCount`, `recurrenceFrequency` (`TransactionDTO` also has the front-only `isProjected`). `ApiBusinessError.details` keeps the NUMERIC fields of an error body (counts only, never text): the 409 of a delete with paid occurrences becomes `RecurrenceHasPaidOccurrences` (`paidCount`, `paidTotal` in cents, `detachedCount`). 422 messages map to `RecurrencePaidAfterEnd`, `RecurrenceFrequencyBlocked` and `InvoiceIsPaid`.
- Use cases (`cases/financial/recurrences`): `createFinancialRecurrenceUseCase`, `updateFinancialRecurrenceUseCase`, `splitFinancialRecurrenceUseCase`, `materializeFinancialOccurrenceUseCase`, `deleteFinancialOccurrenceUseCase`, `deleteFinancialRecurrenceUseCase`, `getFinancialRecurrencesUseCase`, `getFinancialProjectionsUseCase`. `deleteFinancialTransactionUseCase` takes `scope` (required by the API on a recurring row). `getMonthSummaryUseCase` adds `projectedExpense` / `projectedIncome` for months after the current one (account occurrences dated in the month + card occurrences whose invoice `invoiceListDate` is in it).
- Form (`NewTransactionModal`): the "Repeat" `SwitchRow` (create only) and the shared `RecurrenceBlock` (`Transactions/components/RecurrenceBlock`, also used by `TransferForm`: kit `NumberStepper` + four unit chips + range hint/error + the end date as its children + preview "Every 2 months · 7 times, last on …" and the next three dates; switching unit keeps the number when it fits, else uses the unit's maximum; Save is blocked while `isRecurrenceFrequency` fails), computed from `Financial/models/recurrence.ts` (a mirror of the API schedule: month-end clamp, 29 Feb). Repeat and Installments are mutually exclusive (`changeRepeatOn` / `changeInstallmentsOn`). The "Paid" switch applies to the first occurrence ("Applies to this first one"). Editing a recurring row (real, or projected: opened with `recurrenceId` + `occurrenceNumber` + `month` params) shows a scope `RadioGroup`; `models/recurrenceEdit.ts` maps scope + changed fields to the call (only the CHANGED fields are sent, so a customised value of another occurrence is never reset): ONLY_THIS → `PATCH /transactions/:id` with `scope` (or `materializeOccurrence` when projected), THIS_AND_NEXT → split, ALL → series patch. Locked controls follow FR 20 (`recurrenceLocks`) with a "Change this in ..." helper. Changing the scope restarts from the stored values.
- Delete: `RecurrenceDeleteSheet` (three scopes); "All" asks `Delete all occurrences?`, and a 409 opens a second dialog with the paid counts and "Delete anyway" (retries with `confirmPaid`). Account and card forms show "{{count}} recurring transactions will end" before archiving (the API ends the series).
- List: recurring rows show the repeat icon, a counter `k/n` only with an end date and the rule of the series (`recurrenceLabel`: "Monthly" for every 1, "Every 2 months" for more) in the subtitle; projected rows (months after the current one) are muted with a "Projected" badge and no pay button; card projections go inside the invoice line of the month the invoice appears ("Includes projected"; a line that only exists as a projection cannot be opened) and in a "Projected (n)" section of the invoice detail, which never changes the payable amount. `MonthSummary` shows the "Projected" line when non-zero. Projections are fetched for `[month-2 .. month]` limited to months after the current one.
- testIDs: `financial.transaction-form.repeat`, `.repeat-end` (`-clear`); `financial.transactionForm.recurrenceInterval` (`…IntervalDecrease`, `…IntervalIncrease`, `…IntervalError`), `.recurrenceUnit.<DAY|WEEK|MONTH|YEAR>`, `.recurrencePreview`, `.recurrenceChange` (same names under `financial.transferForm.*`); `financial.recurrence-edit.scope-<ONLY_THIS|THIS_AND_NEXT|ALL>`; `financial.recurrence-delete.scope-<...>`, `.sheet`, `.confirm`, `.paid-confirm`; `financial.transactions.row-recurring`, `.row-projected`, `.row.repeat`, `.row.projected`, `.summary-projected`; `financial.account-form.archive-warning`, `financial.card-form.archive-warning`. The recurring row title id is `<row testID>-title` (`row-recurring-title` / `row-projected-title`).

### E2E flows: recurring transactions (spec 034)

`financial/transactions/recurring-create` (a series with an end date made through the API: the real row shows the repeat icon and `1/4`, next month shows the projected row with its badge and the summary line), `recurring-no-end` (a weekly series with no end date created through the form: icon and no counter), `recurring-edit-scopes` ("This and the next ones" changes the value from this month on, last month keeps the old one), `recurring-delete-all-paid` (deleting "All" asks twice because an occurrence is paid; the rows disappear and the balance comes back), `recurring-card-exclusive` (Repeat and Installments turn each other off). The end-date picker (`react-native-paper-dates`) has no ids, so the form flows leave the end date empty; the count preview and the schedule are unit tested. New setup: `subflows/setup/create-recurrence.yaml` / `scripts/setup/create-recurrence.js` (`DESCRIPTION`, `VALUE_CENTS`, `FREQUENCY`, `MONTHS_AGO`, `END_MONTHS_AFTER_START`, `PAID`; output `RECURRENCE_ID`).

## Daily balance in the list and card payment account (spec 035)

- **Data chain:** `getFinancialDailyBalancesUseCase` (`financial.get_daily_balances_use_case`) → `accountRepository.getDailyBalances` → `GET /v1/finance/accounts/daily-balances?month=&ownerId=&today=`; `DailyBalanceModel` / `DailyBalanceEntity` / `DailyBalanceDTO` keep money in **cents** (`totalCents`, `cardsDueCents`, per account `balanceCents`). Never cached in the repository.
- **List:** `useTransactionsViewModel` loads the balances in parallel with the list (key `[...listQueryKey(uniqueName), monthKey, ...scope owner ids]`, enabled up to 12 months after the current one; refetched with the list on focus and pull to refresh). `buildEntries(..., { balances, expandedDateKey })` puts `balanceCents`/`projected` on each day `header` and, for the expanded day, `balanceLine` entries (one per account in API order + the "Card invoices to pay" line only when ≠ 0). A header without balance data (loading, failed, beyond 12 months) keeps the day net as its trailing value and cannot expand. The type filter never changes balances; changing month or scope collapses the day.
- **Header:** `GroupHeader` with `onPress` / `expanded` / `meta` (day net as secondary text) / `tooltip` (web hover bubble via the kit `Tooltip`), `DayBalanceLine` component for the lines, "Projected" mark when the day counts projected items.
- **Card form:** field "Pay from account" (`paymentAccountId`, "None" clears it with `null`); an archived linked account stays selectable and is labeled; an account the reader cannot see shows "Account of another member". The invoice payment sheet preselects the linked account when it is active.
- testIDs: `financial.transactions.day-balance-<YYYY-MM-DD>`, `.day-balance-line-<accountId>`, `.day-balance-cards`, `.day-balance-projected`; `financial.card-form.payment-account`.
- E2E: `financial/transactions/daily-balance` (balances today/yesterday, tap to expand, type filter, next month with a monthly series and the projected mark) and `daily-balance-card-link` (card invoice on the "card invoices" line, link the card in the form, the invoice moves into the account line, the pay sheet preselects the account). New helper `e2e/scripts/today-dates.js`. The "balances request fails" criterion cannot be forced from Maestro: it is covered by the view model and screen Jest tests. Maestro reads the text of a header's children, so assert balances with `childOf`.

## Responsive modal layout (spec 037)

On `medium`/`expanded` these modals are `BottomSheet size="form"` with `FormColumns` (two columns) and Delete in the footer (`footerStart`): `NewTransactionModal`, `NewAccountModal`, `NewCreditCardModal`, `NewCategoryModal`, `InstallmentEdit`, `Invoice` (320 px summary column + purchases, actions as one wrapping row), `Prepayment`, `Refund`, `EarlyPayment`. Compact is unchanged. Pickers, sheets and confirmations stay `dialog` (480 px).

## Category scopes (spec 038)

`CategoryEntity`/`CategoryModel`/`CategoryDTO` carry `scope` (`PERSONAL | FAMILY | ALL`) and the owner ids it covers (`scopeOwnerIds`; the model keeps the API `scopes`). An All category is ONE record that every list and picker shows once. Always test membership with `categoryInScope(category, ownerId)` (`screens/Financial/models/categoryTree.ts`), never `category.ownerId === ownerId`. In the category form the owner choice `ALL` (`ALL_OWNERS`) is the All option; Categories rows show a "Todas"/"All" badge (`financial.categories.scope-all`) or the owner badge (`financial.categories.owner-badge`). Flow: `e2e/flows/financial/categories/all-scope-category.yaml`.

## Save and add another (spec 039)

- **Form** (`NewTransactionModal`, create only; never when editing or on a projected occurrence): a second footer button `Button.Secondary` "Save and add another" (`financial.transactions.form.saveAndNew`, testID `financial.transaction-form.save-and-new-button`). `BottomSheet` takes `footerSecondary`: stacked below Save on compact, before Save on one end-aligned row on a wide `form` sheet. Both buttons are disabled while saving; only the pressed one spins (`vm.isSavingNext`).
- **Flow:** `useNewTransactionViewModel` keeps `saveIntent` (`"close"` for Save, `"next"` for Save and add another). On success with `"next"` the modal stays open: `resetForNext(state)` (`models/transactionFormState.ts`) keeps type, category, account/card, pay with, date and owner and clears amount, description, repeat and installments (the create defaults in `REPEAT_AND_INSTALLMENTS_DEFAULTS`) and sets Paid to follow the date again; the reset state becomes the baseline for `isDirty`; every mutation is `reset()` (new `reset` on `@infrastructure/fetcher` `useMutation`) so the next success is detected; the amount input is focused (`AmountInput` `inputRef`). On error nothing is cleared.
- **Notice:** kit `Toast` (`financial.transactions.form.saved`, testID `financial.transaction-form.saved-toast`, hides after 3 s, polite live region), placed by the screen via `bottom`.
- E2E: `financial/transactions/save-and-new` (tag `spec-039`): save and add another, notice, cleared amount, empty-amount validation, second entry with the kept category, both rows in the list.

- **Currency per resource** (spec 040): every account, card, transaction, recurrence, installment plan, projection and invoice entity/model/DTO has `currency` (`CurrencyCode`, `toCurrencyCode` fallback `BRL`). `formatAmount(cents, localeTag, currency, type?)`, `AmountText` and `AmountInput` take the currency explicitly; screens pass the row's/card's/invoice's currency, view models expose `currency` (`useNewTransactionViewModel`: the chosen account/card; early payment, prepayment, refund, installment edit: the card/plan), aggregates pass `DEFAULT_CURRENCY`. No form field and no i18n key: requests never send `currency`.

## Archived families (spec 042)

- The owner filter of Transactions, Accounts, Cards and Categories (and Stock / Home) lists archived families last with the `archive-outline` marker; `ownerOptions.buildOwnerChoices` (creation pickers) leaves them out and `activeOwners`/`activeOwnerIds`/`archivedOwnerIds`/`isArchivedOwner` are the helpers. The forms read their owners through `models/activeOwners.ts` (`fetchActiveOwners`, cache key `[getOwnersUseCase.uniqueName, "active"]`).
- "All" leaves the archived families out: the list filters (`filterByOwner`, `filterInvoicesByOwner`, `filterSummariesByOwner`, `filterCardsByOwner`, `categoryInActiveScope`) take the archived owner ids, the month summary and the daily balances use `activeOwnerIds`.
- Read-only: selecting an archived family sets `vm.readOnly` (`hooks/useReadOnlyScope.ts`): no add / edit / refund / early payment buttons, a `ReadOnlyNotice` banner (`<screen>.readonly-banner`) and a `Toast` (`<screen>.readonly-toast`, `family.archived.readOnly`) instead of opening a form (`guard()` wraps the row, invoice and add handlers). A 422 "Family is archived" maps to `FamilyArchived` (`financialApiError`, copy `family.errors.archived`).

## Transaction tags (spec 043)

- **Slice:** `TagEntity`/`TagModel`/`TagDTO` (scope `PERSONAL | FAMILY | ALL`, `scopeOwnerIds`, `usageCount`), `FinancialTagRepository` (`tags/tagRepositoryImpl.ts`, cache `CACHE_FINANCIAL_TAG_DATA`), datasource `financialTagDatasource` (`tags/api/{get,create,update,delete}Tag.ts`, 409 -> `TagNameInUse`), use cases `get|create|update|deleteFinancialTagUseCase` (name trimmed, 1-30 characters). `tags: { id, name }[]` on `TransactionEntity/Model/DTO` and on projected occurrences; write params carry `tags?: string[]` (transaction, installment plan, recurrence create/update/split, materialize).
- **Tags screen:** section `tags` (`/financial/tags`, after Categories) `screens/Financial/Tags` (view model + `buildTagRows` sorted by name, scope filter chips, usage / "Not used", `Badge` "All" or owner), modal route `/financial/tag/add_new_tag` (`NewTagModal`: Name, Belongs to with All, usage line, delete through `ConfirmDialog` worded by case). testIDs `financial.tags.*` (`screen`, `add-button`, `scope-filter-<ownerId|ALL>`, `row-<id>[-title]`, `scope-all`, `owner-badge`, `empty-state`) and `financial.tag-form.*` (`name-input`, `owner-<id|ALL>`, `save-button`, `delete-button`, `delete-dialog`, `usage`, `form-error`).
- **Description suggestions (spec 060):** in create mode the Description is an `AutocompleteField` (text, `prefiltered`; testID `financial.transaction-form.description` -> `-input`, `-menu`, `-suggestion-<description>`). `NewTransactionModal/models/descriptionSuggestions.ts` (`buildDescriptionSuggestions`, pure) lists up to 6 past transactions from 2 characters: one per normalized description (the most recent is the template), starts-with first, then most used, then most recent; system rows, projected rows and archived-family owners are left out. The view model reads the Transactions list cache (`listQueryKey(getFinancialTransactionsUseCase.uniqueName)`, `useQuery` with `enabled: false`: never fetches). `applySuggestion` (`transactionFormState.ts`) fills description, owner, type, pay with + account/card, category and tags (missing or archived references fall back as `changeOwner` does) and leaves amount, date, paid, repeat, installments and notes; focus then moves to Amount. Flow `e2e/flows/financial/transaction-description-suggestions.yaml`.
- **Description dictionary (spec 129, supersedes the source and row content of 060):** the suggestions come from a per-user dictionary of the last 12 months (≤ 1,000 descriptions) built by `GET /v1/finance/transactions/description-dictionary` and kept on the device. Data: `DescriptionDictionaryEntity` (domain, `normalizeDescription`), `DescriptionDictionaryModel` (short keys → entity; `amounts` seeded from `fixedAmount`), datasource `financialDescriptionDictionaryDatasource` (`getDescriptionDictionary(etag?)` through `api.getConditional`, `readStored|writeStored|deleteStored` under `finance.descriptionDictionary.<userId>` in `asyncStorage`), repository `descriptionDictionary` (`load`, `revalidate` with the stored ETag: 304 keeps, 200 replaces, failure keeps the copy, other `version` discarded; `save`, `clear`), use cases `get|save|clearFinancialDescriptionDictionaryUseCase`. `src/application/descriptionDictionary` holds the in-memory store (`useDescriptionDictionary`, `loadDescriptionDictionary`, `revalidateDescriptionDictionary`, `recordSavedTransaction`, `clearDescriptionDictionary`, pure `upsertSavedTransaction`, `buildSavedLookups`): `UserProvider` loads and revalidates it after the profile is known, the modal revalidates on open (create mode), `sendCreate`/plans/series update it locally after a successful save, Logout and account deletion delete it. `buildDescriptionSuggestions({ archivedOwnerIds, dictionary, query })` filters the entries (starts-with, contains, then the typo fallback marked `similar`, edit distance 1, only below 6 matches and from 3 characters), at most 6, by `score` then `lastUsedAt`; rows have a second line (account/card, owner when not personal, amount when it will be filled), `AutocompleteField` `subtitle`/`badge`. `applySuggestion(state, entry, { accounts, cards, categories, tagNames })` fills Amount (`fixedAmountHint`) only when the entry has a `fixedAmount`, Amount is empty and the source currency matches; the helper `financial.transactionForm.amountFixedHint` shows while the amount is unchanged and `AmountInput` selects it (`selectAll`). Bench `NewTransactionModal/__perf__/descriptionSuggestions.bench.test.ts` (1,000 entries, one frame). Flow `e2e/flows/financial/transaction-description-dictionary.yaml`.
- **Transaction form:** field Tags (`AutocompleteField` chips, testID `financial.transaction-form.tags` -> `-input`, `-suggestion-<name>`, `-create`, `-chip-<name>`, `-chip-remove-<name>`) after the category chips. `TransactionFormState.tags: string[]` (names): `resetForNext` keeps it, `isSameState` compares it, `stateFromDto` loads it, every `to*Params` sends it, `buildRecurringSave` sends it when changed. Suggestions: the tags of all owners (one cache entry) filtered by the chosen owner, by usage then name; changing Belongs to keeps the chips as names (the API resolves them in the new owner). Installments are edited in `InstallmentEdit` without a tags field (a recalculation keeps the tags of the first installment).
- E2E: `financial/tags` and `financial/transaction-tags` (tag `spec-043`).
- **Transaction filters (spec 045):** `TransactionQueryFilter` (domain) and `appendFilterParams` (`data/datasource/data/financial/filterQuery.ts`) feed `getFilteredTransactionsUseCase` (account rows, no cache), `getFinancialCardInvoicesForMonthUseCase` (`filter` with `from`/`to` instead of `month`; invoices carry `filtered { filteredTotal, matchedCount, purchaseCount }`) and `getFinancialProjectionsUseCase` (`filter`). Screen: `Transactions/models/transactionFilters.ts` (groups, period rules, presets, `summarize`), `hooks/useTransactionFilters.ts` (module-level store, 300 ms search debounce), `hooks/useFilterOptions.ts`, `components/FilterToolbar` + `FilteredSummary`, `modals/FiltersModal` (draft, two columns wide / steps compact), `models/categoryPicker.ts`, `models/filterLabels.ts`. Kit: `Checkbox`, `FilterButton`, `RemovableChip`.
- E2E: `financial/transactions/filters-category-period` and `filters-empty-state` (tag `spec-045`).
- **Overview (spec 046):** section `overview` (`/financial/overview`, first in the menu) `screens/Financial/Overview` (view model, blocks, `models/`, own filters store). Data: `FinancialDashboardRepository` / `financialDashboardDatasource` (`dashboardQuery`, `getSummary`, `getBalanceSeries`, `getTotals`, never cached) and `getFinancialDashboardSummaryUseCase`, `getFinancialBalanceSeriesUseCase`, `getFinancialTotalsUseCase`; entities in `DashboardEntity`. Kit: `StatTile`, `ChartCard`, `BarList`, `LineChart`, `ColumnChart` (`react-native-svg`). `FiltersModal` takes `hidePeriod`; `FilterToolbar` takes `searchTestID` / `filtersTestID`.
- **Overview wide layout, averages and archived sources (spec 052):** on the `expanded` breakpoint the Finances `Screen` gets `maxWidth = overviewMaxWidth(window, RAIL_WIDTH)` (70% of the window, at least 960 px, never past the area next to the rail; `Layout/models/overviewWidth.ts`, returned as `maxWidth` by `useFinancialLayoutViewModel`, Overview only). Tiles: 4 columns when each gets ≥ 220 px, else 2 × 2 (`tileColumns`), values fitted by `StatTile` (`fitValue`: full → one size smaller → `compactAmount`). Legends: average per month = total ÷ `monthsInPeriod(period)` (`averagePerMonth`, none for one month), passed through `foldBars({ averageOf })`; a table (`columns`) on wide screens, a second line on mobile. `LineChart` reserves the longest y-label width (`axisWidth`). The backend leaves archived accounts/cards out of the dashboard from their archive day (see `.claude/context/backend.md`).
- **Overview periods into the future (spec 053):** presets `1M, 3M, 6M, 12M, YEAR, CUSTOM`; NM = N months back (the current one counts) and N ahead, Year = January–December, default `1M` (`overviewPeriod.periodForPreset`). Custom accepts any range up to 2 years whose end is at most `maxFutureDate(today)` (last day of the month 24 months after the current one); `CustomPeriodSheet` is a two-column `FormColumns` dialog on `medium`/`expanded` (with Cancel and a period summary in the footer) and the compact sheet on phones; pressing Custom again while it is selected reopens the sheet (`SegmentedControl.onSelectedPress` → `onPresetReselect`). Everything after today is projected (recurrences included, computed by the API). `summary.balance.projectedEnd` feeds a second accent line on the balance tile (`StatTile.extra`, `financial.overview.tile-balance-projected-end`); the income/expense/result deltas say "incl. projected" when the period has projected amounts; `LineChart`/`ColumnChart` take `today` (`todayIndex` picks the bucket) and draw the Today marker (`<testID>-today`); category/tag legends show the projected part (`BarListRow.projected`, a Projected column on the wide table). The 052 monthly average divides by every month of the period.
- **Overview period arrows (spec 055):** ‹ / › move the selected preset by its own step, keeping it selected: 1M/3M/6M/12M by N months (window length unchanged), Year by one calendar year, Custom by its months when it covers whole months, else by its days (`overviewPeriod.shiftPresetPeriod(preset, today, offset)`, `shiftCustomPeriod(period, ±1)`, `canShiftForward(next, today)`). `useOverviewViewModel` keeps an `offset` (not persisted) for fixed presets and exposes `onPreviousPeriod`, `onNextPeriod`, `onBackToToday`, `canGoNext`, `showToday`, `limitDate`; Custom moves replace `customPeriod`. `onPresetChange` resets the offset; pressing the selected fixed preset again (`onPresetReselect`) or the Today button returns to today. › is disabled when the next period would end after `maxFutureDate(today)` (no backward limit); the hint "Limit of 24 months ahead (until …)" is a web `Tooltip` on the disabled button and a caption under the row on `compact`. UI: `Overview/components/PeriodArrows` (kit `IconButton` with the new optional `disabled`, `Button.Secondary` Today); testIDs `financial.overview.period-{previous,next,today,range,limit-hint}`. E2E: `financial/overview/period-arrows` (Maestro web cannot read `aria-disabled`, so the limit is checked by the range not changing).
- E2E: `financial/overview/open-overview-and-drill` (tag `spec-046`), `financial/overview/average-per-month` (tag `spec-052`).
- **Transactions CSV (spec 047):** Import CSV and Export CSV on the Transactions screen (`components/CsvActions`: since spec 050 the ⋮ "More actions" button of the Finances header on every breakpoint, with an anchored `Menu` on wide layouts and a modal `BottomSheet` on compact; state in `hooks/useCsvActions.ts`).
- **Transactions FAB (spec 050):** `Fab` (kit) pinned bottom-right of the Transactions screen (icon-only 56×56 at 16 px on compact, extended "New transaction" at 32 px on wide; hidden during the first-load skeleton, shown in loaded/empty/filtered-empty/error states); the list reserves 88/120 px at its end (`styles.listContent`). It calls `onAddPress`, which passes the scope owner to `/financial/transaction/add_new_transaction` as the `ownerId` route param (omitted for All; ignored by the form if unknown). The header slot lives in `Financial/Layout/headerActions.tsx` (`FinancialHeaderActionsProvider`, `useFinancialHeaderActions(node, version)`: the slot refreshes only when `version` changes). testID `financial.transactions.fab`; flow `transactions-fab` (tag `spec-050`).
  - **Infrastructure:** `@infrastructure/csv` (`parseCsv`, `decodeCsv` with BOM removal and the Windows-1252 fallback; wraps `papaparse`), `@infrastructure/filePicker` (`pickCsvFile`, `setE2eCsvFixture`; wraps `expo-document-picker`), `@infrastructure/fileSave` (`saveCsvFile`: a download on web, the share sheet on mobile; wraps `expo-file-system` + `expo-sharing`), `api.getText` (the CSV text and the attachment filename).
  - **Data:** domain `TransactionCsv` (`ExportQuery`, `ExportRequest`, `ImportRowEntity`, `ImportValidationEntity`) and `ImportRowsInvalid` (422 with the refused rows); datasource `exportTransactions`, `getExportCount`, `validateImport` (dry run), `importTransactions` (`transactions/api/{exportTransactions,getExportCount,importTransactions}.ts`); repository `importTransactions.ts` refreshes the transaction, account and tag caches; use cases `exportFinancialTransactionsUseCase`, `getFinancialExportCountUseCase`, `validateFinancialImportUseCase`, `importFinancialTransactionsUseCase`.
  - **Rules (pure, `src/application/csvImport/`):** `detect` (separator, decimal, date format), `parseValues` (`parseAmountCents`, `parseDate`), `suggestColumns` (header words, both languages), `mapping` (`applyTarget`, `fieldStatuses`, `canContinue`), `distinctValues` (`autoMatch`, `matchType`, `matchPaid`, system category names), `buildRows` (one API row per file row, local row errors, system rows skipped). Screen models: `models/importFile.ts` (read and detect, 2 MB / 2,000 rows), `importValues.ts`, `importReview.ts`, `importWizard.ts`, `exportCsv.ts`.
  - **Export modal:** `modals/ExportModal` (own period with presets, owner chips, accounts and cards picker, format, live count debounced 300 ms; never follows the screen filters). testIDs `financial.export.*`.
  - **Import wizard:** `modals/ImportWizard` (`useImportWizardViewModel` keeps the state and the footer rules; `steps/{File,Columns,Values,Review}Step.tsx` with their `use*StepViewModel`); wide `BottomSheet size="wizard"` (1040 px on expanded) and kit `Stepper`. A category value written as a path (`Parent > Child`, also `/` and `:`) creates every missing level, parent first, reusing existing ones (`models/categoryChain.ts`). **Owner per row:** the "Belongs to" column (header `Pertence a`/`Belongs to`/`Dono`/`Owner`) is matched to Personal or a family in the `owner` value tab; empty cells take the owner of step 1. Accounts, cards and categories are matched in the owner of each row (`useImportRecords` returns the records per owner; value-map keys are `<ownerId>|<value>` and `<ownerId>|<type>|<value>`, `application/csvImport/owner.ts`) and each payload carries `owner`/`ownerId`. Records created in step 3 use the existing create use cases with defaults (`IMPORTED_CATEGORY_DEFAULTS`, `IMPORTED_CARD_DEFAULTS`). testIDs `financial.import.*` (`column.<i>`, `required.<field>`, `fixed.<field>`, `value-tab-<tab>`, `value.<tab>.<i>`, `row.<line>`, `filter-<ALL|ERRORS|DUPLICATES>`, `submit`).
  - **E2E:** the browser file chooser cannot be driven by Maestro, so the dev-only route `/e2e-csv#name=<file>&csv=<url-encoded text>` (`screens/Dev/E2eCsv`, `EXPO_PUBLIC_E2E_LOGIN=true`) leaves the file for the wizard's next pick. Flows `financial/transactions/{import-csv,import-csv-missing-column,export-csv,export-csv-empty}` (tag `spec-047`).

- **CSV import: card credits and invoice payments (spec 048):**
  - **Rules** (`src/application/csvImport`): `cardCredits.ts` (the four system categories with their fixed ids and names in both languages, `matchCreditCategory`, `creditKeyOf`, `isPaymentCategory`), the `invoice` column target (`parseInvoiceMonth` in `parseValues.ts`, header words in `suggestColumns.ts`), `rowsWithCardAndAccount` in `mapping.ts`. `buildRows` sends `invoiceMonth` on card rows, moves the account of a card + account payment row to `paidFromAccountId`, and skips (and counts) balance adjustments and invoice payments on an account without a card; only `Balance adjustment` names are system rows now.
  - **Wizard:** step 2 has the Invoice target with its caption and the "card and account are payments" note; step 3 offers the card credit categories (the select item description is the group name) for values used by card rows, auto matches them by name (`ValueEntry.cardRows`, `misusedRows`), and the create form can make a category in the value's owner or in **All** (`CreateForm.scope`, `createCategoryChain(..., "ALL")`); after "Create and use" it opens the next unmatched value (`nextUnmatchedKey`) with the last Belongs to chosen kept (`lastScope`) and the matched row blinks (`Highlight`); step 4 shows credits and payments, "paid from {{account}}" / Boleto, error params and the per-invoice summary from the dry run (`ImportValidationEntity.invoices`).
  - **Layout:** the wizard is `BottomSheet size="fluid"` (`fluidSheetSize`: window − 64 px, 1040-1440 wide, up to 960 tall; the 047 sheet below 1040 px of window), `FormColumns` becomes two panes (`leftFlex`/`rightFlex`, `leftPaneTestID`/`rightPaneTestID`, `leftScrollRef`): only the left one scrolls. Text uses `TruncatedText`.
  - **Checking rows in the review:** a check or uncheck only changes local state (spec 049; the 300 ms debounce is gone). The first dry run still runs once when the review opens; afterwards the **Refresh review** button sends only the checked rows plus `includeDuplicates` (the checked duplicates, which the API counts in the invoice math). `selectionKey` is the sorted checked lines: while it differs from the snapshot of the last successful check the review is **stale**, Import is disabled and the invoices show "Values from the last check"; a failed refresh keeps the previous values and blocks Import. `revalidationRequest` / `mergeValidation` / `selectionKey` in `models/importReview.ts`.
  - **Review blocks and subtotals (spec 049):** step 4 splits the rows into an **Account** block (account transactions, invoice payments, rows without a record) and a **Card** block (purchases, refunds, discounts, early payments), each grouped by account/card (name ascending, case/accent-insensitive; `Account not found` / `Card not found`, `Boleto`, `No account or card` last). Group/block income and expenses come only from checked rows without errors, as integer cents, per currency (BRL first, never converted). `reviewGroups`, `reviewBlockOf`, `groupKeyOf`, `currencyTotals` and `selectionKey` in `models/importReview.ts`; the View (`ReviewStep` + `useReviewStepViewModel`) also keeps the filter-independent subtotals and the per-page rows (Show more = 100). New testIDs `financial.import.group.<account|card>` / `.<index>` / `.income` / `.expenses`, `financial.import.refresh`, `financial.import.stale`. Unit tests: `importReview.test.ts` ("review groups (spec 049)") and the wizard suite.
  - **E2E:** `financial/transactions/{import-card-credits,import-card-credits-mismatch,import-card-credits-early-payments,import-csv-create-scope}` (tag `spec-048`, fixture `e2e/scripts/csv-import-credits-fixture.js`).

- **Import category tools and colors (spec 054):**
  - **Chain fix:** `createCategoryChain(..., scope, type)` matches levels by name + parent + owner + **type** and returns the `ChainCreated[]` it made (`models/categoryChain.ts`).
  - **Colors:** palette of 19 (`constants/categoryColors.ts`; slate only by hand). Pure `models/categoryColorPicker.ts` (`Financial/models`): `pickRootColor(used)` draws among the least used root colors, `toneSequence(root)` (lightness -12/+12/-22/+22/-30/+30), `childColor(parentId, tree)` (siblings share a tone, the first child gets a new tone of the root, contrast-aware), `rootColorOf`. Used by the import chain (`create` gets `iconColor`), the import create form (read-only color row, parent options show the type) and the New category modal (`autoColor`, `colorTouched`, tones row). Editing never recolors.
  - **Delete created categories:** wizard state `createdCategories` (+ `onCategoriesCreated` / `onCategoriesDeleted`, which also keep the summary counter); pure helpers in `Transactions/models/createdCategories.ts` (`descendantsOf`, `deletionPlan`, `createdList`, `unmatchCategories`); Values step trash button per created match, "Created in this import (N)" link and `steps/CreatedCategoriesDialog.tsx` (2 columns on wide, 1 stack on compact) over `deleteFinancialCategoryUseCase`; 409/other errors keep everything. `ImportRecords.categories` carry `iconColor` and `parentId`.
  - **Select all:** `bulkSelection(rows)` in `models/importReview.ts`, `onSelectionBulkChange` (one state change, one Refresh), action next to the filter chips, hidden on Errors. testIDs `financial.import.review.selectAll`, `financial.import.value.delete.<i>`, `financial.import.created.{open,dialog,delete.<id>,deleteConfirm,deleteCancel,deleteError}`, `financial.import.create.color`.
  - **E2E:** `financial/transactions/{import-csv-same-name-parent,import-csv-delete-created-category,import-review-select-all-duplicates}` (tag `spec-054`).
- **Filters modal categories and sources (spec 051):** Categories is a search (`components/CategorySearchField`: `SearchField`, `ResultsPanel` dropdown on wide / inline on compact, `OptionRow` results, `RemovableChip` with `dotColor` for the picked ones) over `categoryPicker.buildCategoryIndex` / `searchCategories` (normalized once per load, max 8, contains on name and parent name, `typeFirst` from the Transactions type filter, `coveredBy` for children of a picked parent). The view model exposes `categoryResults`, `selectedCategoryChips`, `onCategoryPick`, `onCategoryRemove`; the mobile "Escolher categorias" step is gone (`FiltersStep` = `period | root | sources`). Archived accounts and cards are not listed, except ids already in the filter applied when the modal opened. The modal uses `presentation="modal"` (scrim over the whole window) and `BottomSheet paneScroll` (fixed height, each `FormColumns` column scrolls alone).

## Spec 058 — apply color/icon to subcategories, icon catalog

- `NewCategoryModal` edit mode shows `ApplyToSubcategories` (components/) in the right column after Icon when the color or icon changed and the category has descendants. Pure model: `models/applyToSubcategories.ts` (`descendantsOf`, `buildApplyModel`: switch visibility, preview rows, payload); tones come from `subtreeColors` in `models/categoryColorPicker.ts` (054 tone rule, archived counted as used).
- Saving with a switch on calls `updateFinancialCategoryAppearanceUseCase` (`PATCH /finance/categories/:id/appearance`, all or nothing); both switches off keeps the plain `updateFinancialCategoryUseCase` (054 FR 14).
- `IconPickerSheet` searches the API catalog through `getCategoryIconsUseCase` and `hooks/useIconSearch.ts` (250 ms debounce, one cache entry per text, failures are turned into inline `BusinessError`s so they show "Try again"); the quick row keeps 12 bundled icons (`COMMON_CATEGORY_ICONS`). `src/presentation/constants/categoryIconCatalog.json` is a copy of the catalog names used only by the glyph test; refresh it with the API's `prisma/data/category-icons.json`.
- New kit tile `IconTileButton`; testIDs `financial.category-form.apply-*`, `financial.icon-picker.{search,result-<name>,empty,retry}`; flows `category-apply-to-children`, `category-icon-search`.

## Spec 059 — transaction notes

- `notes?: string` (empty = none) travels through every layer of transactions, installment plans, recurrences, projected occurrences and invoice purchases (models map `null` to `undefined`; requests send `null` to clear, absent to keep, nothing on create when empty).
- `NewTransactionModal`: `TransactionFormState.notes` (max `MAX_NOTES` 1000), `components/NotesField` renders a multiline `TextField` (new `counter` and `minLines` props, helper + `n/1000`) in the left column on wide sheets and as the last field of the right column when compact (decided by `useSheetLayout`); `recurrenceEdit.buildRecurringSave` adds `notes` to the changed fields of every scope. `InstallmentEdit` has its own notes field (`changedNotes` compares with the stored note; works in a paid invoice).
- `Transactions/components/NoteIcon`: 16 px `note-text-outline` with label `financial.transactions.hasNote`; on web `Tooltip` (now also opens on keyboard focus, drawn in the document body through a portal) shows the note clamped to 2 lines. The Transactions `FlashList` keeps its own cell container: a custom `CellRendererComponent` bypassed its layout handling (stale row positions after an invoice expands: stuck scroll, dead clicks on "Open invoice"). Used by `TransactionRow`, `CardInvoiceRow` purchases and the invoice detail.
- The search sends `q` unchanged (the API matches description, notes, category with ancestors and amount); placeholder `financial.transactions.filters.searchPlaceholder`. CSV import: `ColumnTarget "notes"` (headers notes/notas/observação), `ImportRowPayload.notes`, API codes `NOTES_TOO_LONG` / `NOTES_NOT_ALLOWED` translated in `financial.import.errors`.
- Flow `transaction-notes` (spec-059); testIDs `financial.transactionForm.notesInput`, `financial.transactions.rowNoteIcon`, `financial.transactions.rowNoteTooltip`, `financial.installmentEdit.notes`.

## Spec 061 — instant create, edit and delete (optimistic updates)

- Single create/edit/delete (account rows and non-installment card purchases), and delete of a balance adjustment close the modal/sheet at once and run in the background. Installment-plan create, recurrence create, any edit of an installment/recurrence row and every recurring delete (occurrence in any scope, or the whole series) keep the blocking mutations (a recurring delete can need the paid-occurrences confirmation, spec 034 FR 31, which only the API answer reveals, so it must show on the first try) (`isBlocking` in `useNewTransactionViewModel`: primary button "Saving", Save-and-new/Delete blocked, `onClose` ignored, form `pointerEvents="none"`).
- `Transactions/pending/`: `pendingChanges.ts` (module-level store of `PendingChange`/`PendingFailure`, `newPendingId`, retry draft), `runPendingChange.ts` (registers the change, runs the use case, patches the saved row into the cached month lists, removes the change, then refreshes only what the write moves; queues a failure with `retry`), `writeCache.ts` (spec 076: `scopeOfChange`, `isPatchable`, `patchMonthLists`, `invalidateAfterWrite`; series, installments and card purchases are not patched, they refetch their months/invoice month), `usePendingChanges.ts` (`useSyncExternalStore` hooks), `openTransactionModal.ts` (route push used by "Try again"), `ErrorToastHost.tsx` (mounted in `app/(app)/_layout.tsx` through `@screens`, 6 s toast with "Try again", one failure after another).
- The React Query cache never holds a pending row: `useTransactionsViewModel` merges `usePendingChanges()` into the loaded rows with `models/pendingRows.ts` (`applyPendingToItems`, `applyPendingToInvoices`), using `matchesPendingFilters` (045 filters; anything undecidable is not inserted). `TransactionUIModel.pendingState` ("saving" | "deleting"), `CardInvoiceUIModel.withOverlay`. `createFinancialTransactionUseCase` now returns `{ id }` so a created row is not doubled once the refetch lands.
- UI: `PendingChip` (kit `ProgressChip` + `Spinner`) before the amount on web, under the subtitle on mobile; deleting rows use `strikethrough` (new on `Text`, `AmountText`, `ListItem`); `UpdatingTotal` dims month summary, filtered summary, day balance lines and invoice totals with a spinner "Updating" while `isTotalsUpdating`. Kit `Toast` gained `actionLabel`/`onAction`/`actionTestID`.
- "Try again": create/edit reopen the form with the typed draft (`setRetryDraft` + route param `retry`); delete reopens the transaction (its delete then goes through the blocking path); Save-and-create-another and adjustments resend directly. Limitations: the installment sheet (`edit_installment`) keeps its own blocking delete; real card purchases of a recurring series are marked "Deleting" only by id, projected ones by series.
- Flow `instant-create-delete` (spec-061); testIDs `financial.transactions.{pendingChip,totalsUpdating,errorToast,errorToastRetry}`. Network error states are unit-tested only.

## Upcoming items for the home (spec 062)

- **Data chain:** `getUpcomingItemsUseCase` (`home.get_upcoming_items_use_case`) → `financialRepository.upcoming.getUpcoming({ ownerIds, days?, limit? })` → `GET /v1/finance/upcoming?ownerId=&today=&days=&limit=`; `UpcomingModel` / `UpcomingEntity` / `UpcomingDTO` keep money in **cents** (`valueCents`). Never cached in the repository. Items are `TRANSACTION`, `INVOICE` (one per card and month, `creditCardId` + `invoiceMonth`, `purchaseCount`) or `PROJECTION` (`recurrenceId` + `occurrenceNumber`). Used only by the Home Finance section.

## Perf budgets (spec 067)

- Request budgets of the transactions screen (cold open, focus return, month switch, modals, create/edit/delete): `src/presentation/screens/Financial/Transactions/__perf__/transactions.perf.test.tsx`; one `__perf__` test per other financial screen/modal. Numbers live in `perf/budgets/financial.json`; run `yarn perf --module financial`. See `.claude/context/testing.md`.

## Month-scoped transactions (spec 075)

- **Range:** `TransactionDateRange` / `monthDateRange(monthKey)` (`TransactionQueryFilter.ts`). `getTransactions(ownerIds, range, options?)` goes through the repository, datasource and `getTransactionsUseCase` (`range` param). With a range the datasource sends `from`/`to` on both requests (account rows by date, `source=CARD` rows by the list date of their invoice) and the repository returns the entities straight from the API, never persisted. A range is always required (spec 078/077): there is no whole-history read. `options.creditCardId` reads only that card's purchases (one request, the refund sheet).
- **Consumers:** the Transactions screen list (`useTransactionsViewModel`: key `[list key, monthKey, ...ownerIds]`, `keepPreviousData`, the skeleton stays while the previous month shows as placeholder), `getMonthSummaryUseCase` (the month), `getMostUsedCategoriesUseCase` (90 days back up to 366 days ahead). The edit form takes its row from the cached month data and the description suggestions merge the cached months (`getCachedFetcherData`); a row opened from elsewhere (Home, an invoice, installment edit) is read by id (`getTransactionByIdUseCase`, spec 077); the refund sheet reads one card's purchases of the last year (`refundPurchasesRange`) and the category form asks `hasCategoryTransactionsUseCase` (two single-row reads).
- Flow `month-switch` (spec-075); perf budgets of the screen now have `maxFullHistory: 0`.

## One month request (spec 080)

`getFinancialMonthUseCase({ month, ownerIds })` reads `GET /v1/finance/month` and returns `{ items (account rows), invoices, dailyBalances, projections, summary }`. The Transactions screen caches it as one entry `financeKeys.transactions.list(month)` + the scope's owner ids joined by `,` + every owner id (`MonthData`): rows, categories, invoices, balances, projections and summary. A transaction write patches the rows of that entry (spec 076) and then refreshes it, because the totals live in it. A failing month request fails the whole screen state (no partial errors). Filtered views (spec 045) keep their own queries.

## Render budgets, row memo and month prefetch (spec 087)

- `Transactions/hooks/usePrefetchAdjacentMonths.ts` (`PREFETCH_IDLE_MS`): idle prefetch of month ±1 through `prefetchFetcherData` (`src/infrastructure/fetcher/prefetch.ts`) and `isSlowConnection` (`src/infrastructure/network/isSlowConnection.ts`); `useTransactionsViewModel` exports `monthCacheKey` (the key shared by the month query and the prefetch) and wires it.
- `Transactions/models/formatters.ts` (`getDateTimeFormat`, one formatter per locale and options); `TransactionUIModel.date`/`dateKey` are cached.
- `Transactions/components/TransactionRow` is memoized (`styles.ts` holds its per-theme styles; `onAdjustmentPress` opens the adjustment sheet); `CardInvoiceRow` and `DayBalanceLine` are memoized; `useStableCallback` (`src/presentation/hooks/useStableCallback`) gives the rows stable handlers.
- Perf: `__perf__/transactionList.bench.test.ts`, render commit scenarios in every `__perf__` test, registry field `maxCommits`.

## Favorite account (spec 094)

- `AccountEntity` / `AccountModel` / `AccountDTO` carry `isFavorite` (the API computes it for the requesting user; missing = `false`). Create/update use cases and repositories take an optional `isFavorite`; the datasource sends it only when defined.
- `domain/entities/financial/resolveFavoriteAccount(accounts, { accountIds?, currency? })`: the favorite only when it is in the given set, active, in the filter's `accountIds` (empty = no filter) and in the screen currency; otherwise `undefined` and the screen behaves as before (no notice).
- Account modal (`NewAccountModal`): "Favorite account" `Switch` (testID `financial.account-form.favorite-switch`), `AccountFormState.isFavorite`, `withArchived` (archiving turns it off and disables the switch), `NewAccountUIModel.replacedFavoriteName`. `toUpdateParams` sends `isFavorite` only when it changed and never together with archiving (the API clears it).
- Overview `BalanceBlock` is split into `models/balanceSeriesModel` (pure: muted total + primary favorite series, gaps where the account does not exist yet) and `components/BalancePointDetail` (favorite `HighlightRow`, total, "Other accounts"); the legend is a `ChartCard` legend with an icon. `useOverviewViewModel.favorite` reads the accounts through the shared `financeKeys.accounts.raw()` query (also used by the filters and forms).
- Transactions: `useTransactionsViewModel.favorite` (same shared query), `buildEntries({ favoriteId })` lists the favorite first in the expanded day (`ListEntry.balanceLine.favorite`); a collapsed day header shows the star, the favorite name and ITS balance (`day-balance-favorite-<date>`), an expanded header and the tooltip show the Total.
- Perf: `financial.overview.mount.cold` maxRequests 6 → 7 and `financial.transactions.render.mount` maxCommits 5 → 6 (the accounts list is needed to know the favorite; it is shared with the filters, so it is one request).
- E2E: `financial/accounts/favorite-account` (tags `financial`, `home`, `spec-094`).

## Favorite account on the list and the month summary (spec 094.2)

- Accounts list: `buildAccountEntries` pins the favorite (`AccountUIModel.isFavorite`, active only) first in its type section (spec 101 replaced the single "Active" section); its row has the star (`titleTrailing`), a tinted background (`highlight`) and, by breakpoint, a "Favorite" `Badge` (web/tablet) or the "Favorite · owner" subtitle (compact). The Total card is unchanged.
- Transactions: `useTransactionsViewModel` returns `summaryColumns` (favorite + muted total, or the favorite alone when it is the only active account of the scope) when `resolveFavoriteAccount` finds one and the month and the cards are loaded; otherwise `undefined` and `MonthSummary` is the single-figure card. `models/favoriteMonthSummary.ts` computes the favorite column from the month data already loaded (account rows + the invoices it pays or paid; the cards query, same key as the filter options, tells who pays an open invoice). `MonthSummary` renders `FavoriteTable` when it gets `columns`. While a filter is active the filtered summary shows instead, so the table never appears then.

## Choose the card invoice (spec 095)

- **Model:** `Financial/models/invoiceMonth.ts` gains `purchaseInvoiceOptions` and `closingDateOf`; `models/invoiceOptions.ts` `buildInvoiceOptions` returns the previous/computed/next invoice (`status` OPEN|CLOSED|FUTURE|PAID, paid neighbour `disabled`, a stored month outside the three as a `readOnly` fourth; `shiftMonths` for installment `n`, `paidMonths` from plan rows). `utils/invoiceFieldOption.ts` maps an option to the field row (copy, chips).
- **Kit:** `InvoiceField` (`@components`): select-like field, rows are `OptionRow`s in a `BottomSheet` (bottom sheet on compact, centered dialog on wide), optional hint link "Use the date's".
- **Form:** `TransactionFormState.invoiceMonth` is the manual choice (`undefined` follows the date); `changeDate`, `changeCard`, `changePayWith`, `changeOwner` (card swap) and `resetForNext` restart it; `invoiceMonthToSend` sends it on create only when it differs from the computed one and on edit only when it differs from what the API keeps (stored, or computed once date/card changed). `useNewTransactionViewModel` exposes `invoiceField`, `onInvoiceChange`, `onInvoiceReset`; hidden for Repeat and recurring rows. Installments send `firstInvoiceMonth`. testID `financial.transaction-form.invoice-field` (replaces `invoice-hint`).
- **Installment edit:** `InstallmentEditState.invoiceMonth`; options around the natural month of the row (`first + (n - 1)`) or of the 1st installment with "All" (`firstInvoiceMonth`, a structural edit that asks for the recalculation confirmation); hidden in a paid invoice; testID `financial.installmentEdit.invoice`.
- **Data:** `invoiceMonth` / `firstInvoiceMonth` travel through the four write use cases, repositories and datasources; new errors `InvoiceNotAvailable` and `RecurringFollowsDate` map the new 422s. Flow `financial/credit-cards/choose-invoice` (tags `financial`, `spec-095`).

## Projected card purchases (spec 096)

- **What:** a card EXPENSE can be created as projected ("Prevista"): it sits on the invoice apart from the effective amount until the real charge arrives. API: `projected` on create (transaction or series), `POST /finance/transactions/:id/confirm`, invoice `projectedAmount|Count|Total` (absent = nothing projected), card `projectedUsed` (the limit's `available` already subtracts it), `409` on paying with `projected[]`.
- **Data:** `projected` flows through `TransactionModel/Entity/DTO` (lean: only when true), `InvoiceModel/Entity/DTO` (`projected*`, defaulting to 0 and `projectedTotal = amountDue`), `CreditCardSummary*`/aggregate `projectedUsed`, `UpcomingItemEntity.projectedAmount`; new `confirmTransaction` datasource/repository/use case (`financial.confirm_transaction_use_case`), errors `TransactionNotProjected` and `InvoiceHasProjected` (carries the `projected` list).
- **Presentation:** `CardInvoiceUIModel` splits `purchases` (effective) from `projectedPurchases`, exposes `effectiveCents`, `projectedAmountCents`, `projectedTotalCents`, `plusProjectedCents`; modal `confirm_projected` (`Financial/ConfirmProjected`, state in `models/confirmProjectedState.ts`, params built once by `Financial/models/projectedConfirm.ts`); the invoice modal shows the effective amount, a dashed projected summary and a "Previstas" section with "Efetivar", and tapping a stored projected row opens its edit form (fix-2); the expanded invoice line of the transactions list also lists the stored projected purchases (chip "Prevista", tap to edit, "Efetivar" on the row, `scope.guard`), before the 034 `projectedItems` and after the effective purchases (fix-2); `PayInvoiceSheet` lists the blocking purchases with Efetivar / Mover / Descartar (series occurrences use `ONLY_THIS`) and keeps Pay disabled; the transaction form has the "Prevista" switch (card expense, create only; Installments off, Repeat on makes the series projected); kit `LimitBar` and the Cards screen show consumed / projected / available; Home upcoming says "inclui X previsto".
- **Not done by design:** the invoice modal has no limit bar (it would add a request to its budget of 1); the 034 projections do not carry `projected`.
- **E2E:** `financial/credit-cards/projected-invoice-and-confirm`, `projected-blocks-payment`, `projected-create` (tags `financial`, `spec-096`). testIDs: `financial.transactions.cardInvoice.stored-projected-purchase`, `.stored-projected-confirm` (fix-2).

## Confirm payment from the list (spec 097)

- **What:** the check button on an unpaid account row opens the modal route `confirm_payment` (`Financial/ConfirmPayment`, `ConfirmPaymentModal`) with value and date. `usePayTransaction().openFor(item)` stores the row in the module store `models/payRequest.ts` (`setPayRequest`/`getPayRequest`/`clearPayRequest`) and opens the modal; a reload on the modal URL finds no request and closes it.
- **Confirm:** `hooks/submitPayment.ts` queues a 061 `edit` through `runPendingChange` (`action: "pay" | "receive"`, shown by `ErrorToastHost` as "Couldn't confirm/receive ..."). The PATCH (`models/confirmPayState.ts` `buildPayParams`) always has `paid: true` and an explicit `date` (the API no longer moves it to today); `value` only when changed, plus `scope: "ONLY_THIS"` for a recurring occurrence with a changed value. "Try again" refills the store with the chosen draft and reopens the modal (`openConfirmPaymentModal`).
- **Date chips:** `dateChoices` (da transação, Hoje, Ontem, Outra data; the chip that repeats the transaction's day is hidden). "Other date" shows a `DateField` under the chips.
- testIDs: `financial.transactions.confirm-pay.{modal,value,date,date-transaction,date-today,date-yesterday,date-other,date-picker,submit,cancel}`. Flow `financial/transactions/pay-with-modal` (tags `financial`, `spec-097`); `paid-status` now confirms with "Hoje".

## Transfers between accounts (spec 098)

- **What:** a third type, "Transferência", in the new transaction modal (`Transactions/modals/NewTransactionModal/index.tsx` is now a wrapper: `TransactionForm` or `TransferForm`; a row with `transferId` opens the modal with the `transferId` param). Backend: `/v1/finance/transfers`.
- **Data:** `TransferEntity`/`TransferModel` (cents → decimal text, calendar days → ISO), datasource `financialTransferDatasource` (`createTransfer`, `updateTransfer`, `deleteTransfer`, `getTransfer`; every `422` code → `Transfer*` errors in `unprocessableError`), repository `financialRepository.transfer` (invalidates the transaction and account caches), use cases `financial.{create,update,delete,get}_transfer_use_case`. Rows carry `transferId` and `transfer` (the lookup: amounts, currencies, days, `counterpartHidden`) through `TransactionModel → TransactionEntity → TransactionDTO`; `TransactionDTO.transferCounterpartName` is joined from the accounts by the use cases that build the lists.
- **Form:** `Transactions/modals/TransferForm` (`hooks/useTransferFormViewModel.ts`, `models/transferFormState.ts`, pure rate helpers in `@utils/transferRate`). No optimistic write (061): like series and installments, the request blocks the form and the lists are marked stale; "Salvar e criar nova" keeps the type and both accounts. A series occurrence asks the scope (`ONLY_THIS` | `THIS_AND_NEXT`).
- **List:** `TransactionUIModel` (`transferSide`, `isTransferReadOnly`, `isTransferAmountPending`, `transferRate`); `TransactionRow` draws the subtitle, "fora dos totais", the rate and the "Entrada a informar" badge; the ✓ of an out/in row opens `confirm_payment`, whose default export shows `ConfirmPayment/transfer` ("Efetivar transferência", disabled until the amount in is known). The overflow menu of the canvas is the transfer form itself (edit, Efetivada switch, delete).
- **Filters / import:** `TransactionFilters.transfersOnly` → `kind=TRANSFER` (group `kind`); the import wizard maps the `Transfer ID` column (`transferId` target), recognizes the transfer category names (`application/csvImport/transfers.ts`) and shows the `TRANSFER_*` errors; the review lists the rows of a transfer one by one.
- testIDs `financial.transfer-form.*`, `financial.transactions.row-transfer`, `...row.transfer-{outside,rate,pending}`, `financial.transactions.confirm-transfer.*`. Flows `financial/transfers/*` (tags `financial`, `spec-098`).

## Investment system rows (spec 102)

Rows of the system categories `INVESTMENT_CONTRIBUTION` / `INVESTMENT_REDEMPTION` (created by an investment operation, excluded from the totals) render in the Transactions list as "Compra/Venda <asset>" with the translated category and "outside totals"; `TransactionUIModel.isInvestment` marks them, `TransactionRow` has `onInvestmentPress` (the list VM resolves the operation with `getInvestmentOperationLinkUseCase` and opens `/investments/asset/<assetId>?operation=<id>`); they are never edited or deleted as transactions (the API answers 422). See `investment.md`.

## Rows locked by an investment income (spec 107)

`TransactionEntity`/`TransactionDTO`/`TransactionModel` carry `externalLock` (`"INVESTMENT"`, omitted when null). `TransactionUIModel.isInvestmentIncome` rows show the "Income" tag (`investment.income.linkedTag`), are never offered the regular pay button (`canPay` is false) and open the investment income modals (see `investment.md`). Editing or deleting such a row through the transaction form answers `422 EXTERNALLY_LOCKED`.

## Incomes projected by an investment series (spec 115)

Projected items of `/finance/upcoming`, `/recurrences/projections` and the month carry optional `assetId` and `investmentIncomeSeriesId` when they come from an investment income series (`UpcomingItemEntity`, `ProjectedOccurrenceEntity`/`Model`/`DTO`). The Home upcoming row shows the "Income" badge (`home.upcoming.investmentIncome`) and opens the asset; `ProjectedOccurrenceDTO.toTransactionDTO` sets `externalLock: "INVESTMENT"` and `investmentAssetId` so the transactions list shows the income tag, opens the asset (`onIncomePress`) and offers no confirm check on a projection.

## Split transactions (spec 119)

- **What:** one purchase in several categories. A split is a header plus parts that are ordinary rows (`splitId`, `splitPosition`, `descriptionInherited`); the list groups the part rows of a split into ONE `SplitUIModel` entry (`ListEntry.kind = "split"`, built in `models/transactionList.ts` `groupSplits`; card parts stay inside their invoice) drawn by `components/SplitRow` (chip "Dividida · N partes", expands the parts, "Editar"/"Excluir grupo"; filtered: matching share + "de R$ total" + "outras categorias"). Backend: `/v1/finance/splits`.
- **Data:** `SplitEntity`/`SplitModel` (`{ item, lookups }` with lean parts), `TransactionModel.split` (the `lookups.splits` ref, decimal text) and `descriptionInherited`; `signedDecimalStringToCents` allows the negative "Desconto/ajuste" value (the cache `toJSON` round-trips it); datasource `financialSplitDatasource`, repository `financialRepository.split` (invalidates transactions and accounts), use cases `financial.{create,update,get,delete}_split_use_case`; 422 codes `SPLIT_*` -> `Split*` errors.
- **Form:** `Transactions/modals/SplitForm` is a sibling body of the `add_new_transaction` modal (params `splitId`, `fromId` to convert a saved transaction, `split` for a blank one). Pure `models/splitFormState.ts` (net, remaining banner math, `applyToAdjustment`/`applyToPart`, validation); `SplitPartsEditor`, `SplitRemainingBanner`. A part row opened by id hands over to its split (`replaceModal`). "Desfazer divisão" = PATCH with one part (category of the largest part).
- **Elsewhere:** Home next items show a split as one item (`splitId`, `partCount`) that opens the split form; CSV import maps the `Split group` column (`splitGroup`) and "Desconto/ajuste" (`SPLIT_ADJUSTMENT_ID`, signed amount).
- Not built here: recurring splits (the Repeat field and series scopes), the invoice month picker of a card split, the 097 confirm modal for a split (the Paid switch of the form is used).
- testIDs `financial.split-form.*`, `financial.transactions.split.*`. Flows `financial/splits/*` (tags `financial`, `spec-119`).

Spec 130: a card split reads as ONE purchase inside its invoice. The invoice payload carries `splitId`/`splitPosition`/`descriptionInherited` on the parts, a `splits` summary map and `purchaseCount` (a split counts once; credits no longer count); `CardInvoiceUIModel.entries` (`models/invoiceEntries.ts` `buildInvoiceEntries`) lists plain purchases and `InvoiceSplitUIModel` groups in invoice order (a part whose summary is missing stays a plain purchase). One component draws every split line: `components/SplitLine` (variant `list` = its own card, `invoice` = a row inside the invoice; `columns` 2 on the wide invoice sheet; adapters in `models/splitLine.ts`), used by `SplitRow` (account list), `components/InvoiceEntries` (expanded state per split) in `CardInvoiceRow` and in the invoice screen (`Invoice/views/Wide.tsx` `InvoicePurchases`). `Card` gained `padding="none"` and `variant="raised"`; the touch target is the header, so the focus ring is the card edge. A tapped part opens the split form with `{ splitId, partId }` (the form does not focus the part yet). Adjustment part on an invoice = negative amount (the payload has no `systemKey`); tags are not shown on invoice parts (the payload has none).

Spec 120: a split whose lookup has `stockPurchaseId` is owned by a stock purchase (read-only in finance): `SplitRow` shows "Ver itens da compra" (`financial.split.fromPurchase`) and opens `/stock/purchases/:id` instead of the split editor.

Spec 126: every finance category pick (new/edit transaction and recurrence, installment edit, split parts, import fixed category and "Inside" of the import create form, "Inside" of the category form, investment income) uses `CategoryTreeField`; the transactions Filters modal uses it in multiple mode (`<filtersSection>.categories-field`, picker `…-picker-*`; ticking a parent covers its descendants, shown as "Included in …" and not untickable). `toTreeNodes`/`toTreeNode` live in `src/presentation/utils/categoryTreeNodes.ts`. `CategorySearchField`, `CategoryPickerSheet`, `CategoryChips`, `categoryPicker` search model and `filterRowsByQuery` were removed.

## Activity history (spec 127)

Section "Histórico" (`FINANCIAL_SECTIONS`, `/financial/history`, after Categories) and its twin in Investments (`/investments/history`) open the shared screen `src/presentation/screens/Activity` (module preselected from the route, switchable in place). Layers: `ActivityEntity`/`ActivityRepository` (domain), `ActivityModels` + `activityApi` + `activityRepositoryImpl` (data), `getActivityUseCase`/`getActivityItemsUseCase` + `activityKeys` (application). Screen: `useActivityViewModel` (filters period/action/owner/author/debounced `q`, keyset "Carregar mais", day grouping), pure models `activityRows` (sentence, meta line, diff values, 60-day booking warning), `activityFilters`, `activityTarget` (FR 12: entity type → modal or route); views `Wide` (inline chips) and `Compact` (filter button + `BottomSheet`); modal `activity_batch` (`modals/BatchModal`, two columns on web/tablet) for the items of a batch. Copy: `activity.*` (en-US and pt-BR). Perf: `perf/budgets/activity.json` (module `activity`). E2E: `e2e/flows/financial/activity/history.yaml`.

## Month summary card: projected, compact layout and result (fix-7)

- `favoriteMonthSummary` takes `monthKey` and counts only account projections dated in the month (the month endpoint also sends the two months before it), skipping `excludeFromTotals` rows (projected transfer legs: `ProjectedOccurrenceDTO.transferSide` → `excludeFromTotals`) and projected card purchases whose group `listDate` is in the month and whose card is paid by the favorite (`paymentAccountByCardId`). The Total column keeps the backend `summary.projected*`.
- `models/monthResult.ts`: `monthResultCents` (real income − expense + projected income − projected expense) is the Result of every column and of the single-figure card (`fetchMonth` sets `summary.balance` with it); `hasProjected` drives the "with projected" caption (`summary.withProjected`, a11y `summary.resultWithProjectedA11y`). Incomes/Expenses stay real.
- `MonthSummary` renders `MonthSummary/Compact` on the `compact` breakpoint (< 768 px): fixed 92 px label column, two `flex: 1` value columns, amounts via `AmountText` with `hideSymbol`/`fit`/`fontSize`/`sign` (no symbol in cells, `summary.valuesIn` names the currency once, "To receive"/"To pay" rows hidden when 0, signs on Projected). Props live in `MonthSummary/types.ts`; test IDs are unchanged. Web and tablet keep the regular card.

## Trip link (spec 144)

`TransactionEntity`/`TransactionDTO`/`TransactionModel` carry `tripId` and `trip` (`lookups.trips`: name, color, icon); `TransactionRow` shows `TripChip` (after the tags) that opens `/travel/trip/<id>`. `TransactionQueryFilter.tripId` is sent as `tripId` on the transactions, invoices and projections reads; `TransactionFilters.tripId/tripName` (group `trip`, removable chip, trips from `useFilterOptions().trips`, select `finance.filters.trip` in the Filters modal). The five create params accept `tripId` (`createFinancialTransactionUseCase`, installment plan, recurrence, split, transfer); the forms read the modal params `tripId`/`tripName` (locked chip, never editable, never a field of the normal forms). CSV export has a last `Trip` column; the import wizard leaves it unmapped.

## Travel mode and local currency (spec 145)

- `TransactionEntity/Model/DTO` carry `estimated` and `local { originalAmount, originalCurrency, fxRate }`; `createTransaction` sends `local` (`LocalAmountInput`); `SUPPORTED_CURRENCIES` has 11 codes (investment keeps `INVESTMENT_CURRENCIES`), `minorUnitDigits` (JPY/CLP have none) feeds `formatAmount`/`formatPlainAmount` and `money.ts` (`minorToDecimalString`, `decimalStringToMinor`); the rest of the finance screens still assume 2 decimals.
- New transaction form: `NewTransactionModal/hooks/useTripFieldViewModel` (travel mode default trip, clear/restore, picker, local-currency block, rate of the day through `getFxRateUseCase`, `payload` for the API); components `Transactions/components/TripField` and `LocalCurrencyBlock`; pure `Transactions/models/localAmount` (`normalizeRate`, `computeLocalValue`, `amountDifference`, `effectiveRate`, `rateText`). The BRL value is read only while the block is filled; an estimated row's value is read only in the edit form.
- `Layout/components/TravelModeBanner` (transactions section only): "Open trip" and "Turn off" (turns every active trip off). `TransactionRow` shows the estimated badge, "€ × rate" and a confirm action; modal `ConfirmAmount` (`confirm_transaction_amount`, params from the URL) confirms the real BRL amount.

- Spec 147: `TravelModeBanner` also shows `Today: R$ X left|over` (badge `finance.banner.travelModeToday`, tone by state) when exactly one trip has the travel mode on and an allowance today (`GET /travel/trips/:id/day?summary=true`, key `travelKeys.day(id, true)`, refreshed by `invalidateAfterWrite`).

- Spec 160: rows locked by a trip settlement (`externalLock: "TRIP_SETTLEMENT"`, system category `TRIP_SETTLEMENT_IN|OUT`, outside every total) are read only: `TransactionUIModel.isTripSettlement`, the row shows "Trip settlement · <account>" and "Edit in the trip" (`onSettlementPress` opens `/travel/trip/<id>/split?tab=settlements`), no pay button.

- Spec 163: `ConfirmAmount` has an IOF % field; with IOF the request sends `value = base + IOF` and `iofAmount`, and the API stores the IOF apart (`TransactionItem.iofAmount`).

## Finance inbox (spec 165)

Data layer (F1), Home group and record modal prefill (F2) and the `/financial/inbox` screen (F3) of the "To record" (Para lançar) inbox.

- **Domain:** `FinancialInboxItemEntity` (`FinanceInboxKind` `EXPENSE|INCOME`, `FinanceInboxSource` `API|REINVESTMENT`, `FinanceInboxStatus`), `FinancialInboxListEntity`; `FinancialInboxRepository` (`financialRepository.inbox`): `getItems({ ownerIds })`, `getCount({ ownerIds })`, `discardItem(id)`, `restoreItem(id)`; errors `InboxItemNotOpen` (409 `INBOX_ITEM_NOT_OPEN`).
- **Data:** `FinancialInboxModel` (cents kept, calendar `date` → ISO instant, nullables, `listFromJSON`/`countFromJSON`), datasource `financialInboxDatasource` (`inbox/api/{getItems,getCount,discardItem,restoreItem}.ts`):
  - `GET /v1/finance/inbox?ownerId=` → `{ items, count }` (repeated `ownerId`; empty owner list does not call the API);
  - `GET /v1/finance/inbox/count?ownerId=` → `{ count }`;
  - `POST /v1/finance/inbox/:id/discard` → item (409 `INBOX_ITEM_NOT_OPEN` → `InboxItemNotOpen`; 422 archived family → `FamilyArchived`; 404 → `FinancialNotFound`);
  - `POST /v1/finance/inbox/:id/restore` → item (409 stays generic).
    Inbox reads are not persisted; React Query caches them. `GET /api/v1/finance/inbox` and `/count` answer an ETag (`@InboxEtag`, separate inbox version); the datasource uses plain `api.get` like the other finance lists.
- **Application:** DTOs `InboxItemDTO`/`InboxListDTO`; use cases `getFinancialInboxItemsUseCase({ ownerIds })` (→ `InboxListDTO`), `getFinancialInboxCountUseCase({ ownerIds })` (→ number), `discardFinancialInboxItemUseCase({ id })`, `restoreFinancialInboxItemUseCase({ id })` (→ `InboxItemDTO`); keys `financeKeys.inbox.all()/list()/count()`; `financeKeys.inbox` is part of `invalidationRoots()` (so `invalidateFinanceData` refreshes it) and of `writeCache.invalidateAfterWrite` (transaction writes, including the create that records an item). `invalidateInbox()` (`Financial/hooks/invalidateInbox.ts`) invalidates the inbox queries after discard/restore.
- **Record:** `createFinancialTransactionUseCase` / repository / datasource accept optional `inboxItemId`, sent in `POST /api/v1/finance/transactions`; a 409 body with `code: "INBOX_ITEM_NOT_OPEN"` maps to `InboxItemNotOpen`. `getFinancialErrorMessageKey` maps `InboxItemNotOpen` to `financial.inbox.notOpen`.
- **F2 (Home group, prefill modal, menu badge):** `pending/openTransactionModal` exports `inboxRecordParams(item)`, `openInboxRecordModal(item)` and the banner source markers (`INBOX_SOURCE_REINVESTMENT`, `INBOX_SOURCE_AUTOMATION`); the params are `inboxItemId`, `inboxSource`, `ownerId`, `type`, `description`, `amount` (cents string), `date` (ISO), `categoryId`, `accountId` or `creditCardId`. `NewTransactionModal` reads them in `useNewTransactionViewModel` and builds the initial form through the pure `inboxInitialState` (`transactionFormState.ts`): owner/type/amount/date/description, valid category for owner/type, active account or card (card opens Card mode, only for expenses); every field stays editable. The banner is a warning `Callout` (`transactionFormTestIds.inboxBanner`, `financial.inbox.fromBanner`, source = token name / source text / translated reinvestment or automation), the save label is `financial.inbox.record`, "Save and new" is hidden and installments/repeat/projected are hidden. Saving with `inboxItemId` is blocking (not `runPendingChange`): `createFinancialTransactionUseCase` receives `inboxItemId`, on success `invalidateInbox()` + `invalidateAfterWrite` and close; `InboxItemNotOpen` shows `financial.inbox.notOpen`, closes, and refreshes inbox/Home/transactions (`invalidateAfterWrite` with `refetch: true`); other errors keep the modal open and the next save still sends `inboxItemId`; closing without saving mutates nothing. Transactions screen unchanged.
- **Menu badge:** `FINANCIAL_SECTIONS` gains `inbox` (icon `tray-arrow-down`, label `financial.sections.inbox`, path `/financial/inbox`, testID `navigation-rail-financial-inbox`, after transactions); `getFinancialSection` maps `/financial/inbox` to `inbox`. `Financial/hooks/useFinancialInboxCount` reads `getFinancialInboxCountUseCase` for every readable owner under `financeKeys.inbox.count(ownersKey)` (shared suffix of `invalidateInbox`). `useAppTabBarViewModel` passes the count (hidden at 0) to the inbox child, the collapsed Finances rail item and the bottom-tab item; kit `NavigationRail`/`TabBar` render a warning `Badge` (`<testID>-badge`). Section picker keeps no badge (no extra request).
- **i18n:** `financial.inbox.*` (spec table + pill, action sheet, group hint, empty state, summary card, iPhone card, missing-FX plurals, errors) and `financial.sections.inbox` in both locales.

### F3 — Inbox screen `/financial/inbox` (spec 165)

- **Route:** `app/(app)/(tabs)/financial/inbox.tsx` (`export { default } from "@screens/Financial/Inbox"`), `Stack.Screen name="inbox"` in `Financial/Layout`, barrel export `FinancialInbox` in `screens/index.tsx`. `useFinancialLayoutViewModel` gives the section the wider column on every breakpoint (`models/inboxWidth.ts`: 70% of the window with a 960 px floor, never past the rail) so the two columns fit; the section picker title comes from `FINANCIAL_SECTIONS`.
- **Screen (`screens/Financial/Inbox/`):** `index.tsx` runs `useInboxViewModel()` once and `AdaptiveLayout` picks `views/Wide.tsx` (two columns: list left, summary + iPhone cards right, 340 px) or `views/Compact.tsx` (one column, list first, cards below); both are a `ScrollView` with `RefreshControl` and the `InboxToast` overlay. Shared dumb components in `components/`: `InboxBody` (loading skeletons, `ErrorState` with retry and `financial.inbox.loadError`, empty `EmptyState` "Nothing to record" with the Integrations action, or the two layouts), `InboxGroups` (card per group with overline title), `InboxItemRow` (`ListItem` wide / stacked row compact with icon by kind, description, `date · detail`, source `Badge`, missing-FX caption, `AmountText` colored by kind, Record and Discard; hidden for an archived owner), `InboxSidebar` (summary card title/`N items`/out/in/note with `AmountText` tones; iPhone card `Callout` with the `/integrations` action), `InboxToast` (same 5 s Undo toast contract as the Home group). Reads the `Top` title from the Layout `ScreenHeader`; shows `financial.inbox.screenSubtitle` inside.
- **Model (`models/InboxUIModel.ts`):** `InboxItemUIModel` (amount, kind tone/type, `chipKey`/`chipText` — Reinvestment / token name, else Automation —, date text, `detailText` = suggested card title / account name / raw `sourceText`, `subtitle`, missing FX count, `readOnly` for archived owner) and `InboxUIModel` (groups: `reinvestment` with `titleKey` first, then API items grouped by local date ascending with a localized group title; `count`, `outTotal`/`inTotal` sums by kind in BRL, `isEmpty`, `readOnly` when any item is from an archived family, `currency` BRL).
- **ViewModel (`hooks/useInboxViewModel.ts`):** `useOwners()` → all readable owner ids (archived families included, rendered read-only); queries `financeKeys.inbox.list(ownersKey)` (`getFinancialInboxItemsUseCase`), `financeKeys.accounts.raw(ownersKey)` and `financeKeys.creditCards.raw(ownersKey)` (to resolve suggested card/account names, failures fall back to `sourceText`). Focus effect `refetchStaleFetcherData` on owners/inbox/accounts/creditCards so returning from the record modal updates the list; `onRefresh` refetches all; `onRetry` retries the failed owner/inbox query; `onRecord` calls `openInboxRecordModal(item, "/financial/inbox")` (the record modal opens over the inbox screen, so closing returns to it; `openInboxRecordModal` gained an optional base defaulting to `/financial/transaction`); `onDiscard` calls `discardFinancialInboxItemUseCase`, `invalidateInbox()` and shows the 5 s `financial.inbox.discarded` Undo toast; `onUndo` calls `restoreFinancialInboxItemUseCase`, invalidates and shows `financial.inbox.restored` (any restore error refreshes and shows the error toast; discard 409 `InboxItemNotOpen` refreshes and shows `financial.inbox.notOpen`); archived-owner items are refused. `onIntegrationsPress` pushes `/integrations` (F5 route). Read-only items hide Record/Discard and the screen shows `ReadOnlyNotice` (`financial.inbox.readOnly`) when any shown item is from an archived family.
- **testIDs (`Inbox/testIds.ts`):** `financial.inbox.screen`, `financial.inbox.group.<key>`, `financial.inbox.screen.item.<id>` (+ `.record`, `.discard`, `.chip`, `.missing-fx`; namespaced apart from the Home group's `financial.inbox.item.<id>` so both mounted tabs stay unambiguous), `financial.inbox.empty` (+ `-action` from `StateBlock`), `financial.inbox.error`, `financial.inbox.loading`/`skeleton`, `financial.inbox.readonly-notice`, `financial.inbox.summary` (+ `-count|-out|-in`), `financial.inbox.iphone`/`-action`, `financial.inbox.toast`, `financial.inbox.toast-undo`.
- **Perf:** `perf/budgets/financial.json` adds `financial.inbox.mount.cold` (route `app/(app)/(tabs)/financial/inbox.tsx`, 4 requests: `/user/me` then inbox + accounts + cards in parallel, depth 2) and `financial.inbox.render.mount`; `tests/perf/respond.ts` already answers the inbox endpoints with the empty `inboxList` fixture and accounts/cards fall back to the default empty list.
- **i18n:** reuses F1 `financial.inbox.*` keys (`screenSubtitle`, `source.*`, `summary.*`, `iphone.*`, `empty*`, `readOnly`, `loadError`, `record`, `discard`, `discarded`, `restored`, `undo`, `missingFx_one|_other`); no new keys.
- **E2E (spec 165):** flows `financial/inbox/record-from-home` (API token + external create through the new setup helpers `e2e/scripts/setup/create-api-token.js` and `create-inbox-item.js`/their subflows; Home group shows the item and its amount, Record opens the modal with banner and prefilled description/amount and the Record label, the transaction is saved, the item leaves the group, badge and screen empty state, and Transactions has no inbox strip), `financial/inbox/discard-and-undo` (Home discard + Undo toast, the inbox screen discard + Undo, the final discard shows `financial.inbox.empty` and `-action` opens `/integrations`), and `config/integrations/create-and-revoke-token`. Tags `financial`, `home`, `spec-165` (the config flow `config`, `spec-165`).

## "To record" items in balances, lists and totals (spec 166)

Open inbox items count as projected values everywhere the API says so (`GET /finance/accounts|daily-balances|month|dashboard/*|credit-cards/*`); the frontend only shows them and offers the switch.

- **Switch "Include To record" (FR 19):** `@infrastructure/storage` `financePreferences` (`getIncludeInbox|setIncludeInbox|subscribeIncludeInbox`, key `@finance_include_inbox`, default on, per device). The data layer adds `includeInbox=false` to every projected read through `withInboxFlag` (`data/datasource/data/financial/inboxQuery.ts`: accounts, daily balances, month, dashboard summary/series/totals, invoice and invoices list, overview). `useIncludeInbox()` (`Financial/hooks`) reads and sets it and marks every finance query stale. The account repository cache (`CACHE_FINANCIAL_ACCOUNT_DATA` now `_v3`) stores `{ accounts, includeInbox }` and reads again when the switch differs; discard/restore drop it. `invalidateInbox()` now invalidates every finance query (items are projected numbers). The switch lives in the Filters modal (list and Overview, `financial.filters.includeInbox`); the list shows the chip `financial.transactions.filters.chip.noInbox` (group `inbox`, removing it turns the switch on).
- **Models (cents):** `AccountModel/Entity/DTO.inboxAmount|inboxCount`, `InvoiceModel/InvoiceEntity/InvoiceDTO.inboxAmount|inboxCount`, `CreditCardSummary*.inboxAmount|inboxCount` and `aggregate`, `CardInvoiceModel/Entity/DTO.inbox` (items of the invoice), `DailyBalance` day `inboxCents`, `FinanceMonthModel/Entity/DTO.inbox` (items of the month, 165 item shape) and summary `inboxCount|inboxExpense|inboxIncome`, `DashboardSummaryEntity.inbox`, `CategoryTotalEntity.categoryId: null` + `inbox`, `ApiTokenEntity.defaultAccountId|defaultCreditCardId`, `updateApiTokenUseCase` (`PATCH /v1/api-tokens/:id`).
- **Transactions list (FR 15-18):** `buildEntries` takes `options.inbox` (`InboxRowUIModel[]`) and adds entries `kind: "inbox"` on the effective day (past dates sit on today, they never move the net of the day); `models/inboxRows.visibleInboxItems` applies scope, type and, with a filter on, account/card, origin, category (exact id), text (accents ignored) and hides items for paid/tag/trip/transfer filters. `components/InboxRow` (dashed warning ring, pill `financial.inbox.pill`, `financial.transactions.inboxRow.<id>`) opens the item menu: `Menu` popover on wide, `BottomSheet` on compact (Record → `openInboxRecordModal`, Discard → use case + 5 s Undo toast, read-only for an archived family).
- **Share line (FR 20):** `Financial/components/InboxShareLine` ("includes − R$ x to record", amber, tap opens `/financial/inbox`, hidden at 0, `financial.inboxShare.<place>`): `home` (Home balance card from the day lines, plus `home.finance.withoutDestination` for open items with no account or card, derived from the inbox list), `account` (accounts list), `monthToPay|monthToReceive` (month summary, both layouts), `invoice` (invoice projected card), `cardLimit` (cards aggregate), dashboard tiles (`StatTile` extra text `financial.inboxShare.dashboard{Income,Expense}`).
- **Invoice:** the dashed projected card counts the items, a "To record (N)" section lists them (`financial.invoice.inbox`) and the payment sheet shows `financial.invoice.inboxNotice` (`financial.invoice.pay-inbox-notice`), never blocking.
- **Dashboard:** the categories block shows the bucket "To record without category" (amber pill name, id `__inbox__`) that opens the inbox screen.
- **Integrations:** the create-token modal gains the default account or card select (`config.integrations.form.defaultDestination`, active accounts and cards of the chosen owner); perf budget `configs.tokenCreate.mount.cold` rises to 3 requests (accounts and cards of the owner).
- **i18n:** `financial.inbox.{includes,menuA11y,uncategorized,withoutDestination}`, `financial.invoice.{inboxLine,inboxNotice,recordedLine}`, `financial.transactions.filters.includeInbox`, `...chip.noInbox`, `configurations.integrations.defaultDestination[None]`, and the summary note of the inbox screen now says items count as projected.
- **E2E (spec 166):** `financial/inbox/balances-with-inbox` (item row and share lines, switch off hides them), tags `financial`, `spec-166`.

## Financings (spec 167)

Screens `Financial/Financing` (list: Ativos | Quitados, tiles, cards) and `Financial/FinancingDetail` (tiles, projected schedule, "Se eu amortizar" simulator, "Pagamentos feitos" with undo and unlink); modals `FinancingFormModal` (`financing_form`, live SAC preview) and `FinancingActionsModal` (`financing_actions`: Amortizar | Ajustar saldo devedor | Mudar parcela). Layers: `FinancingEntity`, `FinancialFinancingRepository`, `FinancingModel`, API datasource `financings/api.ts`, 13 use cases `*FinancialFinancing*`, query keys `financeKeys.financings`. FINANCING inbox items show in the date groups with the Financing chip; the record form shows `FinancingPanel` (`financial.transaction.financingPanel`); payment rows draw `FinancingChip`. Not built: a separate mobile layout (the views wrap), the artifact's mobile bottom-sheet preview toggle.

### Fixed installment and category picker (spec 171)

- Term kind: `FinancingEntity` carries `termKind` (`SAC` | `FIXED_INSTALLMENT`), `installmentAmount`, `belowMinimum`, `minimumInstallment`; the preview adds `amortizationFirst`, `amortizationNextToLast`, `sacComparison`; the simulation adds `installmentAmount` (and an optional `nextAmortization`); history items add `PAYMENT_CHANGE` with `installmentAmount` and `previous`. `changeTerm` takes exactly one of `installments | monthlyAmortization | installmentAmount` (`ChangeTermParams`); `FinancingRefused` adds `FINANCING_INSTALLMENT_TOO_LOW`.
- `FinancingFormModal`: three term options (`SegmentedControl`, chips on a compact width) `financial.financing.form.term.<installments|amortization|amount>`, `installmentAmount` field with the minimum error (preview `belowMinimum` disables Save), fixed preview (tiles, 4+2 rows with Amortiz., green SAC comparison) and, on a compact width, the preview collapsed behind `previewToggle`. Category field is `CategoryTreeField` (`financial.financing.form.category`): nodes via `toTreeNodes` of the owner's active EXPENSE categories (the selected archived one stays), most used from the transaction modal's source (`getMostUsedFinancialCategoriesUseCase`), `onCreate(name)` calls the category use case and selects the new id once the list refreshes, the picker search starts with "Financiamento"/"Financing" while the owner has none (`initialQuery`, `closeOnCreate` on the kit components). The "Criar 'Financiamento'" button is gone.
- `FinancingActionsModal`: tab "Mudar parcela" with "Definir por" (`financial.financing.actions.term.kind.<installments|amortization|amount>`); the amount option reads its "Depois desta mudança" from the preview endpoint called with the financing's balance today and the next month; amortize labels and default (`REDUCE_TERM`) per kind; header "Parcela fixa ... faltam N meses".
- `FinancingCard` ("Parcela fixa", "Amortização deste mês ... subindo todo mês"), `FinancingDetail` (tile "Parcela fixa · mês", last installment under "Faltam", `PAYMENT_CHANGE` history row with Desfazer, `financial.financing.detail.belowMinimum` banner), `FinancingPanel` (FR 9 texts via `fixedRecordText` in `financingFormat.ts`).
- Shared kit: `AmountInput` got `helper`; `CategoryTreePicker`/`CategoryTreeField` got `initialQuery` (and `closeOnCreate` on the field); test helper `hasTextContaining`.
- E2E: `e2e/flows/financial/financing/financing-fixed-installment.yaml` (`spec-171`).

## Goals (spec 168)

Screens `Financial/Goals` (list: Ativos | Arquivados, three tiles, goal cards with the state pill and the month line, the trip goals of spec 161 read-only, "Arquivar" on a done card, "Mudar prazo" on an overdue one, short archived cards with "Reativar"), `Financial/GoalDetail` (header, four tiles, "Item do mês" with Lançar | Pular este mês and Desfazer, "Onde o dinheiro fica" with the overlap warning and "Definir limite", panel "Mês a mês" | "Plano até o prazo"); modal `GoalFormModal` (`goal_form`, `?id` to edit, `?focus=deadline` for "Mudar prazo": two columns with the live "Prévia do plano" (`POST /goals/preview`, debounced) on web/tablet, `views/Compact.tsx` bottom sheet with the sources as rows opening a small sheet and the preview collapsed on mobile). Layers: `GoalEntity` (+ `GoalItemPanelEntity`), `GoalRefused`, `FinancialGoalRepository`, `GoalModel`, API datasource `goals/api.ts`, six use cases `*FinancialGoal*`, query keys `financeKeys.goals` (in `invalidationRoots`). The inbox item carries `goalId`, `toAccountId`, `assetId` and the `goal` panel; transfer and investment-operation creates send `inboxItemId`.

- **Record flow (FR 16):** `openInboxRecordModal` branches on `source === "GOAL"` through `Goals/models/goalRecord.ts` (`goalRecordTarget`, `buildGoalTarget`): `TRANSFER` opens `add_new_transaction` (the entry swaps to `TransferForm` when `goalContext` is present) and `CONTRIBUTION` opens `investment_operation`, with the params `goalContext` (the panel as JSON), `goalAmount`, `goalDate`, `goalDescription`, `goalFromAccountId`, `goalToAccountId`, `inboxItemId`, `ownerId`. Both modals show `GoalDestinationToggle` ("Guardar em", testIDs `financial.transaction.goalDestination.<sourceId>`; another account stays in the transfer form, another kind uses `replaceModal` keeping amount and date) and `GoalPanel` (`financial.transaction.goalPanel`, `.effect`, `.chip.<cents>`) in the right column; the goal record has no "Save and new" and the transfer form hides the type control. The operation form takes the gross from quantity x unit price (a chip sets quantity 1 or prices the typed quantity).
- **Inbox:** GOAL items wear the goal icon and color, the chip "Objetivo", the line `{date} · {origin} → {destination}`, "Pular este mês" instead of "Descartar" (Inbox screen, Home group, Transactions row menu), and stay out of the in/out totals.
- **Not built:** a "..." overflow menu on the detail (Editar, Arquivar and Excluir are buttons), the artifact's two bars per month (one bar with a mark for the month amount), the icon and color as one button (the groups are inline), the calculated fixed-income record (it uses the same BUY form), the form scroll/focus on the sources for "Definir limite" (it only opens the form), a separate mobile list/detail layout (the cards and blocks wrap).
- **E2E (spec 168):** `financial/goals/goal-create`, `goal-record-transfer`, `goal-skip-undo`, `goal-overlap` (tags `financial`, `spec-168`; setup `scripts/setup/create-goal.js`, `scripts/goal-deadline.js`, subflows `setup/create-goal`, `financial/open-goals`).

## Inbox: next 12 months (spec 172)

The "To record" items of the 12 months after the current one, computed by the API (never stored), shown per origin, in a modal, as rows in future months and as projected values (the 166 switch covers them).

- **Domain/data:** `FinancialInboxUpcomingEntity` (items, origins, totals, `fxMissingCount`), `FinancialInboxUpcomingModel` (`fromJSON`, `empty`, `originsFromJSON`), datasource `inbox/api/getUpcoming.ts` (`GET /v1/finance/inbox/upcoming?ownerId=&months=&source=&originId=&locale=`; empty owners = empty result, no request); `FinancialInboxItemEntity` gains `upcoming`, `key`, `originId` (an upcoming row has no `id`: `id` = `key`); `FinancialInboxListEntity.upcomingOrigins`; `getFinanceMonth` sends `locale`.
- **Application:** `InboxUpcomingDTO`, `InboxListDTO.upcomingOrigins`, `InboxItemDTO.isUpcoming`, use case `getFinancialInboxUpcomingUseCase`, key `financeKeys.inbox.upcoming(ownersKey, languageTag)`.
- **Presentation:** `Financial/components/{UpcomingLine,InboxOriginCard}` (origin card + "+N upcoming" line), `Financial/Inbox/models/{originLine,UpcomingUIModel}` (+ `InboxUIModel.cards`: one card per financing/goal/reinvestment, open items first, upcoming-only cards after, API groups last), `Inbox/components/{InboxHeader,UpcomingPanel}` (header button + sidebar panel), modal route `inbox_upcoming` (`Inbox/modals/UpcomingInboxModal`, params `source`, `originId`; Wide dialog with summary column, Compact sheet), `Financial/hooks/{useUpcomingInbox,useOriginUpcomingLine}`, `Financial/utils/{upcomingFormat,upcomingOrigin,inboxOrigins,useUpcomingColors}`, Home group lines and upcoming-only dashed cards, financing/goal detail line, `Transactions/components/UpcomingRow` (tap opens the origin; `visibleInboxItems` keeps transfers for "transfers only" and follows `toAccountId`).
- **Tones:** financing = accent, goal = income, reinvestment = warning (existing theme tones).
- **Perf:** `financial.upcomingInbox.mount.cold` / `render.mount` + `__perf__/upcomingInbox.perf.test.tsx`; the inbox screen reads the upcoming route only when the list has origins; the financing and goal details add one inbox-list read.
- **Fix 16:** the "Next 12 months" modal is a fixed 1040x820 dialog (`BottomSheet` `size="form"` + `paneScroll` + `wideHeight`/`wideMaxWidth`); the month list scrolls on its own (`listScroll` flex 1, minHeight 0) while the header, chips and the 340 px summary column stay fixed; `UpcomingBars` takes `height`/`gap` (modal 120/5, sidebar `UpcomingPanel` 84/4; ids `<summary>-bars-<YYYY-MM>[-<tone>]`, `financial.inbox.upcomingPanel-bars-...`); the inbox "Resumo" `InboxUIModel.outTotal` also sums GOAL items (`inTotal` stays income only). E2E `financial/inbox/upcoming-modal-scroll-and-chart` (tags `financial`, `spec-fix-16`).
- **E2E (spec 172):** `financial/inbox/upcoming-origin-and-modal`, `upcoming-next-after-record`, `upcoming-transactions-switch` (tags `financial`, `spec-172`).
- **Not built:** the month cache key does not include the language (a language change refreshes upcoming descriptions on the next fetch).

## Routine link (spec 187)

`TransactionEntity`/`TransactionDTO`/`TransactionModel` carry `routineId`, `routineTaskId` and the chip data `routine` (`lookups.routines`: name, color, icon) and `routineTask` (`lookups.routineTasks`: name); both are absent for a row with no routine or a routine the caller cannot read, and the cache `toJSON` round-trips them. No create or update body has a routine field (linking is done from the routine). A finance transaction write also marks `routineKeys.expensesAll()` stale (`financeKeys.invalidationRoots()`), and a routine or task rename, delete or archive refreshes the transaction lists (`invalidateRoutines({ finance: true })`). Strings `financial.transactions.routine.*`, ids `finance.transaction.routineChip.<rowId>` and `finance.transactionDetail.routine`; `RoutineRowChip` (a `RoutineChip` "Routine: <name>") sits after `TripChip` in `TransactionRow` and opens `/routines/detail/<id>?tab=expenses&month=YYYY-MM` (the month of the row); the edit modal (`add_new_transaction` in edit mode, there is no separate detail screen) shows a read-only pressable `RoutineDetailLine` where `TripLockedChip` lives. No field on any form or filter; the chip data rides the existing finance reads (no new request). E2E: `financial/routine-expenses-chip` (tags `finance`, `routines`, `spec-187`).

## Series a routine task drives (spec 188)

`TransactionEntity`/`TransactionDTO`/`TransactionModel` and the projected occurrence (`ProjectedOccurrenceModel/Entity/DTO`, carried to the transaction DTO of a projected row) gain `routineManaged` (only `true` is sent and kept in the cache `toJSON`), `routineId` and `routineTaskId` on projections. `SeriesManagedByRoutine { routineId, taskId }` is the `422 SERIES_MANAGED_BY_ROUTINE` of any series-wide write (`financialApiError` reads `routineId` and `taskId` at the top of the body; `getFinancialErrorMessageKey` says `financial.transactions.scopeManagedHint`). In the transaction modal (`NewTransactionModal`) a managed row shows `components/ManagedByRoutineCard` (`financial.transactions.managedByRoutine` with the routine name, the hint `scopeManagedHint`, "Edit in the routine" opening `routines_task_form` with `routineId` and the task id, and on the open (projected) occurrence "Skip in the routine" opening `/routines/today?date=<day>&task=<taskId>`), the scope radio dims "This and the next ones" and "All" (the artboard's dimmed rows; the plan said hide them), the open occurrence has no Delete button, and the delete sheet (`RecurrenceDeleteSheet`) offers only "Only this one". `useNewTransactionViewModel.managed` also appears after a `SeriesManagedByRoutine` error; the routine name comes from the row lookups or one `useRoutineQuery`. Ids `financial.transactions.managedByRoutine|editInRoutine|skipInRoutine`. The routine chip on projected managed occurrences is not built (no routine name in the projections). E2E: `routines/routine-expense-plan-edit-scope` and `-set` (tags `routines`, `finance`, `spec-188`).
