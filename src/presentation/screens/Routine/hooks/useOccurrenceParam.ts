import { useLocalSearchParams } from "expo-router";

import { routineKeys } from "@application/queryKeys/routineKeys";
import {
  RoutineDay,
  RoutineOccurrence,
  RoutineOverdue,
  RoutineRef,
} from "@domain/entities/routine/RoutineEntities";
import { getCachedFetcherData } from "@infrastructure/fetcher";

import useRoutineDay from "./useRoutineDay";

export type OccurrenceParams = {
  date?: string;
  dueDate?: string;
  ownerId?: string;
  // Lets a modal read the routine at the same time as the day (no second round trip).
  routineId?: string;
  taskId?: string;
};

function find(day: RoutineDay, params: OccurrenceParams) {
  return [
    ...day.items,
    ...day.previous,
    ...day.upcoming,
    ...day.weekGoals,
  ].find(
    (item) => item.taskId === params.taskId && item.dueDate === params.dueDate,
  );
}

// Spec 179: an occurrence of the Overdue screen (older than the day read reaches) is read from the cached overdue read.
function findOverdue(overdue: RoutineOverdue, params: OccurrenceParams) {
  return [...overdue.overdue, ...overdue.missed].find(
    (item) => item.taskId === params.taskId && item.dueDate === params.dueDate,
  );
}

// Spec 174 F8, F9: the occurrence a modal opened for (`taskId` + `dueDate` in the route params), read from the day the
// Today screen already cached (or, spec 179, the overdue read the Overdue screen cached); only when it is not there (a
// deep link) the day is fetched.
function useOccurrenceParam(): {
  isLoading: boolean;
  occurrence?: RoutineOccurrence;
  params: OccurrenceParams;
  ref?: RoutineRef;
} {
  const params = useLocalSearchParams<OccurrenceParams>();
  const cached = getCachedFetcherData<RoutineDay>(routineKeys.days())
    .map((day) => ({ day, found: find(day, params) }))
    .find((entry) => entry.found !== undefined);
  const overdue = getCachedFetcherData<RoutineOverdue>(routineKeys.overdues())
    .map((read) => ({ found: findOverdue(read, params), read }))
    .find((entry) => entry.found !== undefined);
  const cachedAny = cached ?? overdue;
  // The cached day answers at once; the day is fetched only when the cache has nothing (a deep link).
  const query = useRoutineDay({ date: params.date, enabled: !cachedAny });
  const day = cached?.day ?? query.data;
  const occurrence =
    cached?.found ??
    overdue?.found ??
    (query.data ? find(query.data, params) : undefined);
  const routines = cached
    ? day?.routines
    : (overdue?.read.routines ?? day?.routines);

  return {
    isLoading: !occurrence && query.isFetching,
    occurrence,
    params,
    ref: occurrence ? routines?.[occurrence.routineId] : undefined,
  };
}

export default useOccurrenceParam;
