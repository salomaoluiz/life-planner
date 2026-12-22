import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { BusinessError } from "@domain/entities/errors";

import {
  createGoalUseCase,
  deleteGoalUseCase,
  getGoalsUseCase,
  getGoalUseCase,
  previewGoalUseCase,
  updateGoalUseCase,
} from "./index";

const goal = jest.mocked(repositoriesMocks.financialRepository.goal);

const cases = [
  [createGoalUseCase, "create"],
  [deleteGoalUseCase, "delete"],
  [getGoalsUseCase, "list"],
  [getGoalUseCase, "get"],
  [previewGoalUseCase, "preview"],
  [updateGoalUseCase, "update"],
] as const;

beforeEach(() => jest.clearAllMocks());

describe.each(cases)("%p", (factory, method) => {
  it(`SHOULD forward the params to the ${method} repository method AND return its result`, async () => {
    const result = { ok: method };
    const params = { id: "goal-1" } as never;
    (goal[method] as jest.Mock).mockResolvedValueOnce(result);

    const useCase = factory(repositoriesMocks);

    await expect(useCase.execute(params)).resolves.toBe(result);
    expect(goal[method]).toHaveBeenCalledWith(params);
    expect(useCase.uniqueName).toMatch(/^financial\.[a-z_]+_use_case$/);
  });

  it("SHOULD add the use case to a default error AND rethrow it", async () => {
    const error = new BusinessError();
    const addContext = jest.spyOn(error, "addContext");
    (goal[method] as jest.Mock).mockRejectedValueOnce(error);

    await expect(
      factory(repositoriesMocks).execute({ id: "x" } as never),
    ).rejects.toBe(error);
    expect(addContext).toHaveBeenCalledWith({
      useCase: expect.stringMatching(/^financial\./),
    });
  });

  it("SHOULD rethrow an unknown failure untouched", async () => {
    const error = new Error("boom");
    (goal[method] as jest.Mock).mockRejectedValueOnce(error);

    await expect(
      factory(repositoriesMocks).execute({ id: "x" } as never),
    ).rejects.toBe(error);
  });
});
