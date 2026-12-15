import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import bulkTripSharesUseCase from "./bulkTripSharesUseCase";

const bulkTripShares = jest.fn();
const useCase = bulkTripSharesUseCase({
  travelRepository: { bulkTripShares },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  bulkTripShares.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(bulkTripShares).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  bulkTripShares.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.bulkTripSharesUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  bulkTripShares.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
