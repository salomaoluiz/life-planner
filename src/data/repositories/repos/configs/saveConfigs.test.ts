import { StorageKeys } from "@infrastructure/storage";

import { mocks, setup, spies } from "./mocks/saveConfigs.mocks";

it("SHOULD write the configs in the device storage (not in the cache)", async () => {
  await setup();

  expect(spies.setString).toHaveBeenCalledTimes(1);
  expect(spies.setString).toHaveBeenCalledWith(
    StorageKeys.string.DEVICE_CONFIGS,
    JSON.stringify(mocks.configsModel),
  );
});
