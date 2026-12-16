import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import clearSavingsTransferUseCase from "./clearSavingsTransferUseCase";

const clearSavingsTransfer = jest.fn();
const useCase = clearSavingsTransferUseCase({
  travelRepository: { clearSavingsTransfer },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  clearSavingsTransfer.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(clearSavingsTransfer).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  clearSavingsTransfer.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.clearSavingsTransferUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  clearSavingsTransfer.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.clear_savings_transfer_use_case");
});
