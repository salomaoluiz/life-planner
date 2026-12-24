import { screen, setup } from "./mocks/index.mocks";

it("SHOULD render children and anchor when visible is true", () => {
  setup({ visible: true });
  expect(screen.getByTestId("anchor")).toBeTruthy();
  expect(screen.getByTestId("child")).toBeTruthy();
});

it("SHOULD render the popover variant with its children", () => {
  setup({ variant: "popover", visible: true });
  expect(screen.getByTestId("child")).toBeTruthy();
});
