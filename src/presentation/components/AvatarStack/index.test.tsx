import { screen } from "@tests";

import { setup } from "./mocks/index.mocks";

const six = ["Ana", "Bia", "Caio", "Dani", "Eva", "Fabio"].map((name) => ({
  name,
}));

it("SHOULD draw one initial circle per person", () => {
  setup();

  expect(screen.getByTestId("stack-0-initial").props.children).toBe("A");
  expect(screen.getByTestId("stack-1-initial").props.children).toBe("B");
  expect(screen.queryByTestId("stack-more")).toBeNull();
});

it("SHOULD stop at four circles AND count the others as +N", () => {
  setup({ people: six });

  expect(screen.queryByTestId("stack-4")).toBeNull();
  expect(screen.getByTestId("stack-3")).toBeOnTheScreen();
  expect(screen.getByTestId("stack-more").props.children).toBe("+2");
});

it("SHOULD honour a custom maximum AND read the label for the whole stack", () => {
  setup({
    accessibilityLabel: "Assigned to Ana, Bia",
    max: 1,
    people: six.slice(0, 2),
  });

  expect(screen.getByTestId("stack").props.accessibilityLabel).toBe(
    "Assigned to Ana, Bia",
  );
  expect(screen.getByTestId("stack-more").props.children).toBe("+1");
});

it("SHOULD draw nothing WITHOUT people", () => {
  setup({ people: [] });

  expect(screen.queryByTestId("stack")).toBeNull();
});
