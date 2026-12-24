import { fireEvent, render, screen } from "@tests";
import "@shopify/flash-list/jestSetup";

import ProfileButton from "@screens/Navigation/containers/ProfileButton";

import Home from "./";
import { useHomeViewModel } from "./hooks";
import { fakeT, routineHome } from "./models/mocks/routinesHome.fixture";
import { buildRoutinesHomeSection } from "./models/RoutinesHomeSectionUIModel";
import homeTestIds from "./testIds";

jest.mock("@screens/Stock/hooks/useCurrentUserId", () => ({
  __esModule: true,
  default: () => "u1",
}));

jest.mock("./hooks");
jest.mock("./components/PendingPurchaseBanner", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);
jest.mock("@screens/Navigation/containers/ProfileButton", () => ({
  __esModule: true,
  default: jest.fn(() => {
    const { View: MockView } = jest.requireActual("react-native");

    return <MockView testID="home-profile-button" />;
  }),
}));

const state = { isError: false, isLoading: true, onRetry: jest.fn() };

function givenViewModel(overrides: Record<string, unknown> = {}) {
  jest.mocked(useHomeViewModel).mockReturnValue({
    balance: state,
    canAddInvestmentAsset: true,
    currency: {
      onChange: jest.fn(),
      options: ["BRL"],
      value: "BRL",
      visible: false,
    },
    filter: {
      onChange: jest.fn(),
      options: [
        { labelKey: "home.filter.all", value: "ALL" },
        { label: "Silva", value: "family-1" },
      ],
      value: "ALL",
    },
    header: {
      avatarName: "Ana",
      avatarPhotoUrl: undefined,
      greetingKey: "home.greeting.morning",
      greetingParams: { name: "Ana" },
      overline: "Saturday, October 3",
    },
    inbox: state,
    inboxReadOnly: false,
    inboxReadOnlyToast: { onHide: jest.fn(), visible: false },
    inboxToast: undefined,
    investments: state,
    isRefreshing: false,
    isSplitLayout: false,
    lowest: state,
    onAddStockItemPress: jest.fn(),
    onAddTransactionPress: jest.fn(),
    onCreateAccountPress: jest.fn(),
    onInboxDiscard: jest.fn(),
    onInboxRecord: jest.fn(),
    onInboxSeeAll: jest.fn(),
    onInboxToastHide: jest.fn(),
    onInboxUndo: jest.fn(),
    onInvestmentsAddAssetPress: jest.fn(),
    onInvestmentsIncomePress: jest.fn(),
    onInvestmentsMaturityPress: jest.fn(),
    onInvestmentsOverduePress: jest.fn(),
    onInvestmentsPress: jest.fn(),
    onInvestmentsSuggestionsPress: jest.fn(),
    onInvoicePress: jest.fn(),
    onOverviewPress: jest.fn(),
    onRefresh: jest.fn(),
    onScanStockPress: jest.fn(),
    onShoppingListSeeAllPress: jest.fn(),
    onStockSeeAllPress: jest.fn(),
    onUpcomingItemPress: jest.fn(),
    onUpcomingSeeAllPress: jest.fn(),
    routines: {
      data: undefined,
      dismissToast: jest.fn(),
      isError: false,
      isLoading: false,
      lastSeen: false,
      onRetry: jest.fn(),
      onRoutineOpen: jest.fn(),
      onRoutineOverdue: jest.fn(),
      onRoutineRequests: jest.fn(),
      onRoutinesSeeAll: jest.fn(),
      onRoutineToggle: jest.fn(),
      onRoutineWeek: jest.fn(),
      refetch: jest.fn(),
      toast: null,
    },
    shoppingList: state,
    stock: state,
    travel: {
      copied: false,
      data: undefined,
      isError: false,
      isLoading: false,
      lastPlacement: null,
      onCopied: jest.fn(),
      onSeeAll: jest.fn(),
      placement: null,
    },
    upcoming: state,
    ...overrides,
  } as never);
}

