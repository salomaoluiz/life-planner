import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setSplitSettingsUseCase from "./setSplitSettingsUseCase";

const setSplitSettings = jest.fn();
const useCase = setSplitSettingsUseCase({
  travelRepository: { setSplitSettings },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setSplitSettings.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(setSplitSettings).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setSplitSettings.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setSplitSettingsUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  setSplitSettings.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
