import { roomFields, roomPalette } from "./roomAppearance";

describe("roomPalette", () => {
  it("SHOULD return the light palette WHEN the theme is light", () => {
    expect(roomPalette(false).amber).toBe("#B54708");
  });

  it("SHOULD return the dark palette WHEN the theme is dark", () => {
    expect(roomPalette(true).amber).toBe("#F5B94A");
  });
});

describe("roomFields", () => {
  it("SHOULD return the color and the icon", () => {
    expect(roomFields("#6D28D9", "home")).toEqual({
      color: "#6D28D9",
      icon: "home",
    });
  });
});
