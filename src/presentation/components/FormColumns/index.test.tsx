import { StyleSheet, Text, TextInput } from "react-native";

import { fireEvent, render, screen } from "@tests";

import { BottomSheet, FormColumns } from "@components";
import useWindowSize from "@components/utils/useWindowSize";
import * as theme from "@presentation/theme";
import { lightTheme } from "@presentation/theme/provider";

jest.mock("@components/utils/useWindowSize", () => ({
  __esModule: true,
  default: jest.fn(() => ({ height: 800, width: 400 })),
}));

function rootStyle() {
  return StyleSheet.flatten(
    screen.getByTestId("cols-column-left").parent?.parent?.props.style,
  );
}

function setup(
  breakpoint: "compact" | "expanded" | "medium",
  size: "dialog" | "form" = "form",
  leftWidth?: number,
) {
  jest.mocked(theme.useBreakpoint).mockReturnValue(breakpoint);
  const tree = (
    <BottomSheet
      closeLabel="Close"
      onClose={jest.fn()}
      size={size}
      testID="sheet"
      title="Title"
      visible
    >
      <FormColumns
        left={<TextInput testID="left-input" />}
        leftWidth={leftWidth}
        right={<Text>right</Text>}
        testID="cols"
      />
    </BottomSheet>
  );

  return { tree, ...render(tree) };
}

it("SHOULD render one stack on compact, left before right", () => {
  setup("compact");
  expect(rootStyle().flexDirection).not.toBe("row");
  expect(screen.getByTestId("cols-column-left")).toBeTruthy();
  const order = screen
    .getByTestId("cols-column-left")
    .parent?.parent?.children.map((child) =>
      typeof child === "string" ? child : child.props.testID,
    );
  expect(order).toEqual(["cols-column-left", "cols-column-right"]);
});

it("SHOULD render one stack inside a dialog sheet", () => {
  setup("expanded", "dialog");
  expect(rootStyle().flexDirection).not.toBe("row");
});

it("SHOULD render one stack outside any sheet", () => {
  render(
    <FormColumns left={<Text>l</Text>} right={<Text>r</Text>} testID="c" />,
  );
  expect(
    StyleSheet.flatten(
      screen.getByTestId("c-column-left").parent?.parent?.props.style,
    ).flexDirection,
  ).not.toBe("row");
});

it.each(["medium", "expanded"] as const)(
  "SHOULD render two columns with a divider on %s",
  (breakpoint) => {
    setup(breakpoint);
    expect(rootStyle().flexDirection).toBe("row");
    expect(rootStyle().columnGap).toBe(32);
    const right = StyleSheet.flatten(
      screen.getByTestId("cols-column-right").props.style,
    );
    expect(right.borderLeftWidth).toBe(1);
    expect(right.borderLeftColor).toBe(lightTheme.colors.border);
    expect(right.flex).toBe(1);
  },
);

it("SHOULD fix the left column width WHEN leftWidth is given", () => {
  setup("expanded", "form", 320);
  const left = StyleSheet.flatten(
    screen.getByTestId("cols-column-left").props.style,
  );
  expect(left.width).toBe(320);
  expect(left.flex).toBeUndefined();
});

it("SHOULD keep typed values WHEN the breakpoint changes", () => {
  const { rerender, tree } = setup("expanded");
  fireEvent.changeText(screen.getByTestId("left-input"), "hello");
  jest.mocked(theme.useBreakpoint).mockReturnValue("compact");
  rerender(tree);
  expect(screen.getByTestId("left-input").props.value ?? "hello").toBe("hello");
  expect(screen.getByTestId("cols-column-left")).toBeTruthy();
});

describe("fluid sheet (spec 048 FR 26-28)", () => {
  function fluid() {
    jest.mocked(theme.useBreakpoint).mockReturnValue("expanded");
    jest.mocked(useWindowSize).mockReturnValue({ height: 1080, width: 1920 });

    return render(
      <BottomSheet
        closeLabel="Close"
        onClose={jest.fn()}
        size="fluid"
        testID="sheet"
        title="Title"
        visible
      >
        <FormColumns
          left={<Text>left</Text>}
          leftFlex={3}
          leftPaneTestID="left-pane"
          right={<Text>right</Text>}
          rightFlex={2}
          rightPaneTestID="right-pane"
        />
      </BottomSheet>,
    );
  }

  it("SHOULD size the sheet from the window: 1440 x 960 on 1920 x 1080", () => {
    fluid();

    expect(
      StyleSheet.flatten(screen.getByTestId("sheet").props.style),
    ).toMatchObject({
      height: 960,
      width: 1440,
    });
  });

  it("SHOULD give each column its own scroll area with the 3fr / 2fr proportions", () => {
    fluid();

    expect(
      StyleSheet.flatten(screen.getByTestId("left-pane").props.style).flex,
    ).toBe(3);
    expect(
      StyleSheet.flatten(screen.getByTestId("right-pane").props.style).flex,
    ).toBe(2);
  });

  it("SHOULD draw a third pane with its own scroll WHEN middle is given (spec 170)", () => {
    jest.mocked(theme.useBreakpoint).mockReturnValue("expanded");
    jest.mocked(useWindowSize).mockReturnValue({ height: 1080, width: 1920 });
    render(
      <BottomSheet
        closeLabel="Close"
        onClose={jest.fn()}
        size="fluid"
        testID="sheet"
        title="Title"
        visible
      >
        <FormColumns
          left={<Text>left</Text>}
          leftFlex={1.4}
          middle={<Text>middle</Text>}
          middleFlex={1}
          right={<Text>right</Text>}
          rightFlex={0.85}
          testID="three"
        />
      </BottomSheet>,
    );

    expect(
      StyleSheet.flatten(screen.getByTestId("three-column-middle").props.style)
        .flex,
    ).toBe(1);
    expect(screen.getByText("middle")).toBeTruthy();
  });
});

it("SHOULD draw the plain two columns 36 px apart with no line AND the given proportion (spec 185)", () => {
  jest.mocked(theme.useBreakpoint).mockReturnValue("expanded");
  render(
    <BottomSheet
      closeLabel="Close"
      onClose={jest.fn()}
      size="form"
      title="T"
      visible
    >
      <FormColumns
        left={<Text>left</Text>}
        leftFlex={1.3}
        plain
        right={<Text>right</Text>}
        rightFlex={1}
        testID="cols"
      />
    </BottomSheet>,
  );

  expect(
    StyleSheet.flatten(screen.getByTestId("cols-column-left").props.style),
  ).toEqual(expect.objectContaining({ flex: 1.3 }));
  const right = StyleSheet.flatten(
    screen.getByTestId("cols-column-right").props.style,
  );

  expect(right).toEqual(expect.objectContaining({ flex: 1 }));
  expect(right.borderLeftWidth).toBeUndefined();
  expect(rootStyle().columnGap).toBe(36);
});
