import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import setSavingsTransferUseCase from "./setSavingsTransferUseCase";

const setSavingsTransfer = jest.fn();
const useCase = setSavingsTransferUseCase({
  travelRepository: { setSavingsTransfer },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  setSavingsTransfer.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(setSavingsTransfer).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  setSavingsTransfer.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.setSavingsTransferUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  setSavingsTransfer.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.set_savings_transfer_use_case");
});