it("SHOULD render the header, the filter and the Finance, Investments and Stock sections", () => {
  givenViewModel();

  render(<Home />);

  expect(screen.getByText("Saturday, October 3")).toBeOnTheScreen();
  expect(
    screen.getByText('home.greeting.morning {"name":"Ana"}'),
  ).toBeOnTheScreen();
  expect(screen.getByTestId("home-filter-ALL")).toBeOnTheScreen();
  expect(
    screen.getByTestId(homeTestIds.financeBalanceLoading),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(homeTestIds.financeLowestLoading),
  ).toBeOnTheScreen();
  expect(
    screen.getAllByTestId(homeTestIds.financeUpcomingLoading),
  ).toHaveLength(3);
  expect(screen.getByTestId(homeTestIds.investmentsLoading)).toBeOnTheScreen();
  expect(
    screen.getAllByTestId(homeTestIds.stockAttentionLoading).length,
  ).toBeGreaterThan(0);
});

// The testIDs of the tree in document order.
function testIdsInOrder(node: unknown, found: string[] = []): string[] {
  if (Array.isArray(node)) {
    node.forEach((child) => testIdsInOrder(child, found));
  } else if (node && typeof node === "object") {
    const { children, props } = node as {
      children?: unknown;
      props?: { testID?: string };
    };

    if (props?.testID) found.push(props.testID);
    testIdsInOrder(children, found);
  }

  return found;
}

it("SHOULD show the Investments section between Finance and Stock (spec 109)", () => {
  givenViewModel();

  render(<Home />);

  const ids = testIdsInOrder(screen.toJSON());
  const finance = ids.indexOf(homeTestIds.financeSection);
  const investments = ids.indexOf(homeTestIds.investmentsSection);
  const stock = ids.indexOf(homeTestIds.stockSection);

  expect(finance).toBeGreaterThanOrEqual(0);
  expect(investments).toBeGreaterThan(finance);
  expect(stock).toBeGreaterThan(investments);
});

it("SHOULD open the investments module from the section link (spec 109)", () => {
  const onInvestmentsPress = jest.fn();
  givenViewModel({ onInvestmentsPress });

  render(<Home />);
  fireEvent.press(
    screen.getByTestId(`${homeTestIds.investmentsSection}-action`),
  );

  expect(onInvestmentsPress).toHaveBeenCalledTimes(1);
});

it("SHOULD expose the screen testID used by the E2E flows", () => {
  givenViewModel();

  render(<Home />);

  expect(screen.getByTestId(homeTestIds.screen)).toBeOnTheScreen();
});

it("SHOULD show an error only in the failed block", () => {
  givenViewModel({
    stock: { ...state, isError: true, isLoading: false },
    upcoming: { ...state, isError: true, isLoading: false },
  });

  render(<Home />);

  expect(
    screen.getAllByTestId(homeTestIds.stockAttentionError).length,
  ).toBeGreaterThan(0);
  expect(
    screen.getByTestId(homeTestIds.financeBalanceLoading),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(homeTestIds.financeUpcomingError),
  ).toBeOnTheScreen();
});

it("SHOULD render the profile button (009) with the user name", () => {
  givenViewModel();

  render(<Home />);

  expect(screen.getByTestId("home-profile-button")).toBeOnTheScreen();
  expect(jest.mocked(ProfileButton).mock.calls[0][0]).toMatchObject({
    name: "Ana",
  });
});

it("SHOULD render with the split layout on wide screens", () => {
  givenViewModel({ isSplitLayout: true });

  render(<Home />);

  expect(
    screen.getByTestId(homeTestIds.financeBalanceLoading),
  ).toBeOnTheScreen();
  expect(
    screen.getAllByTestId(homeTestIds.stockAttentionLoading).length,
  ).toBeGreaterThan(0);
});

it("SHOULD order the sections Finance then Stock and no longer list the latest transactions", () => {
  givenViewModel();

  render(<Home />);

  expect(screen.getByTestId(homeTestIds.financeSection)).toBeOnTheScreen();
  expect(screen.getByTestId(homeTestIds.stockSection)).toBeOnTheScreen();
  expect(screen.queryByText("home.transactions.title")).not.toBeOnTheScreen();
});

