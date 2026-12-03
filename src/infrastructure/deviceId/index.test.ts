import { asyncStorage } from "@infrastructure/storage";

jest.mock("@infrastructure/uuid", () => ({ uuidv4: () => "new-device-id" }));
jest.mock("@infrastructure/storage", () => ({
  asyncStorage: { getString: jest.fn(), setString: jest.fn() },
  StorageKeys: { string: { DEVICE_ID: "@device_id" } },
}));

const getString = asyncStorage.getString as jest.Mock;
const setString = asyncStorage.setString as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
});

// A fresh module per test, so the in-memory id of an earlier test does not leak.
function load(): () => string {
  const loaded: { getDeviceId?: () => string } = {};

  jest.isolateModules(() => {
    loaded.getDeviceId = (
      jest.requireActual("./index") as { getDeviceId: () => string }
    ).getDeviceId;
  });

  return loaded.getDeviceId as () => string;
}

it("SHOULD create AND store a device id once, then reuse it from memory", () => {
  getString.mockReturnValue(null);
  const getDeviceId = load();

  expect(getDeviceId()).toBe("new-device-id");
  expect(getDeviceId()).toBe("new-device-id");
  expect(setString).toHaveBeenCalledTimes(1);
  expect(setString).toHaveBeenCalledWith("@device_id", "new-device-id");
});

it("SHOULD read the stored id of the install", () => {
  getString.mockReturnValue("stored-id");

  expect(load()()).toBe("stored-id");
  expect(setString).not.toHaveBeenCalled();
});
