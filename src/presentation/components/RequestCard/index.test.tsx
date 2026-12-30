import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import RequestCard from "./index";

function style(testID: string) {
  return StyleSheet.flatten(screen.getByTestId(testID).props.style);
}

const accept = jest.fn();
const refuse = jest.fn();
const props = {
  accept: { label: "Accept", onPress: accept, testID: "accept" },
  avatarName: "Marina",
  expires: "Expires today 20:00",
  meta: "Pass · today 20:00",
  note: "Late today.",
  refuse: { label: "Refuse", onPress: refuse, testID: "refuse" },
  testID: "card",
  title: "Marina asks you to take Trash",
};

beforeEach(() => jest.clearAllMocks());

it("SHOULD be a row with radius 14, padding 12x14, gap 12, a 36 avatar AND 44 px buttons (wide)", () => {
  render(<RequestCard {...props} />);

  expect(style("card")).toEqual(
    expect.objectContaining({
      backgroundColor: lightTheme.colors.background,
      borderRadius: 14,
      flexDirection: "row",
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
    }),
  );
  expect(style("card-avatar")).toEqual(
    expect.objectContaining({ height: 36, width: 36 }),
  );
  expect(style("accept")).toEqual(
    expect.objectContaining({ borderRadius: 12, height: 44 }),
  );
  expect(style("card-title")).toEqual(
    expect.objectContaining({ fontSize: 14, fontWeight: "800" }),
  );
  expect(style("card-meta")).toEqual(
    expect.objectContaining({ fontSize: 12, fontWeight: "700" }),
  );
  expect(style("card-note")).toEqual(
    expect.objectContaining({ fontSize: 13, fontWeight: "600" }),
  );
  expect(style("card-expires")).toEqual(
    expect.objectContaining({
      color: lightTheme.colors.warning,
      fontSize: 12,
      fontWeight: "700",
    }),
  );
  expect(screen.getByTestId("card-note").props.children).toBe("“Late today.”");
  fireEvent.press(screen.getByTestId("accept"));
  fireEvent.press(screen.getByTestId("refuse"));
  expect(accept).toHaveBeenCalledTimes(1);
  expect(refuse).toHaveBeenCalledTimes(1);
});

it("SHOULD be a column with radius 12, padding 12, gap 8 AND a 32 avatar WHEN compact", () => {
  render(<RequestCard {...props} compact />);

  expect(style("card")).toEqual(
    expect.objectContaining({
      borderRadius: 12,
      flexDirection: "column",
      gap: 8,
      paddingHorizontal: 12,
    }),
  );
  expect(style("card-avatar")).toEqual(
    expect.objectContaining({ height: 32, width: 32 }),
  );
  expect(style("accept").flex).toBe(1);
  expect(style("refuse").flex).toBe(1);
});

it("SHOULD show the two sides of a swap as chips (wide) AND as lines (compact)", () => {
  const chips: [string, string] = ["You take: A", "Pedro takes: B"];
  const { unmount } = render(<RequestCard {...props} chips={chips} />);

  expect(screen.getByText("You take: A")).toBeTruthy();
  expect(screen.getByText("Pedro takes: B")).toBeTruthy();
  unmount();
  render(<RequestCard {...props} chips={chips} compact />);
  expect(screen.getByText("You take: A")).toBeTruthy();
});

it("SHOULD not press WHEN the action is disabled", () => {
  render(
    <RequestCard {...props} accept={{ ...props.accept, disabled: true }} />,
  );
  fireEvent.press(screen.getByTestId("accept"));
  expect(accept).not.toHaveBeenCalled();
});
