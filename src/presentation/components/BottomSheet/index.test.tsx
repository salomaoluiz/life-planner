import {
  AccessibilityInfo,
  Modal,
  Platform,
  StyleSheet,
  Text,
} from "react-native";

import { act, fireEvent, render, screen, waitFor, within } from "@tests";

import { BottomSheet, useSheetLayout } from "@components";
import { lightTheme } from "@presentation/theme/provider";
import { isWeb } from "@utils/platform";

import { onClose, setup } from "./mocks/index.mocks";

jest.mock("@utils/platform", () => ({ isWeb: jest.fn() }));

function stubDocument() {
  const handlers: Record<string, (event: { key: string }) => void> = {};
  const documentStub = {
    addEventListener: jest.fn((type: string, handler: never) => {
      handlers[type] = handler;
    }),
    removeEventListener: jest.fn(),
  };
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: documentStub,
  });

  return { documentStub, handlers };
}

afterEach(() => {
  jest.mocked(isWeb).mockReset();
  Reflect.deleteProperty(globalThis, "document");
});

it("SHOULD use 20 px padding in header, body and footer", () => {
  setup({ footer: <Text>footer</Text> });
  expect(
    StyleSheet.flatten(
      screen.getByTestId("sheet-body").props.contentContainerStyle,
    ).padding,
  ).toBe(20);
  expect(
    StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style).padding,
  ).toBe(20);
});

it("SHOULD theme the scrollbar on web", () => {
  jest.mocked(isWeb).mockReturnValue(true);
  stubDocument();
  setup();
  expect(
    StyleSheet.flatten(screen.getByTestId("sheet-body").props.style),
  ).toEqual(
    expect.objectContaining({
      scrollbarColor: `${lightTheme.colors.border} transparent`,
    }),
  );
});

it("SHOULD call onClose WHEN Escape is pressed on web", () => {
  jest.mocked(isWeb).mockReturnValue(true);
  const { handlers } = stubDocument();
  setup();
  handlers.keydown({ key: "Escape" });
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD close only the top-most sheet WHEN Escape is pressed with stacked sheets", () => {
  jest.mocked(isWeb).mockReturnValue(true);
  const { documentStub } = stubDocument();
  const handlers: ((event: { key: string }) => void)[] = [];
  documentStub.addEventListener.mockImplementation((_type, handler) => {
    handlers.push(handler as never);
  });
  const parentClose = jest.fn();
  const childClose = jest.fn();
  render(
    <>
      <BottomSheet closeLabel="Close" onClose={parentClose} title="A" visible>
        <Text>a</Text>
      </BottomSheet>
      <BottomSheet closeLabel="Close" onClose={childClose} title="B" visible>
        <Text>b</Text>
      </BottomSheet>
    </>,
  );

  handlers.forEach((handler) => handler({ key: "Escape" }));

  expect(childClose).toHaveBeenCalledTimes(1);
  expect(parentClose).not.toHaveBeenCalled();
});

it("SHOULD ignore other keys on web", () => {
  jest.mocked(isWeb).mockReturnValue(true);
  const { handlers } = stubDocument();
  setup();
  handlers.keydown({ key: "Enter" });
  expect(onClose).not.toHaveBeenCalled();
});

it("SHOULD NOT listen WHEN not visible or on native, and SHOULD remove the listener on unmount", () => {
  jest.mocked(isWeb).mockReturnValue(true);
  const { documentStub } = stubDocument();
  setup({ visible: false });
  expect(documentStub.addEventListener).not.toHaveBeenCalled();

  jest.mocked(isWeb).mockReturnValue(false);
  setup();
  expect(documentStub.addEventListener).not.toHaveBeenCalled();

  jest.mocked(isWeb).mockReturnValue(true);
  screen.unmount();
  setup();
  screen.unmount();
  expect(documentStub.removeEventListener).toHaveBeenCalledWith(
    "keydown",
    expect.any(Function),
  );
});

it("SHOULD render nothing WHEN not visible", () => {
  setup({ visible: false });
  expect(screen.queryByTestId("sheet")).toBeNull();
});

it("SHOULD render the subtitle under the title WHEN given", () => {
  setup({ subtitle: "Silva family" });
  expect(screen.getByTestId("sheet-subtitle").props.children).toBe(
    "Silva family",
  );
});

