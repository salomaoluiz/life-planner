import { pointsValue, toRewardInput, validateReward } from "./rewardForm";

const valid = { description: "", name: "Movie", points: "30" };

it("SHOULD accept a reward with a name and points from 1 to 100 000", () => {
  expect(validateReward(valid)).toEqual({});
  expect(validateReward({ ...valid, points: "100000" })).toEqual({});
});

it("SHOULD refuse an empty or too long name", () => {
  expect(validateReward({ ...valid, name: "   " }).name).toBeDefined();
  expect(validateReward({ ...valid, name: "x".repeat(61) }).name).toBeDefined();
  expect(
    validateReward({ ...valid, name: "x".repeat(60) }).name,
  ).toBeUndefined();
});

it("SHOULD refuse points out of range", () => {
  expect(validateReward({ ...valid, points: "" }).points).toBeDefined();
  expect(validateReward({ ...valid, points: "0" }).points).toBeDefined();
  expect(validateReward({ ...valid, points: "100001" }).points).toBeDefined();
});

it("SHOULD turn the text into a number", () => {
  expect(pointsValue("")).toBe(0);
  expect(pointsValue("45")).toBe(45);
});

it("SHOULD trim the input AND drop an empty description", () => {
  expect(
    toRewardInput({ description: "  ", name: " Movie ", points: "30" }),
  ).toEqual({ description: undefined, name: "Movie", points: 30 });
  expect(
    toRewardInput({ description: " Friday ", name: "Movie", points: "30" })
      .description,
  ).toBe("Friday");
});