it("SHOULD open the Overview from the section link", () => {
  const onOverviewPress = jest.fn();

  givenViewModel({ onOverviewPress });

  render(<Home />);
  fireEvent.press(screen.getByTestId(`${homeTestIds.financeSection}-action`));

  expect(onOverviewPress).toHaveBeenCalledTimes(1);
});

it("SHOULD show the currency dropdown only WHEN there are accounts in more than one currency (spec 103)", () => {
  const onChange = jest.fn();

  givenViewModel();
  const { unmount } = render(<Home />);
  expect(screen.queryByTestId(homeTestIds.financeCurrency)).toBeNull();
  unmount();

  givenViewModel({
    currency: {
      onChange,
      options: ["BRL", "USD"],
      value: "BRL",
      visible: true,
    },
  });
  render(<Home />);

  fireEvent.press(screen.getByTestId(homeTestIds.financeCurrency));
  fireEvent.press(screen.getByText("USD"));

  expect(onChange).toHaveBeenCalledWith("USD");
});

function givenTravel(placement: "AFTER_INVESTMENTS" | "TOP", hasMore = false) {
  givenViewModel({
    travel: {
      copied: false,
      data: {
        cards: [],
        hasMore,
        isEmpty: false,
        placement,
        seeAllCount: 3,
      },
      isError: false,
      isLoading: false,
      lastPlacement: placement,
      onCopied: jest.fn(),
      onSeeAll: jest.fn(),
      placement,
    },
  });
}

it("SHOULD put the trip section above Finance WHEN the server says TOP (spec 154)", () => {
  givenTravel("TOP");

  render(<Home />);

  const ids = testIdsInOrder(screen.toJSON());

  expect(ids.indexOf(homeTestIds.travelSection)).toBeGreaterThanOrEqual(0);
  expect(ids.indexOf(homeTestIds.travelSection)).toBeLessThan(
    ids.indexOf(homeTestIds.financeSection),
  );
});

it("SHOULD put the trip section between Investments and Stock WHEN the server says AFTER_INVESTMENTS (spec 154)", () => {
  givenTravel("AFTER_INVESTMENTS", true);

  render(<Home />);

  const ids = testIdsInOrder(screen.toJSON());

  expect(ids.indexOf(homeTestIds.travelSection)).toBeGreaterThan(
    ids.indexOf(homeTestIds.investmentsSection),
  );
  expect(ids.indexOf(homeTestIds.travelSection)).toBeLessThan(
    ids.indexOf(homeTestIds.stockSection),
  );
  expect(
    screen.getByText('home.travel.seeAllCount {"count":3}'),
  ).toBeOnTheScreen();
});

it("SHOULD keep the place of the section with a skeleton WHILE it loads AND show nothing without a place (spec 154 FR 23)", () => {
  givenViewModel({
    travel: {
      copied: false,
      data: undefined,
      isError: false,
      isLoading: true,
      lastPlacement: "TOP",
      onCopied: jest.fn(),
      onSeeAll: jest.fn(),
      placement: null,
    },
  });

  const { rerender } = render(<Home />);

  expect(screen.getByTestId(homeTestIds.travelSection)).toBeOnTheScreen();

  givenViewModel({
    travel: {
      copied: false,
      data: undefined,
      isError: false,
      isLoading: true,
      lastPlacement: null,
      onCopied: jest.fn(),
      onSeeAll: jest.fn(),
      placement: null,
    },
  });
  rerender(<Home />);

  expect(screen.queryByTestId(homeTestIds.travelSection)).toBeNull();
});

it("SHOULD show no trip section WHEN there is no trip or the read failed (spec 154)", () => {
  givenViewModel();

  render(<Home />);

  expect(screen.queryByTestId(homeTestIds.travelSection)).toBeNull();
});

it("SHOULD show the inbox discard toast with Undo AND call the handlers (spec 165)", () => {
  const onInboxUndo = jest.fn();
  const onInboxToastHide = jest.fn();
  givenViewModel({
    inboxToast: {
      durationMs: 5000,
      messageKey: "financial.inbox.discarded",
      undoable: true,
    },
    onInboxToastHide,
    onInboxUndo,
  });

  render(<Home />);

  expect(screen.getByText("financial.inbox.discarded")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId("home.upcoming.inbox.toast-undo"));
  expect(onInboxUndo).toHaveBeenCalledTimes(1);
});

