import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getTripChecklistUseCase from "./getTripChecklistUseCase";

const getTripChecklist = jest.fn();
const useCase = getTripChecklistUseCase({
  travelRepository: { getTripChecklist },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getTripChecklist.mockResolvedValue("result");

  expect(await useCase.execute("x" as never)).toBe("result");
  expect(getTripChecklist).toHaveBeenCalledWith("x");
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getTripChecklist.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getTripChecklistUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getTripChecklist.mockRejectedValue(error);

  await expect(useCase.execute("x" as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_trip_checklist_use_case");
});
