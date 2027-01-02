import { Datasources } from "@data/datasource";

import routineRepositoryImpl from "./routineRepositoryImpl";

const methods = [
  "addTemplateTasks",
  "createRoutineFromTemplate",
  "deleteRoutineTemplate",
  "getRoutineTemplate",
  "getRoutineTemplates",
  "saveRoutineAsTemplate",
  "updateRoutineTemplate",
  "acceptSwapRequest",
  "cancelSwapRequest",
  "changeExpenseTask",
  "getExpenseCandidates",
  "getExpenses",
  "linkExpenses",
  "unlinkExpense",
  "createRoutine",
  "createRoutineRoom",
  "createRoutineTask",
  "createSwapRequest",
  "addGoalEntry",
  "deleteGoalEntry",
  "deleteLastGoalEntry",
  "getGoalDay",
  "createOccurrenceComment",
  "deleteOccurrenceComment",
  "getOccurrenceComments",
  "markOccurrenceCommentsRead",
  "updateOccurrenceComment",
  "deleteMark",
  "deleteRoutine",
  "deleteRoutineRoom",
  "deleteRoutineTask",
  "getBalance",
  "getDay",
  "getRoutine",
  "getRoutineOverdue",
  "getRoutineMaintenance",
  "getRoutinePersonReport",
  "getRoutineReport",
  "getRoutineWeek",
  "getRoutineRooms",
  "getRoutines",
  "getSwapOptions",
  "getSwapRequests",
  "getTaskTurns",
  "refuseSwapRequest",
  "reorderRoutineRooms",
  "setMark",
  "setOccurrenceOwner",
  "skipTaskMarksBatch",
  "updateRoutine",
  "updateRoutineRoom",
  "updateRoutineTask",
] as const;

it.each(methods)("SHOULD delegate %s to the datasource", async (method) => {
  const datasource = Object.fromEntries(
    methods.map((name) => [name, jest.fn().mockResolvedValue(name)]),
  );
  const repository = routineRepositoryImpl({
    routineDatasource: datasource,
  } as unknown as Datasources);

  await expect(
    (repository[method] as (params: unknown) => Promise<unknown>)("p"),
  ).resolves.toBe(method);
  expect(datasource[method]).toHaveBeenCalledWith("p");
});
