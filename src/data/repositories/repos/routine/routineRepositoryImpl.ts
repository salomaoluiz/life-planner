import { Datasources } from "@data/datasource";
import { RoutineRepository } from "@domain/repositories/routine";

// Reads go straight to the API (React Query caches them); there is no repository cache for routines.
function routineRepositoryImpl(datasources: Datasources): RoutineRepository {
  const datasource = datasources.routineDatasource;

  return {
    acceptSwapRequest: async (id) => datasource.acceptSwapRequest(id),
    addTemplateTasks: async (params) => datasource.addTemplateTasks(params),
    cancelSwapRequest: async (id) => datasource.cancelSwapRequest(id),
    changeExpenseTask: async (params) => datasource.changeExpenseTask(params),
    createRoutine: async (params) => datasource.createRoutine(params),
    createRoutineFromTemplate: async (params) =>
      datasource.createRoutineFromTemplate(params),
    createRoutineRoom: async (params) => datasource.createRoutineRoom(params),
    createRoutineTask: async (params) => datasource.createRoutineTask(params),
    createSwapRequest: async (params) => datasource.createSwapRequest(params),
    deleteMark: async (params) => datasource.deleteMark(params),
    deleteRoutine: async (id) => datasource.deleteRoutine(id),
    deleteRoutineRoom: async (id) => datasource.deleteRoutineRoom(id),
    deleteRoutineTask: async (id) => datasource.deleteRoutineTask(id),
    deleteRoutineTemplate: async (id) => datasource.deleteRoutineTemplate(id),
    getBalance: async (params) => datasource.getBalance(params),
    getDay: async (params) => datasource.getDay(params),
    getExpenseCandidates: async (params) =>
      datasource.getExpenseCandidates(params),
    getExpenses: async (params) => datasource.getExpenses(params),
    getRoutine: async (id) => datasource.getRoutine(id),
    getRoutineHome: async (params) => datasource.getRoutineHome(params),
    getRoutineMaintenance: async (params) =>
      datasource.getRoutineMaintenance(params),
    getRoutineNotices: async (routineId) =>
      datasource.getRoutineNotices(routineId),
    getRoutineNoticesToday: async () => datasource.getRoutineNoticesToday(),
    getRoutineOverdue: async (params) => datasource.getRoutineOverdue(params),
    getRoutinePersonReport: async (params) =>
      datasource.getRoutinePersonReport(params),
    getRoutineReport: async (params) => datasource.getRoutineReport(params),
    getRoutineRooms: async (params) => datasource.getRoutineRooms(params),
    getRoutines: async (params) => datasource.getRoutines(params),
    getRoutineTaskHistory: async (params) =>
      datasource.getRoutineTaskHistory(params),
    getRoutineTemplate: async (id) => datasource.getRoutineTemplate(id),
    getRoutineTemplates: async (params) =>
      datasource.getRoutineTemplates(params),
    getRoutineWeek: async (params) => datasource.getRoutineWeek(params),
    getSwapOptions: async (params) => datasource.getSwapOptions(params),
    getSwapRequests: async (params) => datasource.getSwapRequests(params),
    getTaskTurns: async (params) => datasource.getTaskTurns(params),
    linkExpenses: async (params) => datasource.linkExpenses(params),
    refuseSwapRequest: async (id) => datasource.refuseSwapRequest(id),
    reorderRoutineRooms: async (params) =>
      datasource.reorderRoutineRooms(params),
    saveRoutineAsTemplate: async (params) =>
      datasource.saveRoutineAsTemplate(params),
    setMark: async (params) => datasource.setMark(params),
    setOccurrenceOwner: async (params) => datasource.setOccurrenceOwner(params),
    setRoutineNoticesMute: async (params) =>
      datasource.setRoutineNoticesMute(params),
    skipTaskMarksBatch: async (params) => datasource.skipTaskMarksBatch(params),
    unlinkExpense: async (params) => datasource.unlinkExpense(params),
    updateRoutine: async (params) => datasource.updateRoutine(params),
    updateRoutineRoom: async (params) => datasource.updateRoutineRoom(params),
    updateRoutineTask: async (params) => datasource.updateRoutineTask(params),
    updateRoutineTemplate: async (params) =>
      datasource.updateRoutineTemplate(params),
  };
}

export default routineRepositoryImpl;
