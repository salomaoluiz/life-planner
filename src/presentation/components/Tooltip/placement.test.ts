import placeTooltip from "./placement";

const viewport = { height: 600, width: 1000 };
const bubble = { height: 40, width: 200 };
const base = { bubble, gap: 10, margin: 8, viewport };

it("SHOULD open below the anchor, right edges aligned", () => {
  const anchor = { bottom: 100, left: 780, right: 800, top: 80 };

  expect(placeTooltip({ ...base, anchor })).toEqual({
    arrowX: 190,
    left: 600,
    side: "below",
    top: 110,
  });
});

it("SHOULD flip above when it does not fit below", () => {
  const anchor = { bottom: 580, left: 780, right: 800, top: 560 };

  const result = placeTooltip({ ...base, anchor });

  expect(result?.side).toBe("above");
  expect(result?.top).toBe(510);
});

it("SHOULD shift right when it would cross the left edge", () => {
  const anchor = { bottom: 100, left: 20, right: 40, top: 80 };

  const result = placeTooltip({ ...base, anchor });

  expect(result?.left).toBe(8);
  expect(result?.arrowX).toBe(22);
});

it("SHOULD shift left when it would cross the right edge", () => {
  const anchor = { bottom: 100, left: 980, right: 1100, top: 80 };

  expect(placeTooltip({ ...base, anchor })?.left).toBe(792);
});

it("SHOULD keep the arrow inside the bubble corners", () => {
  const anchor = { bottom: 100, left: 0, right: 12, top: 80 };

  expect(placeTooltip({ ...base, anchor })?.arrowX).toBe(10);
});

it("SHOULD return nothing for a missing, empty or off-screen anchor", () => {
  expect(placeTooltip({ ...base })).toBeUndefined();
  expect(
    placeTooltip({
      ...base,
      anchor: { bottom: 0, left: 0, right: 0, top: 0 },
    }),
  ).toBeUndefined();
  expect(
    placeTooltip({
      ...base,
      anchor: { bottom: 100, left: 2000, right: 2020, top: 80 },
    }),
  ).toBeUndefined();
});
