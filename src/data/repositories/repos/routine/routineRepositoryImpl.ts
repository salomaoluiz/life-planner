import { Datasources } from "@data/datasource";
import { RoutineRepository } from "@domain/repositories/routine";

// Reads go straight to the API (React Query caches them); there is no repository cache for routines.
function routineRepositoryImpl(datasources: Datasources): RoutineRepository {
  const datasource = datasources.routineDatasource;

  return {
    createRoutine: async (params) => datasource.createRoutine(params),
    createRoutineTask: async (params) => datasource.createRoutineTask(params),
    deleteMark: async (params) => datasource.deleteMark(params),
    deleteRoutine: async (id) => datasource.deleteRoutine(id),
    deleteRoutineTask: async (id) => datasource.deleteRoutineTask(id),
    getBalance: async (params) => datasource.getBalance(params),
    getDay: async (params) => datasource.getDay(params),
    getRoutine: async (id) => datasource.getRoutine(id),
    getRoutines: async (params) => datasource.getRoutines(params),
    setMark: async (params) => datasource.setMark(params),
    updateRoutine: async (params) => datasource.updateRoutine(params),
    updateRoutineTask: async (params) => datasource.updateRoutineTask(params),
  };
}

export default routineRepositoryImpl;
