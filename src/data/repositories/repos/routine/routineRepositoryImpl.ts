import { Datasources } from "@data/datasource";
import { RoutineRepository } from "@domain/repositories/routine";

// Reads go straight to the API (React Query caches them); there is no repository cache for routines.
function routineRepositoryImpl(datasources: Datasources): RoutineRepository {
  const datasource = datasources.routineDatasource;

  return {
    acceptSwapRequest: async (id) => datasource.acceptSwapRequest(id),
    addGoalEntry: async (params) => datasource.addGoalEntry(params),
    addTemplateTasks: async (params) => datasource.addTemplateTasks(params),
    archiveReward: async (id) => datasource.archiveReward(id),
    cancelRedemption: async (id) => datasource.cancelRedemption(id),
    cancelSwapRequest: async (id) => datasource.cancelSwapRequest(id),
    changeExpenseTask: async (params) => datasource.changeExpenseTask(params),
    clearPointsGoal: async (familyId) => datasource.clearPointsGoal(familyId),
    confirmRedemption: async (id) => datasource.confirmRedemption(id),
    createOccurrenceComment: async (params) =>
      datasource.createOccurrenceComment(params),
    createReward: async (params) => datasource.createReward(params),
    createRoutine: async (params) => datasource.createRoutine(params),
    createRoutineFromTemplate: async (params) =>
      datasource.createRoutineFromTemplate(params),
    createRoutineRoom: async (params) => datasource.createRoutineRoom(params),
    createRoutineTask: async (params) => datasource.createRoutineTask(params),
    createSwapRequest: async (params) => datasource.createSwapRequest(params),
    deleteGoalEntry: async (id) => datasource.deleteGoalEntry(id),
    deleteLastGoalEntry: async (params) =>
      datasource.deleteLastGoalEntry(params),
    deleteMark: async (params) => datasource.deleteMark(params),
    deleteOccurrenceComment: async (id) =>
      datasource.deleteOccurrenceComment(id),
    deleteRoutine: async (id) => datasource.deleteRoutine(id),
    deleteRoutineRoom: async (id) => datasource.deleteRoutineRoom(id),
    deleteRoutineTask: async (id) => datasource.deleteRoutineTask(id),
    deleteRoutineTemplate: async (id) => datasource.deleteRoutineTemplate(id),
    getBalance: async (params) => datasource.getBalance(params),
    getDay: async (params) => datasource.getDay(params),
    getExpenseCandidates: async (params) =>
      datasource.getExpenseCandidates(params),
    getExpenses: async (params) => datasource.getExpenses(params),
    getGoalDay: async (params) => datasource.getGoalDay(params),
    getOccurrenceComments: async (params) =>
      datasource.getOccurrenceComments(params),
    getPoints: async (familyId) => datasource.getPoints(familyId),
    getPointsLedger: async (params) => datasource.getPointsLedger(params),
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
    markOccurrenceCommentsRead: async (params) =>
      datasource.markOccurrenceCommentsRead(params),
    refuseRedemption: async (params) => datasource.refuseRedemption(params),
    refuseSwapRequest: async (id) => datasource.refuseSwapRequest(id),
    reorderRoutineRooms: async (params) =>
      datasource.reorderRoutineRooms(params),
    requestRedemption: async (params) => datasource.requestRedemption(params),
    saveRoutineAsTemplate: async (params) =>
      datasource.saveRoutineAsTemplate(params),
    setMark: async (params) => datasource.setMark(params),
    setOccurrenceOwner: async (params) => datasource.setOccurrenceOwner(params),
    setPointsEnabled: async (params) => datasource.setPointsEnabled(params),
    setPointsGoal: async (params) => datasource.setPointsGoal(params),
    setRoutineNoticesMute: async (params) =>
      datasource.setRoutineNoticesMute(params),
    skipTaskMarksBatch: async (params) => datasource.skipTaskMarksBatch(params),
    unlinkExpense: async (params) => datasource.unlinkExpense(params),
    updateOccurrenceComment: async (params) =>
      datasource.updateOccurrenceComment(params),
    updateReward: async (params) => datasource.updateReward(params),
    updateRoutine: async (params) => datasource.updateRoutine(params),
    updateRoutineRoom: async (params) => datasource.updateRoutineRoom(params),
    updateRoutineTask: async (params) => datasource.updateRoutineTask(params),
    updateRoutineTemplate: async (params) =>
      datasource.updateRoutineTemplate(params),
  };
}

export default routineRepositoryImpl;
