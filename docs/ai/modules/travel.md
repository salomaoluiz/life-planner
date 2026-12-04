# Travel module (spec 143)

Trips of a user or a family with destinations, dates, status, travelers and an optional destination currency.

- Domain: `src/domain/entities/travel/TripEntities.ts` (`Trip`, `TripStatus`, `TripGroup`, travelers), `Countries.ts` (249 countries, names in both languages, currency), `domain/repositories/travel`, error `TripRefused`.
- Data: `data/models/travel/TripModel.ts`, `data/datasource/data/travel/api/travelApi.ts` (+ `travelApiError.ts`), `data/repositories/repos/travel`.
- Application: use cases `getTripsUseCase`, `getTripUseCase`, `createTripUseCase`, `updateTripUseCase`, `deleteTripUseCase`, `getTripGuestSuggestionsUseCase`; keys `travelKeys`.
- Presentation (`src/presentation/screens/Travel`): `Layout` (stack, `TRAVEL_SECTIONS`, `SectionHeader`), `Trips` (list: In progress cards, Upcoming grid, Past timeline by year, cancelled toggle, load more), `Detail` (header, suggestion banner, status and overflow menus, travelers, countdown), `Modals/TripFormModal` (two columns on web, one on the phone; destinations with up/down, currency suggestion, member chips and guests with suggestions, icon picker), `models` (`tripDates`, `TripUIModel`, `countries`, `suggestionDismissal`, `tripForm`).
- "Not now" on a status suggestion is stored on the device only (`@travel_suggestion_dismissed:<trip>:<status>`).
- Tests: Jest per layer, `__perf__` per screen, E2E `e2e/flows/travel/*` (tags `travel`, `spec-143`).

## Trip expenses (spec 144)

- Domain: `TripExpenseEntities.ts` (`TripExpense`, `TripExpensesPage` with totals per currency, `TripLinkCandidate`, `TripGroupType`, `TripUnlinkScope`); `Trip.linkedCount` (detail only). Data: `TripExpenseModel`, four more `travelApi` calls (`getTripExpenses`, `getTripLinkCandidates`, `linkTripRows`, `unlinkTripRow`), `TripRefused` also maps `TRIP_LINK_NOT_ALLOWED` and the 409 `TRIP_LINK_CONFLICT`. Use cases `getTripExpensesUseCase`, `getTripLinkCandidatesUseCase`, `linkTripRowsUseCase`, `unlinkTripRowUseCase`; keys `travelKeys.expenses|candidates|allExpenses|filterTrips`.
- `Detail/components/ExpensesSection` (+ `useTripExpensesViewModel`): totals per currency, rows by day (30 per page, "Load more"), "Bring existing", "+ Add expense" (opens the finance modal `add_new_transaction` with `tripId`/`tripName`, the form shows `TripLockedChip` and every new row carries the trip), row menu "Open in Finances" / "Remove from trip" (scope sheet for a plan or series row). A finance write invalidates `travelKeys.allExpenses()` through `invalidateAfterWrite`.
- Modal `travel_bring_existing` (`Modals/BringExistingModal`): filters (search, period, source) next to the selectable groups; one request links them all.
- Delete-trip confirmation adds the linked count; moving a personal trip with links to a family says the members will see them. Not built: the mobile "first 3 + See all" screen (the list is the same everywhere), the create menu of six kinds (the finance modal offers the kinds itself).
