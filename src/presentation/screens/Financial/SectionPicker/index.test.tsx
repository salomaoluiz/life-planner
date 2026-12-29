import { fireEvent, screen } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import { ROUTINE_SECTIONS } from "@screens/Routine/Layout/models/routineSections";

import { setup, spies, useVisibleRoutineSections } from "./mocks/index.mocks";

it("SHOULD list the 5 sections AND mark the current one as selected", () => {
  setup("/financial/categories");

  ["transactions", "categories", "tags", "accounts", "cards"].forEach(
    (section) =>
      expect(
        screen.getByTestId(`financial.layout.section-sheet-${section}`),
      ).toBeOnTheScreen(),
  );
  expect(
    screen.getByTestId("financial.layout.section-sheet-categories").props
      .accessibilityState,
  ).toMatchObject({ selected: true });
  expect(
    screen.getByTestId("financial.layout.section-sheet-cards").props
      .accessibilityState,
  ).toMatchObject({ selected: false });
});

it("SHOULD close AND replace to the section WHEN another one is chosen", () => {
  setup("/financial/transaction");

  fireEvent.press(
    screen.getByTestId("financial.layout.section-sheet-accounts"),
  );

  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  expect(spies.replace).toHaveBeenCalledWith("/financial/accounts");
});

it("SHOULD only close WHEN the current section is chosen", () => {
  setup("/financial/cards");

  fireEvent.press(screen.getByTestId("financial.layout.section-sheet-cards"));

  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  expect(spies.replace).not.toHaveBeenCalled();
});

it("SHOULD only close WHEN the close button is pressed", () => {
  setup();

  fireEvent.press(screen.getByTestId("financial.layout.section-sheet-close"));

  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  expect(spies.replace).not.toHaveBeenCalled();
});

describe("on an investments path (spec 110)", () => {
  it("SHOULD list the 2 investments sections AND mark the current one as selected", () => {
    setup("/investments/overview");

    expect(
      screen.getByText("investment.sections.pickerTitle"),
    ).toBeOnTheScreen();
    ["overview", "assets"].forEach((section) =>
      expect(
        screen.getByTestId(`investment.layout.section-sheet-${section}`),
      ).toBeOnTheScreen(),
    );
    expect(
      screen.queryByTestId("financial.layout.section-sheet-cards"),
    ).toBeNull();
    expect(
      screen.getByTestId("investment.layout.section-sheet-overview").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it("SHOULD close AND replace to the section WHEN another one is chosen", () => {
    setup("/investments/asset/asset-1");

    fireEvent.press(
      screen.getByTestId("investment.layout.section-sheet-overview"),
    );

    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
    expect(spies.replace).toHaveBeenCalledWith("/investments/overview");
  });
});

describe("on a stock path (spec 118)", () => {
  it("SHOULD list the 3 stock sections AND mark the current one as selected", () => {
    setup("/stock/list/list-1");

    expect(screen.getByText("stock.sections.pickerTitle")).toBeOnTheScreen();
    ["items", "lists", "catalog"].forEach((section) =>
      expect(
        screen.getByTestId(`stock.layout.section-sheet-${section}`),
      ).toBeOnTheScreen(),
    );
    expect(
      screen.getByTestId("stock.layout.section-sheet-lists").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it("SHOULD close AND replace to the section WHEN another one is chosen", () => {
    setup("/stock");

    fireEvent.press(screen.getByTestId("stock.layout.section-sheet-catalog"));

    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
    expect(spies.replace).toHaveBeenCalledWith("/stock/catalog");
  });
});

describe("on a travel path (spec 143)", () => {
  it("SHOULD list the travel sections AND mark My trips as selected, also over a trip detail", () => {
    setup("/travel/trip/trip-1");

    expect(screen.getByText("travel.sections.pickerTitle")).toBeOnTheScreen();
    expect(
      screen.getByTestId("travel.layout.section-sheet-trips").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it("SHOULD only close WHEN the current section is chosen", () => {
    setup("/travel");

    fireEvent.press(screen.getByTestId("travel.layout.section-sheet-trips"));

    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
    expect(spies.replace).not.toHaveBeenCalled();
  });
});

describe("on a routines path (spec 173)", () => {
  it("SHOULD list the routines section AND mark it as selected, also over a routine detail", () => {
    setup("/routines/detail/routine-1");

    expect(screen.getByText("routines.sections.pickerTitle")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.layout.section-sheet-routines").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it("SHOULD only close WHEN the current section is chosen", () => {
    setup("/routines");

    fireEvent.press(
      screen.getByTestId("routines.layout.section-sheet-routines"),
    );

    expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
    expect(spies.replace).not.toHaveBeenCalled();
  });
});

describe("on the routines Today path (spec 174)", () => {
  it("SHOULD list Today AND Routines, with Today selected", () => {
    setup("/routines/today");

    expect(
      screen.getByTestId("routines.layout.section-sheet-today").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
    expect(
      screen.getByTestId("routines.layout.section-sheet-routines").props
        .accessibilityState,
    ).toMatchObject({ selected: false });
  });
});

describe("on the routines Split path (spec 176)", () => {
  it("SHOULD list Split with a family AND hide it without one", () => {
    setup("/routines/balance");

    expect(
      screen.getByTestId("routines.layout.section-sheet-balance").props
        .accessibilityState,
    ).toMatchObject({ selected: true });
  });

  it("SHOULD NOT list Split WHEN the user has no family", () => {
    jest
      .mocked(useVisibleRoutineSections)
      .mockReturnValue(ROUTINE_SECTIONS.filter((item) => !item.requiresFamily));
    setup("/routines/today");

    expect(
      screen.queryByTestId("routines.layout.section-sheet-balance"),
    ).toBeNull();
  });
});
