import { stockPalette } from "./stockAppearance";

it("SHOULD give a light AND a dark palette", () => {
  expect(stockPalette(true)).not.toEqual(stockPalette(false));
  expect(stockPalette(true).routineRowBackground).toBe("#1E232C");
});
