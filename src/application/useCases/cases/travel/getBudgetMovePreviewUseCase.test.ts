import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import getBudgetMovePreviewUseCase from "./getBudgetMovePreviewUseCase";

const getBudgetMovePreview = jest.fn();
const useCase = getBudgetMovePreviewUseCase({
  travelRepository: { getBudgetMovePreview },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  getBudgetMovePreview.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(getBudgetMovePreview).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  getBudgetMovePreview.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.getBudgetMovePreviewUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  getBudgetMovePreview.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.get_budget_move_preview_use_case");
});
