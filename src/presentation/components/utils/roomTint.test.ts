import { roomTintFor } from "./roomTint";

describe("roomTintFor", () => {
  it("SHOULD return the exact light tint WHEN the theme is light", () => {
    expect(roomTintFor("#C2410C", false)).toBe("#FFEDE0");
  });

  it("SHOULD return the color at 16% WHEN the theme is dark", () => {
    expect(roomTintFor("#FF0000", true)).toBe("rgba(255,0,0,0.16)");
  });

  it("SHOULD return the color itself WHEN it is dark and not a hex", () => {
    expect(roomTintFor("red", true)).toBe("red");
  });
});
