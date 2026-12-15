import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteTripSettlementUseCase from "./deleteTripSettlementUseCase";

const deleteTripSettlement = jest.fn();
const useCase = deleteTripSettlementUseCase({
  travelRepository: { deleteTripSettlement },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteTripSettlement.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(deleteTripSettlement).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteTripSettlement.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteTripSettlementUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  deleteTripSettlement.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
