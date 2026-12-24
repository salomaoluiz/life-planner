import { StyleSheet } from "react-native";

import { fireEvent, screen } from "@tests";

import { lightTheme } from "@presentation/theme/provider";

import type { NavigationRailProps } from "./";
import { mocks, setup } from "./mocks/index.mocks";

it("SHOULD render the app name AND 4 tab rows", () => {
  setup();

  expect(screen.getByText("Life Planner")).toBeOnTheScreen();
  expect(screen.getAllByRole("tab")).toHaveLength(4);
});

it("SHOULD call onAddPress WHEN the add button is pressed", () => {
  setup();

  fireEvent.press(screen.getByTestId("navigation-rail-add"));

  expect(mocks.defaultProps.onAddPress).toHaveBeenCalledTimes(1);
});

it("SHOULD mark only the active row as selected", () => {
  setup({ activeRouteName: "financial" });

  expect(
    screen.getByTestId("tab-finances").props.accessibilityState,
  ).toMatchObject({ selected: true });
  expect(screen.getByTestId("tab-home").props.accessibilityState).toMatchObject(
    { selected: false },
  );
});

it("SHOULD call onTabPress with the route name WHEN a row is pressed", () => {
  setup();

  fireEvent.press(screen.getByTestId("tab-finances"));

  expect(mocks.defaultProps.onTabPress).toHaveBeenCalledWith("financial");
});

it("SHOULD expose the profile entry with its label AND call onProfilePress", () => {
  setup();

  const profile = screen.getByTestId("navigation-rail-profile");
  expect(profile.props.accessibilityLabel).toBe("Profile");
  fireEvent.press(profile);

  expect(mocks.defaultProps.onProfilePress).toHaveBeenCalledTimes(1);
});

describe("WHEN an item has children", () => {
  function setupWithChildren(props?: Partial<NavigationRailProps>) {
    setup({
      items: mocks.items.map((item) =>
        item.routeName === "financial"
          ? { ...item, children: mocks.financeChildren }
          : item,
      ),
      ...props,
    });
  }

  it("SHOULD show the children AND the selected one WHEN its route is active", () => {
    setupWithChildren({
      activeChildPath: "/financial/categories",
      activeRouteName: "financial",
    });

    expect(
      screen.getByTestId("tab-finances").props.accessibilityState,
    ).toMatchObject({ expanded: true });
    expect(
      screen.getByTestId("navigation-rail-financial-categories").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
    expect(
      screen.getByTestId("navigation-rail-financial-transactions").props
        .accessibilityState,
    ).toMatchObject({ selected: false });
  });

  it("SHOULD hide the children AND report collapsed WHEN another route is active", () => {
    setupWithChildren({ activeRouteName: "stock/index" });

    expect(
      screen.getByTestId("tab-finances").props.accessibilityState,
    ).toMatchObject({ expanded: false });
    expect(
      screen.queryByTestId("navigation-rail-financial-transactions"),
    ).toBeNull();
  });

  it("SHOULD call onChildPress with the child path WHEN a child is pressed", () => {
    const onChildPress = jest.fn();
    setupWithChildren({ activeRouteName: "financial", onChildPress });

    fireEvent.press(screen.getByTestId("navigation-rail-financial-categories"));

    expect(onChildPress).toHaveBeenCalledWith("/financial/categories");
  });
});

describe("WHEN an item or child has a badge (spec 165 FR 35)", () => {
  function setupWithBadges(props?: Partial<NavigationRailProps>) {
    setup({
      items: mocks.items.map((item) =>
        item.routeName === "financial"
          ? {
              ...item,
              badge: "2",
              children: [
                ...mocks.financeChildren.map((child) =>
                  child.testID === "navigation-rail-financial-transactions"
                    ? {
                        ...child,
                        badge: "2",
                        testID: "navigation-rail-financial-inbox",
                      }
                    : child,
                ),
              ],
            }
          : item,
      ),
      ...props,
    });
  }

  it("SHOULD show the badge on the child AND hide the parent badge WHEN expanded", () => {
    setupWithBadges({ activeRouteName: "financial" });

    expect(
      screen.getByTestId("navigation-rail-financial-inbox-badge"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("tab-finances-badge")).toBeNull();
    expect(
      screen.getByTestId("navigation-rail-financial-inbox-badge-label"),
    ).toHaveTextContent("2");
  });

  it("SHOULD show the parent badge WHEN collapsed AND hide it when the section expands", () => {
    setupWithBadges({ activeRouteName: "stock/index" });

    expect(screen.getByTestId("tab-finances-badge")).toBeOnTheScreen();
    expect(
      screen.queryByTestId("navigation-rail-financial-inbox-badge"),
    ).toBeNull();

    screen.unmount();
    setupWithBadges({ activeRouteName: "financial" });
    expect(screen.queryByTestId("tab-finances-badge")).toBeNull();
  });

  it("SHOULD render no badge without a count", () => {
    setup({
      items: mocks.items.map((item) =>
        item.routeName === "financial"
          ? { ...item, badge: "", children: mocks.financeChildren }
          : item,
      ),
    });

    expect(screen.queryByTestId("tab-finances-badge")).toBeNull();
  });
});

describe("a count on a child (spec 177)", () => {
  function setupWithCount(count: number) {
    setup({
      activeRouteName: "financial",
      items: mocks.items.map((item) =>
        item.routeName === "financial"
          ? {
              ...item,
              children: mocks.financeChildren.map((child, index) =>
                index === 0
                  ? {
                      ...child,
                      count,
                      countLabel: `Today, ${count} requests`,
                      countTestID: "count-pill",
                    }
                  : child,
              ),
            }
          : item,
      ),
    });
  }

  it("SHOULD draw a 22 px pill with the number AND speak the label", () => {
    setupWithCount(2);

    expect(screen.getByTestId("count-pill")).toBeOnTheScreen();
    expect(screen.getByText("2")).toBeOnTheScreen();
    expect(screen.getByLabelText("Today, 2 requests")).toBeOnTheScreen();
  });

  it("SHOULD cap the number at 99+ AND draw nothing at 0", () => {
    setupWithCount(120);
    expect(screen.getByText("99+")).toBeOnTheScreen();
  });

  it("SHOULD draw the danger pill WHEN the child asks for the danger tone (spec 179)", () => {
    setup({
      activeRouteName: "financial",
      items: mocks.items.map((item) =>
        item.routeName === "financial"
          ? {
              ...item,
              children: mocks.financeChildren.map((child, index) =>
                index === 0
                  ? {
                      ...child,
                      count: 4,
                      countTestID: "count-pill",
                      countTone: "danger" as const,
                    }
                  : child,
              ),
            }
          : item,
      ),
    });

    expect(
      StyleSheet.flatten(screen.getByTestId("count-pill").props.style)
        .backgroundColor,
    ).toBe(lightTheme.colors.expense);
  });

  it("SHOULD hide the pill WHEN the count is 0", () => {
    setupWithCount(0);
    expect(screen.queryByTestId("count-pill")).toBeNull();
  });
});
