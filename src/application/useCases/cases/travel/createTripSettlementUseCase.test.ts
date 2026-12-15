import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import createTripSettlementUseCase from "./createTripSettlementUseCase";

const createTripSettlement = jest.fn();
const useCase = createTripSettlementUseCase({
  travelRepository: { createTripSettlement },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  createTripSettlement.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(createTripSettlement).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  createTripSettlement.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.createTripSettlementUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  createTripSettlement.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
