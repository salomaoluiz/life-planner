import { getDeviceLocaleTag } from "./index";

const devFlag = (globalThis as { __DEV__?: boolean }).__DEV__;

afterEach(() => {
  (globalThis as { __DEV__?: boolean }).__DEV__ = devFlag;
  delete process.env.EXPO_PUBLIC_E2E_LOGIN;
});

it("SHOULD pin en-US WHEN the dev-only E2E login flag is on", () => {
  (globalThis as { __DEV__?: boolean }).__DEV__ = true;
  process.env.EXPO_PUBLIC_E2E_LOGIN = "true";
  const spy = jest
    .spyOn(Intl, "DateTimeFormat")
    .mockReturnValue({ resolvedOptions: () => ({ locale: "pt-BR" }) } as never);

  expect(getDeviceLocaleTag()).toBe("en-US");
  spy.mockRestore();
});

it("SHOULD return the resolved Intl locale", () => {
  const spy = jest
    .spyOn(Intl, "DateTimeFormat")
    .mockReturnValue({ resolvedOptions: () => ({ locale: "pt-BR" }) } as never);

  expect(getDeviceLocaleTag()).toBe("pt-BR");
  spy.mockRestore();
});

it("SHOULD fall back to en-US WHEN Intl throws", () => {
  const spy = jest.spyOn(Intl, "DateTimeFormat").mockImplementation(() => {
    throw new Error("no intl");
  });

  expect(getDeviceLocaleTag()).toBe("en-US");
  spy.mockRestore();
});
