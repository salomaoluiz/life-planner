import { RoutineRepository } from "@domain/repositories/routine";

// Same operations as the repository (the API is the only source, nothing is cached).
export type RoutineDatasource = RoutineRepository;
