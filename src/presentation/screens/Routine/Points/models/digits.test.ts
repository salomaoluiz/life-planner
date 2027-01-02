import { digitsOnly } from "./digits";

it("SHOULD keep only digits, at most seven", () => {
  expect(digitsOnly("1a2.5-3")).toBe("1253");
  expect(digitsOnly("12345678")).toBe("1234567");
  expect(digitsOnly("")).toBe("");
});
