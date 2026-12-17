import {
  ApiBusinessError,
  FamilyArchived,
  FinancialOwnerNotAllowed,
  ReinvestmentInvalidAccount,
  ReinvestmentInvalidCategory,
} from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import investmentApi from "./index";

jest.mock("@infrastructure/api", () => ({
  api: {
    delete: jest.fn(),
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
  },
}));

const settings = {
  accountId: "acc-1",
  categoryId: "cat-1",
  enabled: true,
  owner: "USER",
  ownerId: "owner-1",
  preview: {
    amountCents: 30000,
    missingFxCount: 0,
    month: "2026-12",
    receivedCents: 28430,
  },
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD GET the settings of one owner AND map the preview", async () => {
  jest.mocked(api.get).mockResolvedValueOnce(settings);

  const result = await investmentApi.getReinvestmentSettings({
    ownerId: "owner-1",
  });

  expect(api.get).toHaveBeenCalledWith(
    "/v1/investments/reinvestment-settings?ownerId=owner-1",
  );
  expect(result).toMatchObject({
    categoryId: "cat-1",
    enabled: true,
    preview: { amountCents: 30000, receivedCents: 28430 },
  });
});

it("SHOULD PUT the settings with null for a cleared default AND the owner in the query", async () => {
  jest.mocked(api.put).mockResolvedValueOnce(settings);

  await investmentApi.setReinvestmentSettings({
    accountId: null,
    categoryId: "cat-1",
    enabled: true,
    ownerId: "owner-1",
  });

  expect(api.put).toHaveBeenCalledWith(
    "/v1/investments/reinvestment-settings?ownerId=owner-1",
    { accountId: null, categoryId: "cat-1", enabled: true },
  );
});

it("SHOULD map 422 INVALID_CATEGORY AND INVALID_ACCOUNT, plus the shared refusals", async () => {
  const params = { enabled: true, ownerId: "owner-1" };

  jest
    .mocked(api.put)
    .mockRejectedValueOnce(
      new ApiBusinessError(
        "Invalid category",
        422,
        {},
        { code: "INVALID_CATEGORY" },
      ),
    );
  await expect(
    investmentApi.setReinvestmentSettings(params),
  ).rejects.toBeInstanceOf(ReinvestmentInvalidCategory);

  jest
    .mocked(api.put)
    .mockRejectedValueOnce(
      new ApiBusinessError(
        "Invalid account",
        422,
        {},
        { code: "INVALID_ACCOUNT" },
      ),
    );
  await expect(
    investmentApi.setReinvestmentSettings(params),
  ).rejects.toBeInstanceOf(ReinvestmentInvalidAccount);

  jest
    .mocked(api.put)
    .mockRejectedValueOnce(new ApiBusinessError("Family is archived", 422));
  await expect(
    investmentApi.setReinvestmentSettings(params),
  ).rejects.toBeInstanceOf(FamilyArchived);

  jest
    .mocked(api.get)
    .mockRejectedValueOnce(new ApiBusinessError("Forbidden", 403));
  await expect(
    investmentApi.getReinvestmentSettings({ ownerId: "owner-1" }),
  ).rejects.toBeInstanceOf(FinancialOwnerNotAllowed);
});
