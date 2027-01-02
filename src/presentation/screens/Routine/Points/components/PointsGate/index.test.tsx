import { Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { PointsVM } from "../../hooks";
import PointsGate from "./";

function setup(vm: PointsVM) {
  render(
    <PointsGate vm={vm}>
      <Text>content</Text>
    </PointsGate>,
  );

  return vm;
}

function vmOf(overrides: Partial<PointsVM> = {}) {
  return {
    busy: false,
    familyName: "Silva",
    isError: false,
    isLoading: false,
    noFamily: false,
    onEmptyLink: jest.fn(),
    onEnable: jest.fn(),
    retry: jest.fn(),
    ui: { enabled: true, readOnly: false },
    ...overrides,
  } as unknown as PointsVM;
}

it("SHOULD draw the content WHEN points are on", () => {
  setup(vmOf());

  expect(screen.getByText("content")).toBeOnTheScreen();
});

it("SHOULD draw the loading state", () => {
  setup(vmOf({ isLoading: true }));

  expect(screen.getByTestId("routines.points.loading")).toBeOnTheScreen();
});

it("SHOULD draw the error with a retry", () => {
  const vm = setup(vmOf({ isError: true }));

  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(vm.retry).toHaveBeenCalled();
});

it("SHOULD draw the intro with Turn on for the family WHEN points are off", () => {
  const vm = setup(vmOf({ ui: { enabled: false, readOnly: false } as never }));

  fireEvent.press(screen.getByTestId("routines.points.enable"));

  expect(screen.getByTestId("routines.points.intro")).toBeOnTheScreen();
  expect(
    screen.getByText('routines.points.intro.enable {"family":"Silva"}'),
  ).toBeOnTheScreen();
  expect(vm.onEnable).toHaveBeenCalled();
  expect(screen.queryByText("content")).toBeNull();
});

it("SHOULD NOT offer to turn on an archived family", () => {
  setup(vmOf({ ui: { enabled: false, readOnly: true } as never }));

  expect(screen.queryByTestId("routines.points.enable")).toBeNull();
});

it("SHOULD draw the empty state for a user with no family", () => {
  const vm = setup(vmOf({ noFamily: true }));

  fireEvent.press(screen.getByTestId("routines.balance.empty-action"));

  expect(vm.onEmptyLink).toHaveBeenCalled();
});
