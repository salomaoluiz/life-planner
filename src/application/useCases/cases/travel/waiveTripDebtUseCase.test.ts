import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import waiveTripDebtUseCase from "./waiveTripDebtUseCase";

const waiveTripDebt = jest.fn();
const useCase = waiveTripDebtUseCase({
  travelRepository: { waiveTripDebt },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  waiveTripDebt.mockResolvedValue("result");

  expect(await useCase.execute({ id: "t" } as never)).toBe("result");
  expect(waiveTripDebt).toHaveBeenCalledWith({ id: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  waiveTripDebt.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.waiveTripDebtUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  waiveTripDebt.mockRejectedValue(error);

  await expect(useCase.execute({ id: "t" } as never)).rejects.toBe(error);
});
