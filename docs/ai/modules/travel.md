# Travel module (spec 143)

Trips of a user or a family with destinations, dates, status, travelers and an optional destination currency.

- Domain: `src/domain/entities/travel/TripEntities.ts` (`Trip`, `TripStatus`, `TripGroup`, travelers), `Countries.ts` (249 countries, names in both languages, currency), `domain/repositories/travel`, error `TripRefused`.
- Data: `data/models/travel/TripModel.ts`, `data/datasource/data/travel/api/travelApi.ts` (+ `travelApiError.ts`), `data/repositories/repos/travel`.
- Application: use cases `getTripsUseCase`, `getTripUseCase`, `createTripUseCase`, `updateTripUseCase`, `deleteTripUseCase`, `getTripGuestSuggestionsUseCase`; keys `travelKeys`.
- Presentation (`src/presentation/screens/Travel`): `Layout` (stack, `TRAVEL_SECTIONS`, `SectionHeader`), `Trips` (list: In progress cards, Upcoming grid, Past timeline by year, cancelled toggle, load more), `Detail` (header, suggestion banner, status and overflow menus, travelers, countdown), `Modals/TripFormModal` (two columns on web, one on the phone; destinations with up/down, currency suggestion, member chips and guests with suggestions, icon picker), `models` (`tripDates`, `TripUIModel`, `countries`, `suggestionDismissal`, `tripForm`).
- "Not now" on a status suggestion is stored on the device only (`@travel_suggestion_dismissed:<trip>:<status>`).
- Tests: Jest per layer, `__perf__` per screen, E2E `e2e/flows/travel/*` (tags `travel`, `spec-143`).