it("SHOULD render the leading slot before the title WHEN given (spec 173)", () => {
  setup({ leading: <Text>tile</Text> });
  expect(screen.getByText("tile")).toBeOnTheScreen();
});

it("SHOULD not render a subtitle by default", () => {
  setup();
  expect(screen.queryByTestId("sheet-subtitle")).toBeNull();
});

it("SHOULD render title, body and a header close button", () => {
  setup();
  expect(screen.getByTestId("sheet-title").props.children).toBe("New item");
  expect(screen.getByText("body")).toBeTruthy();
  expect(screen.getByTestId("sheet-close").props.accessibilityLabel).toBe(
    "Close",
  );
});

it("SHOULD close via the close button, backdrop and Android back exactly once each", () => {
  setup();
  fireEvent.press(screen.getByTestId("sheet-close"));
  fireEvent.press(screen.getByTestId("sheet-backdrop"));
  act(() => screen.UNSAFE_getByType(Modal).props.onRequestClose());
  expect(onClose).toHaveBeenCalledTimes(3);
});

it("SHOULD close on a swipe down on the grabber but not on a short drag", () => {
  setup();
  const grabber = screen.getByTestId("sheet-grabber", {
    includeHiddenElements: true,
  });
  function touchEvent(y: number) {
    const touch = {
      currentPageX: 0,
      currentPageY: y,
      currentTimeStamp: 1,
      previousPageX: 0,
      previousPageY: 0,
      previousTimeStamp: 1,
      startPageX: 0,
      startPageY: 0,
      startTimeStamp: 1,
      touchActive: true,
    };
    return {
      nativeEvent: {},
      touchHistory: {
        indexOfSingleActiveTouch: 0,
        mostRecentTimeStamp: 1,
        numberActiveTouches: 1,
        touchBank: [touch],
      },
    };
  }
  function move(dy: number) {
    grabber.props.onResponderGrant(touchEvent(0));
    grabber.props.onResponderMove(touchEvent(dy));
    grabber.props.onResponderRelease(touchEvent(dy));
  }
  move(20);
  expect(onClose).not.toHaveBeenCalled();
  move(120);
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD render the sticky footer WHEN given", () => {
  setup({ footer: <Text>footer</Text> });
  expect(screen.getByTestId("sheet-footer")).toBeTruthy();
  expect(screen.getByText("footer")).toBeTruthy();
});

it("SHOULD not render a footer area WHEN none is given", () => {
  setup();
  expect(screen.queryByTestId("sheet-footer")).toBeNull();
});

it("SHOULD use top radius sheet and surface on compact, capped at 90% height", () => {
  setup();
  const style = StyleSheet.flatten(screen.getByTestId("sheet").props.style);
  expect(style.backgroundColor).toBe(lightTheme.colors.surface);
  expect(style.borderTopLeftRadius).toBe(lightTheme.sizes.borderRadius.sheet);
  expect(style.maxHeight).toBe("90%");
});

it.each(["medium", "expanded"] as const)(
  "SHOULD be a centered 480 px dialog on %s",
  (breakpoint) => {
    setup({}, breakpoint);
    const style = StyleSheet.flatten(screen.getByTestId("sheet").props.style);
    expect(style.maxWidth).toBe(480);
    expect(style.borderRadius).toBe(lightTheme.sizes.borderRadius.lg);
  },
);

it("SHOULD render without a Modal WHEN inline", () => {
  setup({ presentation: "inline" });
  expect(screen.UNSAFE_queryAllByType(Modal)).toHaveLength(0);
  expect(screen.getByTestId("sheet")).toBeTruthy();
});

it("SHOULD render the sheet on Android without extra keyboard padding", () => {
  const original = Platform.OS;
  Object.defineProperty(Platform, "OS", {
    configurable: true,
    value: "android",
  });
  try {
    setup();
    expect(screen.getByTestId("sheet")).toBeTruthy();
  } finally {
    Object.defineProperty(Platform, "OS", {
      configurable: true,
      value: original,
    });
  }
});

it("SHOULD respect reduce motion by not animating", async () => {
  jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(true);
  setup();
  await waitFor(() => expect(screen.getByTestId("sheet")).toBeTruthy());
});

function LayoutProbe() {
  return <Text testID="probe">{useSheetLayout().columns}</Text>;
}

