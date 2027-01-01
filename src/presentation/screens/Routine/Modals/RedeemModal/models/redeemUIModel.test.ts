import { confirmerNames, redeemLines } from "./redeemUIModel";

function t(key: string) {
  return key.split(".").pop() as string;
}

it("SHOULD show the available amount, the reward and what is left", () => {
  expect(
    redeemLines(220, 120, t as never, new Intl.NumberFormat("en-US")),
  ).toEqual(["• available: 220", "• cost: −120", "• after: 100"]);
});

it("SHOULD list who can confirm", () => {
  expect(confirmerNames(["Ana", "Carla"], "en-US")).toBe("Ana or Carla");
  expect(confirmerNames(["Ana"], "en-US")).toBe("Ana");
});
