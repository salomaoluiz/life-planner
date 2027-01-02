import { validateGoal } from "./goalForm";

it("SHOULD accept 1 to 1 000 000 points and a reward of 1 to 80 characters", () => {
  expect(validateGoal({ points: "1500", reward: "Dinner out" })).toEqual({});
  expect(validateGoal({ points: "1000000", reward: "x".repeat(80) })).toEqual(
    {},
  );
});

it("SHOULD refuse points out of range", () => {
  expect(validateGoal({ points: "", reward: "x" }).points).toBeDefined();
  expect(validateGoal({ points: "0", reward: "x" }).points).toBeDefined();
  expect(validateGoal({ points: "1000001", reward: "x" }).points).toBeDefined();
});

it("SHOULD refuse an empty or too long reward", () => {
  expect(validateGoal({ points: "10", reward: "  " }).reward).toBeDefined();
  expect(
    validateGoal({ points: "10", reward: "x".repeat(81) }).reward,
  ).toBeDefined();
});
