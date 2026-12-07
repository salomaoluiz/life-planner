import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setPlaceVisitUseCase from "./setPlaceVisitUseCase";

const setPlaceVisit = jest.fn();
const useCase = setPlaceVisitUseCase({
  travelRepository: { setPlaceVisit },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setPlaceVisit.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(setPlaceVisit).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setPlaceVisit.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setPlaceVisitUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setPlaceVisit.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.set_place_visit_use_case");
});