it.each([
  ["medium", 720],
  ["expanded", 880],
] as const)("SHOULD be a %s wide form dialog of %i px", (breakpoint, width) => {
  setup({ size: "form" }, breakpoint);
  const style = StyleSheet.flatten(screen.getByTestId("sheet").props.style);
  expect(style.maxWidth).toBe(width);
});

it.each([
  ["medium", 720],
  ["expanded", 1040],
] as const)(
  "SHOULD be a %s wide wizard dialog of %i px",
  (breakpoint, width) => {
    setup({ size: "wizard" }, breakpoint);
    const style = StyleSheet.flatten(screen.getByTestId("sheet").props.style);
    expect(style.maxWidth).toBe(width);
  },
);

it("SHOULD override the wide form width WHEN wideMaxWidth is given (spec 164)", () => {
  setup({ size: "form", wideMaxWidth: 960 }, "expanded");
  expect(
    StyleSheet.flatten(screen.getByTestId("sheet").props.style).maxWidth,
  ).toBe(960);
});

it("SHOULD keep a dialog at 480 px even next to a form", () => {
  setup({ size: "dialog" }, "expanded");
  expect(
    StyleSheet.flatten(screen.getByTestId("sheet").props.style).maxWidth,
  ).toBe(480);
});

it("SHOULD render a form like a dialog on compact", () => {
  setup({ size: "form" });
  const style = StyleSheet.flatten(screen.getByTestId("sheet").props.style);
  expect(style.maxWidth).toBeUndefined();
  expect(style.borderTopLeftRadius).toBe(lightTheme.sizes.borderRadius.sheet);
  expect(
    StyleSheet.flatten(
      screen.getByTestId("sheet-body").props.contentContainerStyle,
    ).padding,
  ).toBe(20);
});

it("SHOULD use roomier body paddings on a wide form", () => {
  setup({ size: "form" }, "expanded");
  const body = StyleSheet.flatten(
    screen.getByTestId("sheet-body").props.contentContainerStyle,
  );
  expect(body.paddingHorizontal).toBe(32);
  expect(body.paddingVertical).toBe(24);
});

it("SHOULD put footerStart and the footer on one bordered row on a wide form", () => {
  setup(
    {
      footer: <Text>save</Text>,
      footerStart: <Text>delete</Text>,
      size: "form",
    },
    "expanded",
  );
  const footer = screen.getByTestId("sheet-footer");
  const style = StyleSheet.flatten(footer.props.style);
  expect(style.borderTopWidth).toBe(1);
  expect(style.justifyContent).toBe("space-between");
  expect(within(footer).getByText("delete")).toBeTruthy();
  expect(within(footer).getByText("save")).toBeTruthy();
  expect(
    within(screen.getByTestId("sheet-body")).queryByText("delete"),
  ).toBeNull();
});

it("SHOULD align only the footer to the end WHEN there is no footerStart", () => {
  setup({ footer: <Text>save</Text>, size: "form" }, "expanded");
  expect(
    StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style)
      .justifyContent,
  ).toBe("flex-end");
});

it("SHOULD stack the footer and footerSecondary, footer first, WHEN compact", () => {
  setup(
    {
      footer: <Text>save</Text>,
      footerSecondary: <Text>save and new</Text>,
      size: "form",
    },
    "compact",
  );
  const footer = screen.getByTestId("sheet-footer");
  const texts = within(footer)
    .getAllByText(/save/)
    .map((node) => node.props.children);

  expect(texts).toEqual(["save", "save and new"]);
  expect(StyleSheet.flatten(footer.props.style).flexDirection).not.toBe("row");
});

it("SHOULD put footerSecondary before the footer on one end-aligned row on a wide form", () => {
  setup(
    {
      footer: <Text>save</Text>,
      footerSecondary: <Text>save and new</Text>,
      size: "form",
    },
    "expanded",
  );
  const footer = screen.getByTestId("sheet-footer");
  const texts = within(footer)
    .getAllByText(/save/)
    .map((node) => node.props.children);

  expect(texts).toEqual(["save and new", "save"]);
  expect(StyleSheet.flatten(footer.props.style).justifyContent).toBe(
    "flex-end",
  );
});

