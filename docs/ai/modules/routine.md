# Routine module (spec 173)

Routines of a user or a family: a routine (name, description, color, icon, owner) holds tasks with a frequency, a time of day and zero or more assignees. This spec is the base (list, detail, create, edit, archive, reactivate, move, delete, history); marking tasks (occurrences, Today) is R1b.

- Domain: `src/domain/entities/routine/RoutineEntities.ts` (`RoutineSummary`, `RoutineDetail`, `RoutineTask`, `TaskFrequency`, `TaskTime`, limits), error `RoutineRefused` (`routineCode`), repository `domain/repositories/routine`. Pure services in `src/domain/services/routine`: `routineSchedule` (`isDueOn`, `dueDatesBetween`, `weekTarget`, `nextDueDates`; same fixtures as the API in `fixtures.ts`), `routineWeekdays` (the all-seven-days -> `INTERVAL DAY 1` rule, FR 28), `routineInput` (name, note and one-time normalizations the use cases apply).
- Data: `data/models/routine/{RoutineModel,RoutineTaskModel}.ts` (the frequency and time unions are validated defensively), `data/datasource/data/routine/api/routineApi.ts` (+ `routineApiError.ts`: a 422 with one of the 14 codes becomes `RoutineRefused`), `data/repositories/repos/routine`. The `tasks/:taskId` routes are their own paths, so `tasks` is never read as a routine id.
- Application: use cases `getRoutinesUseCase`, `getRoutineUseCase`, `createRoutineUseCase`, `updateRoutineUseCase`, `archiveRoutineUseCase`, `reactivateRoutineUseCase`, `moveRoutineToFamilyUseCase`, `deleteRoutineUseCase`, `createRoutineTaskUseCase`, `updateRoutineTaskUseCase`, `archiveRoutineTaskUseCase`, `reactivateRoutineTaskUseCase`, `deleteRoutineTaskUseCase`; keys `application/queryKeys/routineKeys.ts` (`all`, `list(owner, archived)`, `detail(id)`).
- Presentation (`src/presentation/screens/Routine`): `Layout` (stack, `ROUTINE_SECTIONS` with one section, `SectionHeader`), `List` (owner chips only with more than one owner, cards, "Archived · N" as a filter state, keyset "load more"), `Detail` (header card, overflow menu, tasks, collapsed "Archived · M" row, inline delete confirmation on wide / dialog on compact), `Modals/RoutineFormModal`, `Modals/TaskFormModal`, `Modals/MoveToFamilyModal`, `components` (`OwnerBadge`, `RoutineColorPicker`, `RoutineIconPicker`, `FrequencyKindButtons`, `DeleteRoutineConfirm`), `hooks` (`useRoutineQuery`, `useRoutineMembers`, `useMembersByUser`, `invalidateRoutines`), `models` (`routineSummary` = the FR 25 strings, `routineErrors`, `dates`), `testIds.ts`.
- Kit pieces added for it: `WeekdayPicker`, `AvatarStack`, `IconTile` sizes `xl`/`xxl`, `Avatar` size `xs`, `ChoiceTileGroup` `columns`, `ListItem` `disabled`/`destructive`, `BottomSheet` `leading` (see `.claude/context/components.md`).

## Behavior

- The owner name of a personal routine is `""` in the payload: the app shows "Personal" (`OwnerBadge`). Names behind assignee ids come from the family members the app already loads (`getFamilyMembersUseCase`, one cache entry per family).
- Routes: `/routines` (list), `/routines/detail/<id>` (detail); modals `routines_routine_form` (param `id` to edit), `routines_task_form` (params `routineId`, and `id` to edit), `routines_move_family` (param `id`). Section picker, rail item `tab-routines` and the bottom bar follow the other modules (`NAVIGATION_ITEMS`, `SECTIONED_LANDINGS`).
- Routine form: the default color (`#4F5BD5`) and icon (`clock-outline`) are sent only when the user picks one (`appearanceFields`). Task form: frequency kinds Every day / Days of the week / Every... / X times a week / Once; "Days of the week" with all seven days every week is sent as `INTERVAL DAY 1`; an edit reads `INTERVAL DAY 1` back as "Every day"; "Once" sends no end date; the summary box (`routineSummaryLine`) and the "Next: ..." / "Week of Mon-Sun" / "Disappears after that day" line (`routineDetailLine`) are computed on the device from the user's local today.
- Move to family: one non-archived family asks a confirmation and moves; several open the picker modal; none hides the entry; a family routine shows the entry dimmed ("Move to family · personal only").
- Errors: every 422 code has a message under `routines.errors.<CODE>` (`ROUTINE_NAME_TAKEN` and `TASK_NAME_TAKEN` under the name field, the others as a form line); an archived family answers a code the app has no text for and gets the generic message.
- Activity history: module `ROUTINE`, entity types `ROUTINE` and `ROUTINE_TASK` (the filter "Routines"; a routine opens `/routines/detail/<id>`, a task opens `/routines` because its snapshot carries no routine id).

## Not built (spec 173)

The "Today" placeholder row of the sidebar artboard and the "128 marks" of the delete box (R1b); the artboard "Regras da R1a" is documentation. The mobile avatars of the list are text ("You and Ana"); the artboard's 7 color swatches are the 19 of the shared category palette.

## Tests

Jest per layer, `__perf__` per screen and modal (`perf/budgets/routine.json`), E2E `e2e/flows/routines/*` (tags `routines`, `spec-173`): `routine-personal`, `routine-family`, `routine-archive-move-delete`, `routine-validation`; API setup in `e2e/subflows/setup/create-routine*.yaml`.
