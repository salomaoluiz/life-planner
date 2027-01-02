import { fireEvent, render, screen } from "@tests";

import OccurrenceCommentBadge from "./index";

const onPress = jest.fn();

beforeEach(() => jest.clearAllMocks());

it("SHOULD render nothing WHEN the occurrence has no comments", () => {
  render(<OccurrenceCommentBadge onPress={onPress} testID="badge" />);

  expect(screen.queryByTestId("badge")).toBeNull();
});

it("SHOULD show the count AND open the conversation", () => {
  render(
    <OccurrenceCommentBadge
      comments={{ count: 3, unread: false }}
      onPress={onPress}
      testID="badge"
    />,
  );

  fireEvent.press(screen.getByTestId("badge"));

  expect(screen.getByText("3")).toBeTruthy();
  expect(onPress).toHaveBeenCalledTimes(1);
});

it("SHOULD say in the spoken label that there are new ones", () => {
  render(
    <OccurrenceCommentBadge
      comments={{ count: 2, unread: true }}
      onPress={onPress}
      testID="badge"
    />,
  );

  expect(screen.getByTestId("badge").props.accessibilityLabel).toContain(
    "routines.comments.unreadA11y",
  );
});
