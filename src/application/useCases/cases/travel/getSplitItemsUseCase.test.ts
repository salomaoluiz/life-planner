import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getSplitItemsUseCase from "./getSplitItemsUseCase";

const getSplitItems = jest.fn();
const useCase = getSplitItemsUseCase({
  travelRepository: { getSplitItems },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getSplitItems.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(getSplitItems).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getSplitItems.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getSplitItemsUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  getSplitItems.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
