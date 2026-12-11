import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import dismissTripFromHomeUseCase from "./dismissTripFromHomeUseCase";

const dismissTripFromHome = jest.fn();
const useCase = dismissTripFromHomeUseCase({
  travelRepository: { dismissTripFromHome },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  dismissTripFromHome.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(dismissTripFromHome).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  dismissTripFromHome.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.dismissTripFromHomeUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  dismissTripFromHome.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.dismiss_trip_from_home_use_case");
});
