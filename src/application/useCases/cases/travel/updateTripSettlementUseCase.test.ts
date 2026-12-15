import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateTripSettlementUseCase from "./updateTripSettlementUseCase";

const updateTripSettlement = jest.fn();
const useCase = updateTripSettlementUseCase({
  travelRepository: { updateTripSettlement },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateTripSettlement.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(updateTripSettlement).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateTripSettlement.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updateTripSettlementUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  updateTripSettlement.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