it("SHOULD show the read-only toast WHEN an archived family is selected (spec 165)", () => {
  givenViewModel({
    inboxReadOnlyToast: { onHide: jest.fn(), visible: true },
  });

  render(<Home />);

  expect(screen.getByText("family.archived.readOnly")).toBeOnTheScreen();
});

describe("routines section (spec 181)", () => {
  const section = buildRoutinesHomeSection({
    clock: { minutes: 600, today: "2026-12-24" },
    home: routineHome(),
    struck: [],
    t: fakeT,
  });

  function givenRoutines(overrides: Record<string, unknown>) {
    givenViewModel({
      routines: {
        data: section ?? undefined,
        dismissToast: jest.fn(),
        isError: false,
        isLoading: false,
        lastSeen: false,
        onRetry: jest.fn(),
        onRoutineOpen: jest.fn(),
        onRoutineOverdue: jest.fn(),
        onRoutineRequests: jest.fn(),
        onRoutinesSeeAll: jest.fn(),
        onRoutineToggle: jest.fn(),
        onRoutineWeek: jest.fn(),
        refetch: jest.fn(),
        toast: null,
        ...overrides,
      },
    });
  }

  it("SHOULD put the section right above Finance", () => {
    givenRoutines({});

    render(<Home />);

    const ids = testIdsInOrder(screen.toJSON());

    expect(ids.indexOf(homeTestIds.routinesSection)).toBeGreaterThanOrEqual(0);
    expect(ids.indexOf(homeTestIds.routinesSection)).toBeLessThan(
      ids.indexOf(homeTestIds.financeSection),
    );
  });

  it("SHOULD keep the trip section first WHEN it is on top", () => {
    givenViewModel({
      routines: {
        data: section ?? undefined,
        dismissToast: jest.fn(),
        isLoading: false,
        lastSeen: false,
        onRoutinesSeeAll: jest.fn(),
        toast: null,
      },
      travel: {
        copied: false,
        data: {
          cards: [],
          hasMore: false,
          isEmpty: false,
          placement: "TOP",
          seeAllCount: 0,
        },
        isError: false,
        isLoading: false,
        lastPlacement: "TOP",
        onCopied: jest.fn(),
        onSeeAll: jest.fn(),
        placement: "TOP",
      },
    });

    render(<Home />);

    const ids = testIdsInOrder(screen.toJSON());

    expect(ids.indexOf(homeTestIds.travelSection)).toBeLessThan(
      ids.indexOf(homeTestIds.routinesSection),
    );
    expect(ids.indexOf(homeTestIds.routinesSection)).toBeLessThan(
      ids.indexOf(homeTestIds.financeSection),
    );
  });

  it("SHOULD show no section WHEN there is nothing to show AND a skeleton only where it was seen", () => {
    givenRoutines({ data: undefined });

    const { rerender } = render(<Home />);

    expect(screen.queryByTestId(homeTestIds.routinesSection)).toBeNull();

    givenRoutines({ data: undefined, isLoading: true, lastSeen: true });
    rerender(<Home />);

    expect(screen.getByTestId(homeTestIds.routinesSection)).toBeOnTheScreen();
    expect(screen.getByTestId(homeTestIds.routinesLoading)).toBeOnTheScreen();

    givenRoutines({ data: undefined, isLoading: true, lastSeen: false });
    rerender(<Home />);

    expect(screen.queryByTestId(homeTestIds.routinesSection)).toBeNull();
  });

  it("SHOULD open Today from See all AND show the routine toast with Undo", () => {
    const onRoutinesSeeAll = jest.fn();
    const undo = jest.fn();
    givenRoutines({
      onRoutinesSeeAll,
      toast: { id: 1, message: "Task a done", undo },
    });

    render(<Home />);

    fireEvent.press(screen.getByTestId(homeTestIds.routinesSeeAll));
    fireEvent.press(screen.getByTestId(homeTestIds.routinesToastUndo));

    expect(onRoutinesSeeAll).toHaveBeenCalledTimes(1);
    expect(undo).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Task a done")).toBeOnTheScreen();
  });
});
