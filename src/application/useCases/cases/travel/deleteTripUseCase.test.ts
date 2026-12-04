import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteTripUseCase from "./deleteTripUseCase";

const deleteTrip = jest.fn();
const useCase = deleteTripUseCase({
  travelRepository: { deleteTrip },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteTrip.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deleteTrip).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteTrip.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({ useCase: "travel.deleteTripUseCase" });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteTrip.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_trip_use_case");
});