it.each([
  ["compact", "form"],
  ["expanded", "dialog"],
] as const)(
  "SHOULD keep footerStart in the body on %s %s",
  (breakpoint, size) => {
    setup(
      { footer: <Text>save</Text>, footerStart: <Text>delete</Text>, size },
      breakpoint,
    );
    expect(
      within(screen.getByTestId("sheet-body")).getByText("delete"),
    ).toBeTruthy();
    expect(
      within(screen.getByTestId("sheet-footer")).queryByText("delete"),
    ).toBeNull();
  },
);

it.each([
  ["compact", "form", "1"],
  ["expanded", "dialog", "1"],
  ["expanded", "form", "2"],
  ["medium", "form", "2"],
] as const)(
  "SHOULD report the sheet layout on %s %s as %s columns",
  (breakpoint, size, columns) => {
    setup({ children: <LayoutProbe />, size }, breakpoint);
    expect(screen.getByTestId("probe").props.children).toBe(Number(columns));
  },
);

function FluidProbe() {
  return <Text testID="fluid-probe">{String(!!useSheetLayout().fluid)}</Text>;
}

it("SHOULD let the panes scroll and fix the height WHEN paneScroll on a wide form", () => {
  setup(
    { children: <FluidProbe />, paneScroll: true, size: "form" },
    "expanded",
  );

  expect(screen.getByTestId("fluid-probe")).toHaveTextContent("true");
  expect(screen.getByTestId("sheet-body").props.contentContainerStyle).toBe(
    undefined,
  );
  expect(
    StyleSheet.flatten(screen.getByTestId("sheet").props.style).height,
  ).toBeGreaterThan(0);
});

it("SHOULD keep one scrolling body WHEN paneScroll on a compact window or without it", () => {
  setup({ children: <FluidProbe />, paneScroll: true, size: "form" });

  expect(screen.getByTestId("fluid-probe")).toHaveTextContent("false");
  expect(
    screen.getByTestId("sheet-body").props.contentContainerStyle,
  ).toBeDefined();
});

describe("request frame (spec 177)", () => {
  it("SHOULD draw the wide dialog with radius 24, a 24x32x18 header with a line, 28x32 body AND 18x32x24 footer", () => {
    setup(
      {
        footer: <Text>send</Text>,
        frame: "request",
        size: "form",
        subtitle: "Task",
      },
      "expanded",
    );

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 24, paddingTop: 0 }),
    );
    expect(
      StyleSheet.flatten(
        screen.getByTestId("sheet-body").props.contentContainerStyle,
      ),
    ).toEqual(
      expect.objectContaining({ paddingHorizontal: 32, paddingVertical: 28 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        borderTopWidth: 1,
        paddingBottom: 24,
        paddingHorizontal: 32,
        paddingTop: 18,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 22, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-subtitle").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 13, fontWeight: "700" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-close").props.style),
    ).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.background,
        borderRadius: 12,
        height: 44,
        width: 44,
      }),
    );
  });

  it("SHOULD draw the phone sheet with radius 24 on top, a 40x5 grabber AND a 20/800 title", () => {
    setup({ footer: <Text>send</Text>, frame: "request" });

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
      }),
    );
    expect(
      StyleSheet.flatten(
        screen.getByTestId("sheet-grabber", { hidden: true }).props.children
          .props.style,
      ),
    ).toEqual(
      expect.objectContaining({ borderRadius: 3, height: 5, width: 40 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 20, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({ paddingBottom: 20, paddingHorizontal: 16 }),
    );
  });
});

describe("notices frame (spec 180)", () => {
  it("SHOULD draw the wide dialog with radius 22, a header without a line, a 22/800 title, an outlined close button AND a 28x32 body", () => {
    setup({ frame: "notices", size: "form", subtitle: "Casa" }, "expanded");

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 22, paddingTop: 0 }),
    );
    expect(
      StyleSheet.flatten(
        screen.getByTestId("sheet-body").props.contentContainerStyle,
      ),
    ).toEqual(
      expect.objectContaining({
        gap: 20,
        paddingBottom: 28,
        paddingHorizontal: 32,
        paddingTop: 20,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 22, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-subtitle").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 13, fontWeight: "600" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-close").props.style),
    ).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.surface,
        borderRadius: 12,
        borderWidth: 1,
        height: 44,
        width: 44,
      }),
    );
  });

  it("SHOULD draw the phone sheet with radius 22, a 40x4 grabber, an 18/800 title, the trailing switch AND no close button", () => {
    setup({
      frame: "notices",
      headerTrailing: <Text>switch</Text>,
      subtitle: "Casa",
    });

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
      }),
    );
    expect(
      StyleSheet.flatten(
        screen.getByTestId("sheet-grabber", { hidden: true }).props.children
          .props.style,
      ),
    ).toEqual(
      expect.objectContaining({ borderRadius: 2, height: 4, width: 40 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 18, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-subtitle").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 12, fontWeight: "600" }));
    expect(screen.getByText("switch")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-close")).toBeNull();
  });
});

