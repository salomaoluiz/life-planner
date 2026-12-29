import {
  CreateRoutineTaskInput,
  RoutineBalance,
  RoutineDay,
  RoutineDetail,
  RoutineOccurrence,
  RoutinesPage,
  RoutineSummary,
  RoutineTask,
  SetMarkInput,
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

export interface DeleteMarkParams {
  dueDate: string;
  taskId: string;
}

// Spec 174 FR 7: a day from today - 7 to today + 7 (the API default is today); `ownerId` narrows to one owner.
// Spec 176 FR 13: one family and one Monday (the API default is the current week).
export interface GetRoutineBalanceParams {
  familyId: string;
  week?: string;
}

export interface GetRoutineDayParams {
  date?: string;
  ownerId?: string;
}

export interface GetRoutinesParams {
  archived?: boolean;
  cursor?: string;
  ownerId?: string;
}

// Spec 173 section 7: the routines API is the only source (React Query caches the reads).
export type RoutineRepository = {
  createRoutine(params: CreateRoutineParams): Promise<RoutineSummary>;
  createRoutineTask(params: CreateRoutineTaskParams): Promise<RoutineTask>;
  deleteMark(params: DeleteMarkParams): Promise<void>;
  deleteRoutine(id: string): Promise<void>;
  deleteRoutineTask(id: string): Promise<void>;
  getBalance(params: GetRoutineBalanceParams): Promise<RoutineBalance>;
  getDay(params: GetRoutineDayParams): Promise<RoutineDay>;
  getRoutine(id: string): Promise<RoutineDetail>;
  getRoutines(params: GetRoutinesParams): Promise<RoutinesPage>;
  setMark(params: SetMarkParams): Promise<RoutineOccurrence>;
  updateRoutine(params: UpdateRoutineParams): Promise<RoutineSummary>;
  updateRoutineTask(params: UpdateRoutineTaskParams): Promise<RoutineTask>;
};

export interface SetMarkParams {
  dueDate: string;
  input: SetMarkInput;
  taskId: string;
}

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
