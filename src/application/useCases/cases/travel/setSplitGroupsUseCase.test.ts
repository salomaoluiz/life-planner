import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setSplitGroupsUseCase from "./setSplitGroupsUseCase";

const setSplitGroups = jest.fn();
const useCase = setSplitGroupsUseCase({
  travelRepository: { setSplitGroups },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setSplitGroups.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(setSplitGroups).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setSplitGroups.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setSplitGroupsUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  setSplitGroups.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
