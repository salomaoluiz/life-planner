import ConfigsModel from "@data/models/configs/ConfigsModel";
import { ThemeMode } from "@domain/entities/configs/ConfigsEntity";
import cache from "@infrastructure/cache";
import * as locale from "@infrastructure/locale";
import { asyncStorage } from "@infrastructure/storage";

import getConfigs from "../getConfigs";

// region mocks
const configModelMock = new ConfigsModel({
  language: "en-US",
  themeMode: ThemeMode.SYSTEM,
}).toJSON();

// endregion mocks

// region spies
const getCacheSpy = jest.spyOn(cache, "get");
const invalidateCacheSpy = jest.spyOn(cache, "invalidate");
const getStringSpy = jest.spyOn(asyncStorage, "getString");
const setStringSpy = jest.spyOn(asyncStorage, "setString");
const deviceLocaleSpy = jest.spyOn(locale, "getDeviceLocaleTag");
// endregion spies

beforeEach(() => {
  jest.clearAllMocks();
  getStringSpy.mockReturnValue(null);
  setStringSpy.mockImplementation(() => undefined);
  invalidateCacheSpy.mockImplementation(() => undefined);
  getCacheSpy.mockReturnValue(undefined);
  deviceLocaleSpy.mockReturnValue("en-US");
});

async function setup() {
  return getConfigs();
}

async function setupThrowable() {
  try {
    await setup();
  } catch (error) {
    return error;
  }
}

const spies = {
  deviceLocale: deviceLocaleSpy,
  getCache: getCacheSpy,
  getString: getStringSpy,
  invalidateCache: invalidateCacheSpy,
  setString: setStringSpy,
};

const mocks = {
  configsModel: configModelMock,
};

export { mocks, setup, setupThrowable, spies };
