import { routineRoomKeys } from "@application/queryKeys/routineRoomKeys";
import { useCases } from "@application/useCases";
import { RoutineRooms } from "@domain/entities/routine/RoutineRoomEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import { useQuery } from "@infrastructure/fetcher";
import { useTranslationLocale } from "@presentation/i18n";

// Spec 185 FR 1-2: the rooms of one owner by position. The locale only matters for the first read of an owner (the API
// seeds the 7 suggested rooms in it); no `ownerId` = no request.
function useRoutineRooms(params: {
  enabled?: boolean;
  ownerId?: string;
  ownerType?: OwnerType;
}) {
  const { getLocale } = useTranslationLocale();
  const { languageTag } = getLocale();
  const { ownerId, ownerType } = params;

  return useQuery<RoutineRooms>({
    cacheKey: routineRoomKeys.routineRooms(ownerId ?? "none"),
    enabled: !!ownerId && params.enabled !== false,
    fetch: async () =>
      useCases.getRoutineRoomsUseCase.execute({
        locale: languageTag,
        ownerId: ownerId as string,
        ownerType,
      }),
  });
}

export default useRoutineRooms;