describe("person frame (spec 183)", () => {
  it("SHOULD draw the wide dialog like the notices one with a 20/800 title, a 13/700 subtitle AND an outlined close button", () => {
    setup({ frame: "person", size: "form", subtitle: "December" }, "expanded");

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 22, paddingTop: 0 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 20, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-subtitle").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 13, fontWeight: "700" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-close").props.style),
    ).toEqual(
      expect.objectContaining({ borderRadius: 12, height: 44, width: 44 }),
    );
  });

  it("SHOULD draw the phone sheet like the notices one (18/800 title, no close button)", () => {
    setup({ frame: "person", headerTrailing: <Text>rate</Text> });

    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 18, fontWeight: "800" }));
    expect(screen.queryByTestId("sheet-close")).toBeNull();
  });
});

describe("templates frame (spec 184)", () => {
  it("SHOULD draw the wide dialog with radius 24, a 22/800 title, a 40 px soft close button AND a header of 22x28 with a line", () => {
    setup(
      { footer: <Text>footer</Text>, frame: "templates", size: "form" },
      "expanded",
    );

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 24, paddingTop: 0 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 22, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-close").props.style),
    ).toEqual(
      expect.objectContaining({
        backgroundColor: lightTheme.colors.background,
        borderRadius: 12,
        height: 40,
        width: 40,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        borderTopWidth: 1,
        paddingHorizontal: 28,
        paddingVertical: 16,
      }),
    );
  });

  it("SHOULD draw the body without padding on the dialog AND clamp wideHeight to the window", () => {
    setup(
      {
        frame: "templates",
        paneScroll: true,
        size: "form",
        wideHeight: 5000,
      },
      "expanded",
    );

    const body = screen.getByTestId("sheet-body");

    expect(StyleSheet.flatten(body.props.style)).toEqual(
      expect.objectContaining({ flex: 1 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet").props.style).height,
    ).toBeLessThan(5000);
  });

  it("SHOULD draw the phone sheet with a 19/800 title, a 40x4 grabber, a body of 0x16x16 AND no close button", () => {
    setup({ footer: <Text>footer</Text>, frame: "templates" });

    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 19, fontWeight: "800" }));
    expect(screen.queryByTestId("sheet-close")).toBeNull();
    expect(
      screen.getByTestId("sheet-grabber", { includeHiddenElements: true }),
    ).toBeTruthy();
    expect(
      StyleSheet.flatten(
        screen.getByTestId("sheet-body").props.contentContainerStyle,
      ),
    ).toEqual(
      expect.objectContaining({
        gap: 10,
        paddingBottom: 16,
        paddingHorizontal: 16,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        borderTopWidth: 1,
        paddingBottom: 24,
        paddingHorizontal: 16,
        paddingTop: 12,
      }),
    );
  });
});

