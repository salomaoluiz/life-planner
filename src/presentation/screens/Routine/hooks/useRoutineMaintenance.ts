import { routineRoomKeys } from "@application/queryKeys/routineRoomKeys";
import { useCases } from "@application/useCases";
import { RoutineMaintenance } from "@domain/entities/routine/RoutineMaintenanceEntities";
import { useQuery } from "@infrastructure/fetcher";

// Spec 185 FR 20-23: the maintenance list; `ownerId` undefined = every readable owner, `roomId` a room id or `NONE`.
function useRoutineMaintenance(params: {
  enabled?: boolean;
  ownerId?: string;
  roomId?: string;
}) {
  return useQuery<RoutineMaintenance>({
    cacheKey: routineRoomKeys.routineMaintenance(params.ownerId, params.roomId),
    enabled: params.enabled,
    fetch: async () =>
      useCases.getRoutineMaintenanceUseCase.execute({
        ownerId: params.ownerId,
        roomId: params.roomId,
      }),
  });
}

export default useRoutineMaintenance;
