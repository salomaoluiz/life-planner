import { useLocalSearchParams } from "expo-router";

import { routineKeys } from "@application/queryKeys/routineKeys";
import {
  RoutineDay,
  RoutineOccurrence,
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

// Spec 174 F8, F9: the occurrence a modal opened for (`taskId` + `dueDate` in the route params), read from the day the
// Today screen already cached; only when it is not there (a deep link) the day is fetched.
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
  // The cached day answers at once; the day is fetched only when the cache has nothing (a deep link).
  const query = useRoutineDay({ date: params.date, enabled: !cached });
  const day = cached?.day ?? query.data;
  const occurrence =
    cached?.found ?? (query.data ? find(query.data, params) : undefined);

  return {
    isLoading: !occurrence && query.isFetching,
    occurrence,
    params,
    ref: occurrence ? day?.routines[occurrence.routineId] : undefined,
  };
}

export default useOccurrenceParam;
