import {
  CreateRoutineTaskInput,
  RoutineDetail,
  RoutinesPage,
  RoutineSummary,
  RoutineTask,
  UpdateRoutineTaskInput,
} from "@domain/entities/routine/RoutineEntities";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

export interface CreateRoutineParams {
  color?: string;
  description?: null | string;
  icon?: string;
  name: string;
  ownerId: string;
  ownerType: OwnerType;
}

export type CreateRoutineTaskParams = CreateRoutineTaskInput & {
  routineId: string;
};

export interface GetRoutinesParams {
  archived?: boolean;
  cursor?: string;
  ownerId?: string;
}

// Spec 173 section 7: the routines API is the only source (React Query caches the reads).
export type RoutineRepository = {
  createRoutine(params: CreateRoutineParams): Promise<RoutineSummary>;
  createRoutineTask(params: CreateRoutineTaskParams): Promise<RoutineTask>;
  deleteRoutine(id: string): Promise<void>;
  deleteRoutineTask(id: string): Promise<void>;
  getRoutine(id: string): Promise<RoutineDetail>;
  getRoutines(params: GetRoutinesParams): Promise<RoutinesPage>;
  updateRoutine(params: UpdateRoutineParams): Promise<RoutineSummary>;
  updateRoutineTask(params: UpdateRoutineTaskParams): Promise<RoutineTask>;
};

// `archived` and a move (`ownerType` + `ownerId`) travel alone, as the API requires.
export interface UpdateRoutineParams {
  archived?: boolean;
  color?: string;
  description?: null | string;
  icon?: string;
  id: string;
  name?: string;
  ownerId?: string;
  ownerType?: OwnerType;
}

export type UpdateRoutineTaskParams = UpdateRoutineTaskInput & {
  id: string;
};
