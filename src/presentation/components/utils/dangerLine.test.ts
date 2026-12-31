import { dangerLine } from "./dangerLine";

describe("dangerLine", () => {
  it("SHOULD return the expense color at 30% WHEN it is a hex", () => {
    expect(dangerLine({ border: "#111111", expense: "#FF0000" })).toBe(
      "rgba(255,0,0,0.3)",
    );
  });

  it("SHOULD return the border color WHEN the expense color is not a hex", () => {
    expect(dangerLine({ border: "#111111", expense: "red" })).toBe("#111111");
  });
});
