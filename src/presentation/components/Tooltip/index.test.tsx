import { act, fireEvent, screen } from "@testing-library/react-native";
import { Pressable, Text } from "react-native";

import { render } from "@tests";

import { isWeb } from "@utils/platform";

import Tooltip from "./index";

jest.mock("@utils/platform", () => ({ isWeb: jest.fn() }));

function setup(content?: React.ReactNode) {
  return render(
    <Tooltip content={content} testID="bubble">
      <Text testID="child">child</Text>
    </Tooltip>,
  );
}

it("SHOULD show the content on hover and hide it on leave in web mode", () => {
  jest.mocked(isWeb).mockReturnValue(true);
  setup(<Text>lines</Text>);

  expect(screen.queryByTestId("bubble")).toBeNull();

  fireEvent(screen.getByTestId("child").parent!.parent!, "hoverIn");
  expect(screen.getByTestId("bubble")).toBeTruthy();

  fireEvent(screen.getByTestId("child").parent!.parent!, "hoverOut");
  expect(screen.queryByTestId("bubble")).toBeNull();
});

it("SHOULD render only the children on native or without content", () => {
  jest.mocked(isWeb).mockReturnValue(false);
  setup(<Text>lines</Text>);
  expect(screen.getByTestId("child")).toBeTruthy();

  jest.mocked(isWeb).mockReturnValue(true);
  setup(undefined);
  expect(screen.queryByTestId("bubble")).toBeNull();
});

// RN's Pressable does not forward onFocus to the host view under jest (react-native-web does).
it("SHOULD show the content while a child has the keyboard focus (spec 059)", () => {
  jest.mocked(isWeb).mockReturnValue(true);
  setup(<Text>lines</Text>);
  const anchor = screen.UNSAFE_getByType(Pressable);

  act(() => anchor.props.onFocus());
  expect(screen.getByTestId("bubble")).toBeTruthy();

  act(() => anchor.props.onBlur());
  expect(screen.queryByTestId("bubble")).toBeNull();
});

it("SHOULD hide the bubble when the page scrolls or the window resizes (fix-4)", () => {
  const listeners: Record<string, () => void> = {};
  const win = window as unknown as Record<string, unknown>;
  win.addEventListener = (name: string, fn: () => void) => {
    listeners[name] = fn;
  };
  win.removeEventListener = jest.fn();
  jest.mocked(isWeb).mockReturnValue(true);
  setup(<Text>lines</Text>);
  const anchor = screen.UNSAFE_getByType(Pressable);

  act(() => anchor.props.onHoverIn());
  expect(screen.getByTestId("bubble")).toBeTruthy();
  act(() => listeners.scroll());
  expect(screen.queryByTestId("bubble")).toBeNull();

  act(() => anchor.props.onHoverIn());
  act(() => listeners.resize());
  expect(screen.queryByTestId("bubble")).toBeNull();

  delete win.addEventListener;
  delete win.removeEventListener;
});