describe("rooms, mark done and picker frames (spec 185)", () => {
  it("SHOULD draw the Rooms dialog with radius 22, a 22/800 title, a 40 px outlined close button of radius 10 AND a 1040 width", () => {
    setup(
      { frame: "rooms", size: "form", subtitle: "Each owner has its list" },
      "expanded",
    );

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({
        borderRadius: 22,
        maxWidth: 1040,
        paddingTop: 0,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 22, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-close").props.style),
    ).toEqual(
      expect.objectContaining({ borderRadius: 10, height: 40, width: 40 }),
    );
    expect(
      StyleSheet.flatten(
        screen.getByTestId("sheet-body").props.contentContainerStyle,
      ),
    ).toEqual(
      expect.objectContaining({
        gap: 22,
        paddingBottom: 32,
        paddingHorizontal: 32,
      }),
    );
  });

  it("SHOULD draw the Mark done dialog with radius 20, a 20/800 title, no close button, a 760 width AND a footer without a line", () => {
    setup(
      { footer: <Text>footer</Text>, frame: "markDone", size: "form" },
      "expanded",
    );

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 20, maxWidth: 760 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 20, fontWeight: "800" }));
    expect(screen.queryByTestId("sheet-close")).toBeNull();
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        paddingBottom: 28,
        paddingHorizontal: 28,
        paddingTop: 20,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style)
        .borderTopWidth,
    ).toBeUndefined();
  });

  it("SHOULD draw the phone sheet with radius 20, an 18/800 title, a 40x4 grabber, a padding of 16 AND the buttons side by side", () => {
    setup({
      footer: <Text>primary</Text>,
      footerSecondary: <Text>cancel</Text>,
      frame: "maintenanceNew",
    });

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 18, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        flexDirection: "row-reverse",
        gap: 10,
        paddingBottom: 28,
        paddingHorizontal: 16,
      }),
    );
    expect(
      screen.getByTestId("sheet-grabber", { includeHiddenElements: true }),
    ).toBeTruthy();
  });
});

describe("ask and picker frames (spec 186)", () => {
  it("SHOULD draw the ask dialog like Mark done, 820 wide, AND the picker 560 wide", () => {
    setup({ frame: "markStock", size: "form" }, "expanded");

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 20, maxWidth: 820 }),
    );
    expect(screen.queryByTestId("sheet-close")).toBeNull();
    screen.unmount();

    setup({ frame: "stockPick", size: "form" }, "expanded");

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({ borderRadius: 20, maxWidth: 560 }),
    );
  });

  it("SHOULD draw the phone ask sheet with a grabber 12 px from the top, padding 24 below, a gap of 12 AND the buttons stacked", () => {
    setup({
      footer: <Text>primary</Text>,
      footerSecondary: <Text>cancel</Text>,
      frame: "markStock",
    });

    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        flexDirection: "column",
        gap: 12,
        paddingBottom: 24,
        paddingHorizontal: 16,
      }),
    );
    expect(
      screen.getByTestId("sheet-grabber", { includeHiddenElements: true }),
    ).toBeTruthy();
  });
});

describe("linkExpenses frame (spec 187)", () => {
  it("SHOULD draw the wide dialog 1080 wide with radius 22, a 20/800 title, a 44 px outlined close button, a header of 22x28 AND a footer of 18x28 with a line", () => {
    setup(
      {
        footer: <Text>footer</Text>,
        frame: "linkExpenses",
        size: "form",
        subtitle: "Last 90 days",
      },
      "expanded",
    );

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({
        borderRadius: 22,
        maxWidth: 1080,
        paddingTop: 0,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 20, fontWeight: "800" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-subtitle").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 13, fontWeight: "600" }));
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-close").props.style),
    ).toEqual(
      expect.objectContaining({ borderRadius: 10, height: 44, width: 44 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        borderTopWidth: 1,
        paddingHorizontal: 28,
        paddingVertical: 18,
      }),
    );
    expect(
      StyleSheet.flatten(
        screen.getByTestId("sheet-body").props.contentContainerStyle,
      ),
    ).toEqual(
      expect.objectContaining({ paddingHorizontal: 28, paddingVertical: 24 }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-backdrop").props.style)
        .backgroundColor,
    ).toBe("rgba(17,24,39,0.45)");
  });

  it("SHOULD draw the phone sheet with radius 22 22 0 0, a max height of 720, an 18/800 title, a 40x4 grabber AND no close button", () => {
    setup({ footer: <Text>footer</Text>, frame: "linkExpenses" });

    expect(StyleSheet.flatten(screen.getByTestId("sheet").props.style)).toEqual(
      expect.objectContaining({
        borderTopLeftRadius: 22,
        borderTopRightRadius: 22,
        maxHeight: 720,
      }),
    );
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-title").props.style),
    ).toEqual(expect.objectContaining({ fontSize: 18, fontWeight: "800" }));
    expect(screen.queryByTestId("sheet-close")).toBeNull();
    expect(
      StyleSheet.flatten(screen.getByTestId("sheet-footer").props.style),
    ).toEqual(
      expect.objectContaining({
        paddingBottom: 24,
        paddingHorizontal: 16,
        paddingTop: 12,
      }),
    );
  });
});
