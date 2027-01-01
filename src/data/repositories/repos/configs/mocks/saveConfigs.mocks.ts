import ConfigsModel from "@data/models/configs/ConfigsModel";
import { ThemeMode } from "@domain/entities/configs/ConfigsEntity";
import { asyncStorage } from "@infrastructure/storage";

import saveConfigs, { Params } from "../saveConfigs";

// region mocks
const defaultParams: Params = {
  language: "en-US",
  themeMode: ThemeMode.SYSTEM,
};

const configModelMock = new ConfigsModel({
  language: "en-US",
  themeMode: ThemeMode.SYSTEM,
}).toJSON();
// endregion mocks

// region spies
const setStringSpy = jest.spyOn(asyncStorage, "setString");
// endregion spies

beforeEach(() => {
  jest.clearAllMocks();
  setStringSpy.mockImplementation(() => undefined);
});

async function setup(props?: Partial<Params>) {
  return saveConfigs({ ...defaultParams, ...props });
}

const spies = {
  setString: setStringSpy,
};

const mocks = {
  configsModel: configModelMock,
  defaultParams,
};

export { mocks, setup, spies };
