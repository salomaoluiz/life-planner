import inboxMaxWidth from "./inboxWidth";

it("SHOULD be 70% of the window with a 960 px floor", () => {
  expect(inboxMaxWidth(1280, 240, true)).toBe(960);
  expect(inboxMaxWidth(1920, 240, true)).toBe(1344);
});

it("SHOULD never be wider than the window without a rail OR wider than the area right of the rail", () => {
  expect(inboxMaxWidth(900, 240, false)).toBe(900);
  expect(inboxMaxWidth(1024, 240, true)).toBe(784);
  expect(inboxMaxWidth(390, 240, false)).toBe(390);
});
