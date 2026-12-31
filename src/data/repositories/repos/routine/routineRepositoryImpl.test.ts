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
  "createRoutine",
  "createRoutineTask",
  "createSwapRequest",
  "deleteMark",
  "deleteRoutine",
  "deleteRoutineTask",
  "getBalance",
  "getDay",
  "getRoutine",
  "getRoutineOverdue",
  "getRoutinePersonReport",
  "getRoutineReport",
  "getRoutineWeek",
  "getRoutines",
  "getSwapOptions",
  "getSwapRequests",
  "getTaskTurns",
  "refuseSwapRequest",
  "setMark",
  "setOccurrenceOwner",
  "skipTaskMarksBatch",
  "updateRoutine",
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
