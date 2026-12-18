import { repositoriesMocks } from "@data/repositories/mocks/index.mocks";
import { BusinessError } from "@domain/entities/errors";
import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

import getInvestmentReinvestmentSettingsUseCase from "./getInvestmentReinvestmentSettingsUseCase";
import setInvestmentReinvestmentSettingsUseCase from "./setInvestmentReinvestmentSettingsUseCase";

const repository = repositoriesMocks.investmentRepository;

const settings = new InvestmentReinvestmentSettingsEntity({
  accountId: null,
  categoryId: "cat-1",
  enabled: true,
  owner: OwnerType.USER,
  ownerId: "owner-1",
  preview: {
    amountCents: 30000,
    missingFxCount: 0,
    month: "2026-12",
    receivedCents: 28430,
  },
});

beforeEach(() => jest.clearAllMocks());

it("SHOULD read the reinvestment settings of one owner", async () => {
  jest
    .mocked(repository.getReinvestmentSettings)
    .mockResolvedValueOnce(settings);

  const result = await getInvestmentReinvestmentSettingsUseCase(
    repositoriesMocks,
  ).execute({ ownerId: "owner-1" });

  expect(repository.getReinvestmentSettings).toHaveBeenCalledWith({
    ownerId: "owner-1",
  });
  expect(result).toBe(settings);
});

it("SHOULD save the reinvestment settings", async () => {
  jest
    .mocked(repository.setReinvestmentSettings)
    .mockResolvedValueOnce(settings);
  const params = {
    accountId: "acc-1",
    categoryId: "cat-1",
    enabled: true,
    ownerId: "owner-1",
  };

  const result =
    await setInvestmentReinvestmentSettingsUseCase(repositoriesMocks).execute(
      params,
    );

  expect(repository.setReinvestmentSettings).toHaveBeenCalledWith(params);
  expect(result).toBe(settings);
});

it("SHOULD add each use case to a default error AND rethrow it", async () => {
  const getError = new BusinessError();
  const setError = new BusinessError();

  jest
    .mocked(repository.getReinvestmentSettings)
    .mockRejectedValueOnce(getError);
  jest
    .mocked(repository.setReinvestmentSettings)
    .mockRejectedValueOnce(setError);

  await expect(
    getInvestmentReinvestmentSettingsUseCase(repositoriesMocks).execute({
      ownerId: "owner-1",
    }),
  ).rejects.toBe(getError);
  await expect(
    setInvestmentReinvestmentSettingsUseCase(repositoriesMocks).execute({
      enabled: false,
      ownerId: "owner-1",
    }),
  ).rejects.toBe(setError);

  expect(getError.context).toMatchObject({
    useCase: "investment.getInvestmentReinvestmentSettingsUseCase",
  });
  expect(setError.context).toMatchObject({
    useCase: "investment.setInvestmentReinvestmentSettingsUseCase",
  });
});

it("SHOULD rethrow unknown errors untouched", async () => {
  const plain = new Error("boom");

  jest.mocked(repository.getReinvestmentSettings).mockRejectedValueOnce(plain);

  await expect(
    getInvestmentReinvestmentSettingsUseCase(repositoriesMocks).execute({
      ownerId: "owner-1",
    }),
  ).rejects.toBe(plain);
});
