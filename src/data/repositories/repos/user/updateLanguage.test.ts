import { datasourcesMocks } from "@data/datasource/mocks/listDatasources.mocks";
import UserModel from "@data/models/user/UserModel";
import cache, { CacheStringKeys } from "@infrastructure/cache";

import updateLanguage from "./updateLanguage";

const userModel = new UserModel({
  email: "test@gmail.com",
  id: "05ff9a60-a7a4-44f7-a1d6-d82ce68fc9b6",
  language: "pt-BR",
  name: "Test User",
});

const setCacheSpy = jest.spyOn(cache, "set");

beforeEach(() => {
  jest.clearAllMocks();
  setCacheSpy.mockImplementation(() => undefined);
});

it("SHOULD call the datasource, refresh the cached profile and return the entity", async () => {
  jest
    .mocked(datasourcesMocks.userDatasource.updateLanguage)
    .mockResolvedValue(userModel);

  const result = await updateLanguage("pt-BR", datasourcesMocks);

  expect(datasourcesMocks.userDatasource.updateLanguage).toHaveBeenCalledWith(
    "pt-BR",
  );
  expect(setCacheSpy).toHaveBeenCalledWith(
    CacheStringKeys.CACHE_USER_DATA,
    userModel.toJSON(),
  );
  expect(result).toMatchObject({ id: userModel.id, language: "pt-BR" });
});

it("SHOULD propagate a datasource failure without touching the cache", async () => {
  const error = new Error("boom");
  jest
    .mocked(datasourcesMocks.userDatasource.updateLanguage)
    .mockRejectedValue(error);

  await expect(updateLanguage("en-US", datasourcesMocks)).rejects.toBe(error);
  expect(setCacheSpy).not.toHaveBeenCalled();
});
