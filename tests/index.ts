import { render, screen } from "@testing-library/react-native";
import React from "react";

interface RenderOptions {
  wrapper: React.FunctionComponent<{ children: React.ReactElement }>;
}

function customRender(
  component: React.JSX.Element,
  options?: Partial<RenderOptions>,
) {
  return render(component, options);
}

// react-native-paper components are mocked as <View>, so RNTL's getByText
// cannot see their string children; match on the children prop instead.
function hasText(text: string) {
  return screen.UNSAFE_queryAllByProps({ children: text }).length > 0;
}

// Like `hasText`, but matches a text that contains `part` (a key that is rendered with its interpolation values).
function hasTextContaining(part: string) {
  return (
    screen.UNSAFE_root.findAll(
      (node) =>
        typeof node.props.children === "string" &&
        node.props.children.includes(part),
    ).length > 0
  );
}

// Switches the globally mocked `useTheme` to the dark theme. Returns a
// function that restores the light theme (call it in `afterEach`).
function mockDarkTheme() {
  const { useTheme } = jest.requireMock("@presentation/theme");
  const { ThemeMode } = jest.requireActual(
    "@domain/entities/configs/ConfigsEntity",
  );
  const { lightTheme } = jest.requireActual("@presentation/theme/provider");
  const { colors } = jest.requireActual("@presentation/theme/constants");
  const light = useTheme();

  useTheme.mockReturnValue({
    isDark: true,
    setThemeMode: jest.fn(),
    theme: { ...lightTheme, colors: colors.dark, dark: true },
    themeMode: ThemeMode.DARK,
  });

  return () => useTheme.mockReturnValue(light);
}

function suppressConsoleError() {
  const errorSpy = jest
    .spyOn(global.console, "error")
    .mockImplementation(() => {
      // do nothing
    });

  return () => errorSpy.mockRestore();
}

export {
  act,
  fireEvent,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react-native";
export {
  hasText,
  hasTextContaining,
  mockDarkTheme,
  customRender as render,
  suppressConsoleError,
};
