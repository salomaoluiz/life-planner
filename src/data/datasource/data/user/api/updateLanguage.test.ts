import UserModel from "@data/models/user/UserModel";
import { ConnectivityError, GenericError } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

import updateLanguage from "./updateLanguage";

jest.mock("@infrastructure/api", () => ({
  api: { patch: jest.fn() },
}));

const apiUser = {
  email: "test@example.com",
  families: [],
  id: "8a6e0804-2bd0-4672-b79d-d97027f9071a",
  language: "pt-BR",
  name: "Test User",
};

beforeEach(() => {
  jest.clearAllMocks();
});

it("SHOULD PATCH /v1/user/me with only the language and map the answer", async () => {
  jest.mocked(api.patch).mockResolvedValueOnce(apiUser);

  const result = await updateLanguage("pt-BR");

  expect(api.patch).toHaveBeenCalledWith("/v1/user/me", { language: "pt-BR" });
  expect(result).toEqual(UserModel.fromJSON(apiUser));
  expect(result.language).toBe("pt-BR");
});

it("SHOULD rethrow business errors", async () => {
  jest.mocked(api.patch).mockRejectedValueOnce(new ConnectivityError());

  await expect(updateLanguage("en-US")).rejects.toBeInstanceOf(
    ConnectivityError,
  );
});

it("SHOULD wrap unknown errors in GenericError with datasource context", async () => {
  jest.mocked(api.patch).mockRejectedValueOnce(new Error("boom"));

  const error = await updateLanguage("en-US").catch((e) => e);

  expect(error).toBeInstanceOf(GenericError);
  expect(error).toHaveProperty("context", {
    datasource: "UserDatasource - updateLanguage",
    error: expect.any(Error),
  });
});
