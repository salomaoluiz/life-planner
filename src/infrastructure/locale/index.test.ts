import { getDeviceLocaleTag } from "./index";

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
