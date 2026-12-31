import { useState } from "react";

import { useCases } from "@application/useCases";
import {
  CreateRoutineRoomInput,
  ReorderRoutineRoomsInput,
  RoutineRoom,
  UpdateRoutineRoomInput,
} from "@domain/entities/routine/RoutineRoomEntities";

import invalidateRoutineRooms from "./invalidateRoutineRooms";

// Spec 185 FR 3-4: create, edit, reorder and delete the rooms of an owner. Each call refetches the rooms, the maintenance
// list and the reads that carry the rooms, and rethrows the error so the caller shows its message (`routineErrorKey`).
function useRoomMutations() {
  const [busy, setBusy] = useState(false);

  async function run<T>(action: () => Promise<T>): Promise<T> {
    setBusy(true);

    try {
      const result = await action();

      await invalidateRoutineRooms();

      return result;
    } finally {
      setBusy(false);
    }
  }

  return {
    busy,
    create: async (input: CreateRoutineRoomInput): Promise<RoutineRoom> =>
      run(async () => useCases.createRoutineRoomUseCase.execute(input)),
    remove: async (id: string): Promise<void> =>
      run(async () => useCases.deleteRoutineRoomUseCase.execute(id)),
    reorder: async (input: ReorderRoutineRoomsInput): Promise<RoutineRoom[]> =>
      run(async () => useCases.reorderRoutineRoomsUseCase.execute(input)),
    update: async (
      id: string,
      input: UpdateRoutineRoomInput,
    ): Promise<RoutineRoom> =>
      run(async () =>
        useCases.updateRoutineRoomUseCase.execute({ id, ...input }),
      ),
  };
}

export default useRoomMutations;
