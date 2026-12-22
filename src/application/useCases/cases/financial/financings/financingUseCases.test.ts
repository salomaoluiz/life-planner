import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { BusinessError } from "@domain/entities/errors";

import {
  adjustFinancingBalanceUseCase,
  amortizeFinancingUseCase,
  changeFinancingTermUseCase,
  createFinancingUseCase,
  deleteFinancingEventUseCase,
  deleteFinancingUseCase,
  getFinancingHistoryUseCase,
  getFinancingsUseCase,
  getFinancingUseCase,
  previewFinancingUseCase,
  simulateFinancingUseCase,
  unlinkFinancingTransactionUseCase,
  updateFinancingUseCase,
} from "./index";

const financing = jest.mocked(repositoriesMocks.financialRepository.financing);
const context = { locale: "pt-BR", today: "2027-01-15" };

const cases = [
  [adjustFinancingBalanceUseCase, "adjustBalance"],
  [amortizeFinancingUseCase, "amortize"],
  [changeFinancingTermUseCase, "changeTerm"],
  [createFinancingUseCase, "create"],
  [deleteFinancingEventUseCase, "deleteEvent"],
  [deleteFinancingUseCase, "delete"],
  [getFinancingHistoryUseCase, "getHistory"],
  [getFinancingsUseCase, "list"],
  [getFinancingUseCase, "get"],
  [previewFinancingUseCase, "preview"],
  [simulateFinancingUseCase, "simulate"],
  [unlinkFinancingTransactionUseCase, "unlinkTransaction"],
  [updateFinancingUseCase, "update"],
] as const;

beforeEach(() => jest.clearAllMocks());

describe.each(cases)("%p", (factory, method) => {
  it(`SHOULD forward the params to the ${method} repository method AND return its result`, async () => {
    const result = { ok: method };
    const params = { ...context, id: "financing-1" } as never;
    (financing[method] as jest.Mock).mockResolvedValueOnce(result);

    const useCase = factory(repositoriesMocks);

    await expect(useCase.execute(params)).resolves.toBe(result);
    expect(financing[method]).toHaveBeenCalledWith(params);
    expect(useCase.uniqueName).toMatch(/^financial\.[a-z_]+_use_case$/);
  });

  it("SHOULD add the use case to a default error AND rethrow it", async () => {
    const error = new BusinessError();
    const addContext = jest.spyOn(error, "addContext");
    (financing[method] as jest.Mock).mockRejectedValueOnce(error);

    await expect(
      factory(repositoriesMocks).execute({ ...context, id: "x" } as never),
    ).rejects.toBe(error);
    expect(addContext).toHaveBeenCalledWith({
      useCase: expect.stringMatching(/^financial\./),
    });
  });

  it("SHOULD rethrow an unknown failure untouched", async () => {
    const error = new Error("boom");
    (financing[method] as jest.Mock).mockRejectedValueOnce(error);

    await expect(
      factory(repositoriesMocks).execute({ ...context, id: "x" } as never),
    ).rejects.toBe(error);
  });
});
