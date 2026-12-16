import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import registerPurchaseUseCase from "./registerPurchaseUseCase";

const registerPurchase = jest.fn();
const useCase = registerPurchaseUseCase({
  travelRepository: { registerPurchase },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  registerPurchase.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(registerPurchase).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  registerPurchase.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.registerPurchaseUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  registerPurchase.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.register_purchase_use_case");
});
