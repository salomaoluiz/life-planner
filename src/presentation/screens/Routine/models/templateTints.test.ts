import { templateTint } from "./templateTints";

it.each([
  ["#0E6B4F", "#E3F4EC"],
  ["#b45309", "#FFF4E0"],
  ["#4F5BD5", "#E8EAFB"],
  ["#B42318", "#FDECEC"],
  ["#0B6E8A", "#E0F2F7"],
  ["#475467", "#EEF0F3"],
])("SHOULD tint the preset color %s with %s", (color, tint) => {
  expect(templateTint(color)).toBe(tint);
});

it("SHOULD mix any other color with 12% over white", () => {
  expect(templateTint("#000000")).toBe("#E0E0E0");
  expect(templateTint("#FFFFFF")).toBe("#FFFFFF");
});

it("SHOULD return an unreadable color untouched", () => {
  expect(templateTint("red")).toBe("red");
});
