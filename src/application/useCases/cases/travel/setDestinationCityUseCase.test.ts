import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setDestinationCityUseCase from "./setDestinationCityUseCase";

const setDestinationCity = jest.fn();
const useCase = setDestinationCityUseCase({
  travelRepository: { setDestinationCity },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setDestinationCity.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(setDestinationCity).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setDestinationCity.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setDestinationCityUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  setDestinationCity.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
