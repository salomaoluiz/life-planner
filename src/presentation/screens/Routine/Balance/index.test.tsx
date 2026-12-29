import { fireEvent, render, screen } from "@tests";

import Balance from "./";
import { BalanceVM, useBalanceViewModel } from "./hooks";
import { balanceFixture, ME } from "./mocks/balance.fixtures";
import { toBalanceUI } from "./models/BalanceUIModel";

jest.mock("./hooks");
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;

function setBreakpoint(value: "compact" | "expanded" | "medium") {
  jest.requireMock("@presentation/theme").useBreakpoint.mockReturnValue(value);
}

function setup(
  breakpoint: "compact" | "expanded",
  overrides: Partial<BalanceVM> = {},
  balance = balanceFixture(),
) {
  setBreakpoint(breakpoint);
  const vm = {
    apply: jest.fn(),
    applying: false,
    canNext: true,
    canPrev: true,
    dismissToast: jest.fn(),
    families: [],
    familyId: "family-1",
    isCurrentWeek: true,
    isError: false,
    isLoading: false,
    memberId: ME,
    onCurrentWeek: jest.fn(),
    onEmptyLink: jest.fn(),
    onNextWeek: jest.fn(),
    onPrevWeek: jest.fn(),
    onSelectFamily: jest.fn(),
    onSelectMember: jest.fn(),
    onSheetClose: jest.fn(),
    retry: jest.fn(),
    sheetMemberId: undefined,
    toast: null,
    ui: toBalanceUI(balance, { languageTag: "en-US", meId: ME, t }),
    weekLabel: "21 a 27 dez",
    ...overrides,
  } as unknown as BalanceVM;

  jest.mocked(useBalanceViewModel).mockReturnValue(vm);
  render(<Balance />);

  return vm;
}

beforeEach(() => jest.clearAllMocks());

describe("on the web (two columns)", () => {
  it("SHOULD show the status, the load per person, the tasks of the person AND the suggestions", () => {
    setup("expanded");

    expect(screen.getByTestId("routines.balance.screen")).toBeOnTheScreen();
    expect(screen.getByTestId("routines.balance.status")).toBeOnTheScreen();
    expect(screen.getByText("routines.balance.unbalanced")).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.balance.member.user-me"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.balance.member.user-me.tasks"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId("routines.balance.suggestions"),
    ).toBeOnTheScreen();
    expect(screen.getByTestId("routines.balance.unassigned")).toBeOnTheScreen();
  });

  it("SHOULD apply a suggestion, pick a person AND step the week", () => {
    const vm = setup("expanded", { isCurrentWeek: false });

    fireEvent.press(
      screen.getByTestId("routines.balance.suggestion.bathroom.apply"),
    );
    fireEvent.press(screen.getByTestId("routines.balance.member.user-pedro"));
    fireEvent.press(screen.getByTestId("routines.balance.week.next"));
    fireEvent.press(screen.getByTestId("routines.balance.week.prev"));
    fireEvent.press(screen.getByTestId("routines.balance.week.current"));

    expect(vm.apply).toHaveBeenCalled();
    expect(vm.onSelectMember).toHaveBeenCalledWith("user-pedro");
    expect(vm.onNextWeek).toHaveBeenCalled();
    expect(vm.onPrevWeek).toHaveBeenCalled();
    expect(vm.onCurrentWeek).toHaveBeenCalled();
  });

  it("SHOULD show the family chips with two families", () => {
    const vm = setup("expanded", {
      families: [
        {
          archived: false,
          id: "f-1",
          label: "Home",
          testID: "routines.balance.family.f-1",
          value: "f-1",
        },
        {
          archived: false,
          id: "f-2",
          label: "Other",
          testID: "routines.balance.family.f-2",
          value: "f-2",
        },
      ],
    });

    fireEvent.press(screen.getByTestId("routines.balance.family.f-2"));

    expect(vm.onSelectFamily).toHaveBeenCalledWith("f-2");
  });

  it("SHOULD show the toast with undo", () => {
    const undo = jest.fn();

    setup("expanded", { toast: { id: 1, message: "Moved", undo } });
    fireEvent.press(screen.getByTestId("routines.balance.toast.undo"));

    expect(undo).toHaveBeenCalled();
  });

  it("SHOULD show the read-only notice AND no suggestions for an archived family", () => {
    setup("expanded", {}, balanceFixture({ readOnly: true, suggestions: [] }));

    expect(screen.getByTestId("routines.balance.readOnly")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.balance.suggestions")).toBeNull();
  });

  it("SHOULD show the past week with no suggestions card", () => {
    setup(
      "expanded",
      {},
      balanceFixture({
        balance: null,
        suggestions: [],
        week: { from: "2026-12-14", phase: "PAST", to: "2026-12-20" },
      }),
    );

    expect(screen.getByText("routines.balance.pastWeek")).toBeOnTheScreen();
    expect(screen.queryByTestId("routines.balance.suggestions")).toBeNull();
  });

  it("SHOULD show loading, error AND empty states", () => {
    setup("expanded", { isLoading: true });
    expect(screen.getByTestId("routines.balance.loading")).toBeOnTheScreen();
    screen.unmount();

    setup("expanded", { isError: true });
    expect(screen.getByTestId("routines.balance.error")).toBeOnTheScreen();
    screen.unmount();

    const vm = setup("expanded", {
      ui: {
        ...toBalanceUI(balanceFixture(), { languageTag: "en-US", meId: ME, t }),
        empty: true,
      },
    });

    fireEvent.press(screen.getByTestId("routines.balance.empty-action"));
    expect(vm.onEmptyLink).toHaveBeenCalled();
  });
});

describe("on the phone (one column)", () => {
  it("SHOULD stack the status, the load AND the suggestions with a full-width Apply", () => {
    const vm = setup("compact");

    expect(screen.getByTestId("routines.balance.status")).toBeOnTheScreen();
    expect(screen.getByText("routines.balance.tapPerson")).toBeOnTheScreen();
    fireEvent.press(
      screen.getByTestId("routines.balance.suggestion.vacuum.apply"),
    );
    fireEvent.press(screen.getByTestId("routines.balance.member.user-marina"));

    expect(vm.apply).toHaveBeenCalled();
    expect(vm.onSelectMember).toHaveBeenCalledWith("user-marina");
    expect(screen.queryByTestId("routines.balance.week.current")).toBeNull();
  });

  it("SHOULD open the tasks of the tapped person in a sheet", () => {
    setup("compact", { sheetMemberId: ME });

    expect(screen.getAllByText("Clean the bathroom").length).toBeGreaterThan(1);
  });
});

describe("states without content", () => {
  const past = {
    balance: null,
    readOnly: true,
    suggestions: [],
    week: { from: "2026-12-21", phase: "CURRENT" as const, to: "2026-12-27" },
  };

  it.each(["compact", "expanded"] as const)(
    "SHOULD show no status AND no suggestions on a read-only week without a balance (%s)",
    (breakpoint) => {
      setup(breakpoint, {}, balanceFixture(past));

      expect(screen.queryByTestId("routines.balance.status")).toBeNull();
      expect(screen.queryByTestId("routines.balance.suggestions")).toBeNull();
    },
  );

  it.each(["compact", "expanded"] as const)(
    "SHOULD render without content WHEN there is no data yet (%s)",
    (breakpoint) => {
      setup(breakpoint, { ui: undefined });

      expect(screen.queryByTestId("routines.balance.status")).toBeNull();
    },
  );
});
