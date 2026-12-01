import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { BusinessError } from "@domain/entities/errors";

import getInvestmentDataSourcesUseCase from "./getInvestmentDataSourcesUseCase";
import testInvestmentDataSourceUseCase from "./testInvestmentDataSourceUseCase";

const repository = repositoriesMocks.investmentRepository;

beforeEach(() => {
  jest.clearAllMocks();
});

describe("getInvestmentDataSourcesUseCase", () => {
  const spy = repository.getDataSources as jest.Mock;

  it("SHOULD call the repository AND return its result", async () => {
    spy.mockResolvedValue("sources");

    expect(
      await getInvestmentDataSourcesUseCase(repositoriesMocks).execute(),
    ).toBe("sources");
  });

  it("SHOULD add the use case to a default error's context AND rethrow others as they are", async () => {
    const error = new BusinessError();
    const addContext = jest.spyOn(error, "addContext");

    spy.mockRejectedValue(error);
    await expect(
      getInvestmentDataSourcesUseCase(repositoriesMocks).execute(),
    ).rejects.toBe(error);
    expect(addContext).toHaveBeenCalledWith({
      useCase: "investment.getInvestmentDataSourcesUseCase",
    });

    const plain = new Error("boom");

    spy.mockRejectedValue(plain);
    await expect(
      getInvestmentDataSourcesUseCase(repositoriesMocks).execute(),
    ).rejects.toBe(plain);
  });
});

describe("testInvestmentDataSourceUseCase", () => {
  const spy = repository.testDataSource as jest.Mock;

  it("SHOULD test the provider through the repository", async () => {
    spy.mockResolvedValue({ error: null, latencyMs: 4, ok: true });

    expect(
      await testInvestmentDataSourceUseCase(repositoriesMocks).execute("YAHOO"),
    ).toEqual({ error: null, latencyMs: 4, ok: true });
    expect(spy).toHaveBeenCalledWith("YAHOO");
  });

  it("SHOULD add the use case to a default error's context AND rethrow others as they are", async () => {
    const error = new BusinessError();
    const addContext = jest.spyOn(error, "addContext");

    spy.mockRejectedValue(error);
    await expect(
      testInvestmentDataSourceUseCase(repositoriesMocks).execute("B3"),
    ).rejects.toBe(error);
    expect(addContext).toHaveBeenCalledWith({
      useCase: "investment.testInvestmentDataSourceUseCase",
    });

    const plain = new Error("boom");

    spy.mockRejectedValue(plain);
    await expect(
      testInvestmentDataSourceUseCase(repositoriesMocks).execute("B3"),
    ).rejects.toBe(plain);
  });
});
