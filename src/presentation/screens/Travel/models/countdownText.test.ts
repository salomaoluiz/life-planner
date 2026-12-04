import countdownText from "./countdownText";

const t = jest.fn((key: string, params?: Record<string, unknown>) =>
  params ? `${key}:${JSON.stringify(params)}` : key,
);

it("SHOULD word every countdown", () => {
  expect(countdownText(null, t)).toBe("");
  expect(countdownText({ kind: "today" }, t)).toBe("travel.countdown.today");
  expect(countdownText({ kind: "tomorrow" }, t)).toBe(
    "travel.countdown.tomorrow",
  );
  expect(countdownText({ day: 2, kind: "day", total: 9 }, t)).toBe(
    'travel.countdown.day:{"day":2,"total":9}',
  );
  expect(countdownText({ count: 130, kind: "toGo" }, t)).toBe(
    'travel.countdown.days_other:{"count":130}',
  );
});
