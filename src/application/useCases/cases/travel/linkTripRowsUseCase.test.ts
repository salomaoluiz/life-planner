import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import linkTripRowsUseCase from "./linkTripRowsUseCase";

const linkTripRows = jest.fn();
const useCase = linkTripRowsUseCase({
  travelRepository: { linkTripRows },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  linkTripRows.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(linkTripRows).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  linkTripRows.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.linkTripRowsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  linkTripRows.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.link_trip_rows_use_case");
});
