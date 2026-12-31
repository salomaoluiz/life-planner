import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutineReportUseCase from "./getRoutineReportUseCase";

const getRoutineReport = jest.fn();
const useCase = getRoutineReportUseCase({
  routineRepository: { getRoutineReport },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getRoutineReport.mockResolvedValue("result");

  expect(await useCase.execute({ ownerId: "o-1", period: "WEEK" })).toBe(
    "result",
  );
  expect(getRoutineReport).toHaveBeenCalledWith({
    ownerId: "o-1",
    period: "WEEK",
  });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutineReport.mockRejectedValue(error);

  await expect(
    useCase.execute({ ownerId: "o-1", period: "WEEK" }),
  ).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutineReportUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutineReport.mockRejectedValue(error);

  await expect(
    useCase.execute({ ownerId: "o-1", period: "WEEK" }),
  ).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_report_use_case");
});
