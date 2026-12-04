import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import unlinkTripRowUseCase from "./unlinkTripRowUseCase";

const unlinkTripRow = jest.fn();
const useCase = unlinkTripRowUseCase({
  travelRepository: { unlinkTripRow },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  unlinkTripRow.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(unlinkTripRow).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  unlinkTripRow.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.unlinkTripRowUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  unlinkTripRow.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.unlink_trip_row_use_case");
});
