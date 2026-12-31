import ConfigsModel from "@data/models/configs/ConfigsModel";
import { ConfigsRepository } from "@domain/repositories/configs";
import { asyncStorage, StorageKeys } from "@infrastructure/storage";

export type Params = Parameters<ConfigsRepository["saveConfigs"]>[0];

async function saveConfigs(params: Params) {
  const model = new ConfigsModel({
    language: params.language,
    themeMode: params.themeMode,
  });

  asyncStorage.setString(
    StorageKeys.string.DEVICE_CONFIGS,
    JSON.stringify(model.toJSON()),
  );
}

export default saveConfigs;
