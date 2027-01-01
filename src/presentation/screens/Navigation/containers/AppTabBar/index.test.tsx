import { fireEvent, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { ROUTINE_SECTIONS } from "@screens/Routine/Layout/models/routineSections";

import {
  setBreakpoint,
  setInboxCount,
  setup,
  spies,
  useRoutineBadges,
  useVisibleRoutineSections,
} from "./mocks/index.mocks";

it.each(["compact", "medium"] as const)(
  "SHOULD render the bottom bar and no rail on %s",
  (breakpoint) => {
    setBreakpoint(breakpoint);
    setup();

    expect(screen.getByTestId("tab-bar")).toBeOnTheScreen();
    expect(screen.queryByTestId("navigation-rail")).toBeNull();
  },
);

it("SHOULD render the rail and no bottom bar WHEN the breakpoint is expanded", () => {
  setBreakpoint("expanded");
  setup();

  expect(screen.getByTestId("navigation-rail")).toBeOnTheScreen();
  expect(screen.queryByTestId("tab-bar")).toBeNull();
});

it("SHOULD emit tabPress AND navigate WHEN an inactive tab is pressed", () => {
  setup(0);

  fireEvent.press(screen.getByTestId("tab-family"));

  expect(spies.emit).toHaveBeenCalledWith({
    canPreventDefault: true,
    target: "family-key",
    type: "tabPress",
  });
  expect(spies.dispatch).toHaveBeenCalledTimes(1);
});

it("SHOULD NOT navigate WHEN the pressed tab is already active", () => {
  setup(3); // family

  fireEvent.press(screen.getByTestId("tab-family"));

  expect(spies.dispatch).not.toHaveBeenCalled();
});

it("SHOULD NOT navigate WHEN tabPress is default-prevented", () => {
  spies.emit.mockReturnValueOnce({ defaultPrevented: true });
  setup(0);

  fireEvent.press(screen.getByTestId("tab-family"));

  expect(spies.dispatch).not.toHaveBeenCalled();
});

it("SHOULD open the quick-add modal from the + button AND from the rail Add button", () => {
  setup();
  fireEvent.press(screen.getByTestId("quick-add-button"));
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith("quick_add");

  screen.unmount();
  setBreakpoint("expanded");
  setup();
  fireEvent.press(screen.getByTestId("navigation-rail-add"));
  expect(modalNavigation.openModal).toHaveBeenLastCalledWith("quick_add");
});

it("SHOULD open /settings from the rail profile entry", () => {
  setBreakpoint("expanded");
  setup();

  fireEvent.press(screen.getByTestId("navigation-rail-profile"));

  expect(spies.push).toHaveBeenCalledWith("/settings");
});

it("SHOULD mark the focused route as the selected tab", () => {
  setup(1);

  expect(
    screen.getByTestId("tab-finances").props.accessibilityState,
  ).toMatchObject({ selected: true });
});

it.each(["compact", "expanded"] as const)(
  "SHOULD render the bar with no active item WHEN the hidden settings route is focused on %s",
  (breakpoint) => {
    setBreakpoint(breakpoint);
    setup(4);

    expect(
      screen.getByTestId(
        breakpoint === "expanded" ? "navigation-rail" : "tab-bar",
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("tab-home").props.accessibilityState.selected,
    ).toBe(false);
  },
);

describe("WHEN the Finances tab is pressed", () => {
  it("SHOULD open Transactions on the rail even when already inside Finances", () => {
    setBreakpoint("expanded");
    setup(1, "/financial/cards");

    fireEvent.press(screen.getByTestId("tab-finances"));

    expect(spies.navigate).toHaveBeenCalledWith("/financial/transaction");
    expect(spies.dispatch).not.toHaveBeenCalled();
  });

  it("SHOULD open Transactions on the bottom bar WHEN coming from another tab", () => {
    setup(0);

    fireEvent.press(screen.getByTestId("tab-finances"));

    expect(spies.navigate).toHaveBeenCalledWith("/financial/transaction");
    expect(spies.push).not.toHaveBeenCalled();
  });

  it("SHOULD open the section picker WHEN Finances is already active on the bottom bar", () => {
    setup(1);

    fireEvent.press(screen.getByTestId("tab-finances"));

    expect(modalNavigation.openModal).toHaveBeenCalledWith("section_picker");
    expect(spies.navigate).not.toHaveBeenCalled();
  });
});

describe("WHEN the Routines tab is pressed (spec 173)", () => {
  it("SHOULD open Routines from another tab", () => {
    setup(0);

    fireEvent.press(screen.getByTestId("tab-routines"));

    expect(spies.navigate).toHaveBeenCalledWith("/routines/today");
  });

  it("SHOULD open the section picker WHEN Routines is already active on the bottom bar", () => {
    setup(6, "/routines/detail/abc");

    fireEvent.press(screen.getByTestId("tab-routines"));

    expect(modalNavigation.openModal).toHaveBeenCalledWith("section_picker");
  });

  it("SHOULD highlight the Routines section of a routine detail on the rail", () => {
    setBreakpoint("expanded");
    setup(6, "/routines/detail/abc");

    expect(
      screen.getByTestId("navigation-rail-routines-routines").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });
});

describe("the Split rail item (spec 176)", () => {
  it("SHOULD show Split on the rail WHEN the user has a family", () => {
    setBreakpoint("expanded");
    setup(6, "/routines/balance");

    expect(
      screen.getByTestId("navigation-rail-routines-balance").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it("SHOULD hide Split WHEN the user has no family (or the owners still load)", () => {
    jest
      .mocked(useVisibleRoutineSections)
      .mockReturnValue(ROUTINE_SECTIONS.filter((item) => !item.requiresFamily));
    setBreakpoint("expanded");
    setup(6, "/routines/today");

    expect(screen.queryByTestId("navigation-rail-routines-balance")).toBeNull();
    expect(
      screen.getByTestId("navigation-rail-routines-today"),
    ).toBeOnTheScreen();
  });
});

describe("the Today item of the Routines rail (specs 177 and 179)", () => {
  function badge() {
    setBreakpoint("expanded");
    setup(6, "/routines/today");
  }

  it("SHOULD show the danger pill of the viewer's overdue, with the requests in the label", () => {
    jest
      .mocked(useRoutineBadges)
      .mockReturnValue({ maintenance: 0, overdue: 3, points: 0, today: 2 });
    badge();

    expect(screen.getByTestId("routines.menu.today.badge")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.today.nav-badge")).toBeNull();
    expect(
      screen.getByLabelText(/routines.nav.todayBadgeBoth/),
    ).toBeOnTheScreen();
  });

  it("SHOULD show only the overdue label WHEN there are no requests", () => {
    jest
      .mocked(useRoutineBadges)
      .mockReturnValue({ maintenance: 0, overdue: 1, points: 0, today: 0 });
    badge();

    expect(
      screen.getByLabelText(/routines.nav.todayBadgeOverdue/),
    ).toBeOnTheScreen();
  });

  it("SHOULD keep the accent requests pill WHEN nothing is overdue", () => {
    jest
      .mocked(useRoutineBadges)
      .mockReturnValue({ maintenance: 0, overdue: 0, points: 0, today: 2 });
    badge();

    expect(screen.getByTestId("routines.today.nav-badge")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.menu.today.badge")).toBeNull();
  });

  it("SHOULD show no pill WHEN both are zero", () => {
    badge();

    expect(screen.queryByTestId("routines.menu.today.badge")).toBeNull();
    expect(screen.queryByTestId("routines.today.nav-badge")).toBeNull();
  });
});

describe("WHEN the Stock tab is pressed (spec 118)", () => {
  it("SHOULD open Items from another tab", () => {
    setup(0);

    fireEvent.press(screen.getByTestId("tab-stock"));

    expect(spies.navigate).toHaveBeenCalledWith("/stock");
  });

  it("SHOULD open the section picker WHEN Stock is already active on the bottom bar", () => {
    setup(2, "/stock/lists");

    fireEvent.press(screen.getByTestId("tab-stock"));

    expect(modalNavigation.openModal).toHaveBeenCalledWith("section_picker");
  });

  it("SHOULD highlight the Lists section of the pathname AND replace the route WHEN a child is pressed", () => {
    setBreakpoint("expanded");
    setup(2, "/stock/list/abc");

    expect(
      screen.getByTestId("navigation-rail-stock-lists").props
        .accessibilityState,
    ).toMatchObject({ selected: true });

    fireEvent.press(screen.getByTestId("navigation-rail-stock-catalog"));

    expect(spies.replace).toHaveBeenCalledWith("/stock/catalog");
  });
});

it("SHOULD highlight the section of the pathname AND replace the route WHEN a child is pressed", () => {
  setBreakpoint("expanded");
  setup(1, "/financial/accounts");

  expect(
    screen.getByTestId("navigation-rail-financial-accounts").props
      .accessibilityState,
  ).toMatchObject({ selected: true });

  fireEvent.press(screen.getByTestId("navigation-rail-financial-categories"));

  expect(spies.replace).toHaveBeenCalledWith("/financial/categories");
});

it("SHOULD hide the Finances children WHEN another tab is active", () => {
  setBreakpoint("expanded");
  setup(2);

  expect(
    screen.queryByTestId("navigation-rail-financial-categories"),
  ).toBeNull();
});

describe("WHEN the Investments tab is pressed (spec 110)", () => {
  it("SHOULD open the Overview, also from another tab", () => {
    setup(0);

    fireEvent.press(screen.getByTestId("tab-investments"));

    expect(spies.navigate).toHaveBeenCalledWith("/investments/overview");
    expect(spies.dispatch).not.toHaveBeenCalled();
  });

  it("SHOULD open the Overview on the rail even when already inside Investments", () => {
    setBreakpoint("expanded");
    setup(5, "/investments");

    fireEvent.press(screen.getByTestId("tab-investments"));

    expect(spies.navigate).toHaveBeenCalledWith("/investments/overview");
  });

  it("SHOULD open the section picker WHEN Investments is already active on the bottom bar", () => {
    setup(5, "/investments");

    fireEvent.press(screen.getByTestId("tab-investments"));

    expect(modalNavigation.openModal).toHaveBeenCalledWith("section_picker");
    expect(spies.navigate).not.toHaveBeenCalled();
  });
});

it("SHOULD highlight the investments section of the pathname AND replace the route WHEN a child is pressed", () => {
  setBreakpoint("expanded");
  setup(5, "/investments/asset/asset-1");

  expect(
    screen.getByTestId("navigation-rail-investment-assets").props
      .accessibilityState,
  ).toMatchObject({ selected: true });
  expect(
    screen.getByTestId("navigation-rail-investment-overview").props
      .accessibilityState,
  ).toMatchObject({ selected: false });

  fireEvent.press(screen.getByTestId("navigation-rail-investment-overview"));

  expect(spies.replace).toHaveBeenCalledWith("/investments/overview");
});

it("SHOULD hide the Investments children WHEN another tab is active", () => {
  setBreakpoint("expanded");
  setup(1);

  expect(
    screen.queryByTestId("navigation-rail-investment-overview"),
  ).toBeNull();
});

describe("inbox badge (spec 165 FR 35)", () => {
  it("SHOULD hide the badge at 0 on the rail AND on the bottom bar", () => {
    setup(0);
    expect(screen.queryByTestId("tab-finances-badge")).toBeNull();

    screen.unmount();
    setBreakpoint("expanded");
    setup(0, "/");
    expect(screen.queryByTestId("tab-finances-badge")).toBeNull();
  });

  it("SHOULD show the count on the Finances tab on compact", () => {
    setInboxCount(3);
    setup(0);

    expect(screen.getByTestId("tab-finances-badge")).toHaveTextContent("3");
  });

  it("SHOULD show the count on the collapsed Finances item AND on the inbox child when expanded", () => {
    setInboxCount(2);
    setBreakpoint("expanded");
    setup(0, "/");

    expect(screen.getByTestId("tab-finances-badge")).toHaveTextContent("2");

    screen.unmount();
    setup(1, "/financial/transaction");

    expect(
      screen.getByTestId("navigation-rail-financial-inbox-badge"),
    ).toHaveTextContent("2");
    expect(screen.queryByTestId("tab-finances-badge")).toBeNull();

    fireEvent.press(screen.getByTestId("navigation-rail-financial-inbox"));

    expect(spies.replace).toHaveBeenCalledWith("/financial/inbox");
  });
});
