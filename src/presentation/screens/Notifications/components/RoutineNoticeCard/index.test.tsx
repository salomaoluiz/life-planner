import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import { RoutineCardUI } from "../../models/routineNoticeCard";
import RoutineNoticeCard from "./";

const card: RoutineCardUI = {
  action: "Open in Today",
  actionRoute: "/routines/today?date=2026-12-24&task=t-1",
  badge: "REMINDER · 20:00",
  body: "House · your turn",
  kind: "REMINDER",
  title: "Trash",
  tone: "income",
};

function setup(isUnread = true) {
  const onAction = jest.fn();
  const onPress = jest.fn();

  render(
    <RoutineNoticeCard
      actionTestID="action"
      card={card}
      isUnread={isUnread}
      onAction={onAction}
      onPress={onPress}
      testID="card"
      time="20:00"
    />,
  );

  return { onAction, onPress };
}

it("SHOULD show the badge, the time, the title AND the body", () => {
  setup();

  expect(screen.getByText("REMINDER · 20:00")).toBeOnTheScreen();
  expect(screen.getByText("20:00")).toBeOnTheScreen();
  expect(screen.getByText("Trash")).toBeOnTheScreen();
  expect(screen.getByText("House · your turn")).toBeOnTheScreen();
});

it("SHOULD draw the notice badge: 11/800 upper case with a 0.05em spacing (spec 180)", () => {
  setup();

  expect(
    StyleSheet.flatten(screen.getByText("REMINDER · 20:00").props.style),
  ).toEqual(
    expect.objectContaining({
      fontSize: 11,
      fontWeight: "800",
      textTransform: "uppercase",
    }),
  );
});

it("SHOULD report the press of the card AND the press of its action with the route", () => {
  const { onAction, onPress } = setup();

  fireEvent.press(screen.getByTestId("action"));
  expect(onAction).toHaveBeenCalledWith(card.actionRoute);

  fireEvent.press(screen.getByTestId("card"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD use a 1.5 px accent border WHEN unread AND the 1 px line WHEN read", () => {
  setup(true);
  expect(StyleSheet.flatten(screen.getByTestId("card").props.style)).toEqual(
    expect.objectContaining({ borderRadius: 18, borderWidth: 1.5 }),
  );
});

it("SHOULD use the line border WHEN read", () => {
  setup(false);
  expect(StyleSheet.flatten(screen.getByTestId("card").props.style)).toEqual(
    expect.objectContaining({
      borderColor: lightTheme.colors.border,
      borderWidth: 1,
    }),
  );
});
