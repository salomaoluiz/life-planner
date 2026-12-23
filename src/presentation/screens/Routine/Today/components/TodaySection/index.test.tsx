import { Text } from "react-native";

import { fireEvent, render, screen } from "@tests";

import TodaySection from "./index";

it("SHOULD show a plain heading AND its rows", () => {
  render(
    <TodaySection testID="section" title="Morning">
      <Text>row</Text>
    </TodaySection>,
  );

  expect(screen.getByText("Morning")).toBeOnTheScreen();
  expect(screen.getByText("row")).toBeOnTheScreen();
});

it("SHOULD hide the rows of a closed collapsible section AND open it on press", () => {
  const onToggle = jest.fn();
  const { rerender } = render(
    <TodaySection
      collapsible={{ onToggle, open: false, toggleTestID: "toggle" }}
      title="Done and skipped · 3"
    >
      <Text>row</Text>
    </TodaySection>,
  );

  expect(screen.queryByText("row")).toBeNull();

  fireEvent.press(screen.getByTestId("toggle"));
  expect(onToggle).toHaveBeenCalledTimes(1);

  rerender(
    <TodaySection
      collapsible={{ onToggle, open: true, toggleTestID: "toggle" }}
      title="Done and skipped · 3"
    >
      <Text>row</Text>
    </TodaySection>,
  );
  expect(screen.getByText("row")).toBeOnTheScreen();
});
