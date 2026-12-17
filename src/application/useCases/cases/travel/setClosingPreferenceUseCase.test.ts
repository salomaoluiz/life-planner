import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setClosingPreferenceUseCase from "./setClosingPreferenceUseCase";

const setClosingPreference = jest.fn();
const useCase = setClosingPreferenceUseCase({
  travelRepository: { setClosingPreference },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setClosingPreference.mockResolvedValue("result");

  expect(await useCase.execute(5 as never)).toBe("result");
  expect(setClosingPreference).toHaveBeenCalledWith(5);
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setClosingPreference.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setClosingPreferenceUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setClosingPreference.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.set_closing_preference_use_case");
});
