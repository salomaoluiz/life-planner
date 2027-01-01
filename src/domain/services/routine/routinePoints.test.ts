import {
  forWeight,
  pointsNeeded,
  rewardScale,
  ROUTINE_POINTS_BY_WEIGHT,
} from "./routinePoints";

// Keep in step with the API table (spec 189 FR 4).
describe("routinePoints", () => {
  it.each([
    [1, 5],
    [2, 10],
    [3, 20],
    [4, 35],
    [5, 50],
  ])("SHOULD give weight %s the points %s", (weight, points) => {
    expect(forWeight(weight)).toBe(points);
    expect(ROUTINE_POINTS_BY_WEIGHT[weight]).toBe(points);
  });

  it.each([0, 6, 2.5])("SHOULD give weight %s no points", (weight) => {
    expect(forWeight(weight)).toBeUndefined();
  });

  it("SHOULD say how many points are missing, never below zero", () => {
    expect(pointsNeeded(300, 220)).toBe(80);
    expect(pointsNeeded(120, 220)).toBe(0);
  });

  it("SHOULD read a reward in medium tasks, at least one", () => {
    expect(rewardScale(80)).toBe(4);
    expect(rewardScale(5)).toBe(1);
    expect(rewardScale(0)).toBe(0);
    expect(rewardScale(Number.NaN)).toBe(0);
  });
});
