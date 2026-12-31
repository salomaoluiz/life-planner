import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getRoutinePersonReportUseCase from "./getRoutinePersonReportUseCase";

const getRoutinePersonReport = jest.fn();
const useCase = getRoutinePersonReportUseCase({
  routineRepository: { getRoutinePersonReport },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD call the repository with the params AND return its result", async () => {
  getRoutinePersonReport.mockResolvedValue("result");

  expect(
    await useCase.execute({ ownerId: "o-1", period: "WEEK", userKey: "u-1" }),
  ).toBe("result");
  expect(getRoutinePersonReport).toHaveBeenCalledWith({
    ownerId: "o-1",
    period: "WEEK",
    userKey: "u-1",
  });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getRoutinePersonReport.mockRejectedValue(error);

  await expect(
    useCase.execute({ ownerId: "o-1", period: "WEEK", userKey: "u-1" }),
  ).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "routine.getRoutinePersonReportUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getRoutinePersonReport.mockRejectedValue(error);

  await expect(
    useCase.execute({ ownerId: "o-1", period: "WEEK", userKey: "u-1" }),
  ).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("routine.get_routine_person_report_use_case");
});
