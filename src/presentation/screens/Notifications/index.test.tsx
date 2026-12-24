import { fireEvent, render, screen } from "@tests";

import Notifications from "./";
import useNotificationsViewModel from "./hooks/useNotificationsViewModel";
import notificationsTestIds from "./testIds";

jest.mock("./hooks/useNotificationsViewModel");
jest.mock("./containers/NotificationPermissionCard", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const row = {
  groups: [
    {
      items: [
        {
          detail: "Geladeira",
          dueLabel: "",
          key: "k1",
          label: "Iogurte natural",
          route: "/stock/items/i1",
          state: "DUE_TODAY",
          type: "STOCK_EXPIRING",
        },
      ],
      state: "DUE_TODAY",
    },
    {
      items: [
        {
          detail: "R$ 214,30",
          dueLabel: "em 2 dias",
          key: "k2",
          label: "Conta de luz",
          route: "/finance/transactions/t1",
          state: "UPCOMING",
          type: "FINANCE_BILL_DUE",
        },
      ],
      state: "UPCOMING",
    },
  ],
  id: "n-1",
  isUnread: true,
  isUrgent: true,
  itemCount: 2,
  time: "08:00",
  title: "Hoje: 1 vencem, 1 nos próximos dias",
};
const vm = {
  allTypesOff: false,
  days: [{ key: "2026-11-23", label: "Hoje", rows: [row] }],
  errorKey: undefined,
  filter: "all",
  hasNext: true,
  isEmpty: false,
  isLoading: false,
  isLoadingMore: false,
  onFilterChange: jest.fn(),
  onItemPress: jest.fn(),
  onLoadMore: jest.fn(),
  onMarkAllRead: jest.fn(),
  onNoticePress: jest.fn(),
  onRetry: jest.fn(),
  onSettingsPress: jest.fn(),
  selectedId: undefined as string | undefined,
  unreadCount: 3,
};

function setup(overrides: Record<string, unknown> = {}) {
  jest
    .mocked(useNotificationsViewModel)
    .mockReturnValue({ ...vm, ...overrides } as never);

  return render(<Notifications />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD list the day with the notice AND open it on press", () => {
  setup();

  expect(
    screen.getByTestId(`${notificationsTestIds.day}-2026-11-23`),
  ).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId(`${notificationsTestIds.notice}-n-1`));

  expect(vm.onNoticePress).toHaveBeenCalledWith(row);
});

it("SHOULD show the groups of the selected notice AND open an item", () => {
  setup({ selectedId: "n-1" });

  fireEvent.press(screen.getByText("Iogurte natural · Geladeira"));

  expect(vm.onItemPress).toHaveBeenCalledWith("/stock/items/i1");
  expect(
    screen.getByText("Conta de luz · R$ 214,30 · em 2 dias"),
  ).toBeOnTheScreen();
});

it("SHOULD mark all as read, open the settings, change the filter AND load more", () => {
  setup();

  fireEvent.press(screen.getByTestId(notificationsTestIds.markAll));
  fireEvent.press(screen.getByTestId(notificationsTestIds.settingsButton));
  fireEvent.press(screen.getByTestId(notificationsTestIds.loadMore));

  expect(vm.onMarkAllRead).toHaveBeenCalledTimes(1);
  expect(vm.onSettingsPress).toHaveBeenCalledTimes(1);
  expect(vm.onLoadMore).toHaveBeenCalledTimes(1);
  fireEvent.press(screen.getByTestId(`${notificationsTestIds.filter}-STOCK`));

  expect(vm.onFilterChange).toHaveBeenCalledWith("STOCK");
});

it("SHOULD hide Carregar mais WHEN there is no next page AND not offer mark all with nothing unread", () => {
  setup({ hasNext: false, unreadCount: 0 });

  expect(screen.queryByTestId(notificationsTestIds.loadMore)).toBeNull();
});

it("SHOULD show the loading, error, empty AND all-off states", () => {
  setup({ isLoading: true });
  expect(screen.getByTestId(notificationsTestIds.loading)).toBeOnTheScreen();

  setup({ errorKey: "notifications.error" });
  expect(screen.getByTestId(notificationsTestIds.error)).toBeOnTheScreen();

  setup({ days: [], isEmpty: true });
  expect(screen.getByTestId(notificationsTestIds.empty)).toBeOnTheScreen();

  setup({ allTypesOff: true });
  expect(screen.getByTestId(notificationsTestIds.allOff)).toBeOnTheScreen();
});

it("SHOULD tell a data source warning from its reason, not from a name (spec 132)", () => {
  const warning = {
    ...row,
    groups: [
      {
        items: [
          {
            count: undefined,
            detail: "",
            dueLabel: "",
            key: "m1",
            label: "BRAPI_RESERVED",
            percent: 87,
            reason: "BRAPI_RESERVED",
            route: "/investments/data-sources",
            state: "DUE_TODAY",
            type: "MARKET_DATA_SOURCE",
          },
        ],
        state: "DUE_TODAY",
      },
    ],
    id: "n-2",
    itemCount: 1,
  };

  setup({
    days: [{ key: "2026-11-23", label: "Hoje", rows: [warning] }],
    selectedId: "n-2",
  });

  expect(
    screen.getByText(/notifications\.marketData\.BRAPI_RESERVED/),
  ).toBeOnTheScreen();
  expect(screen.queryByText("BRAPI_RESERVED")).toBeNull();
});

it("SHOULD draw a routine notice as a routine card with its action (spec 180)", () => {
  const routineRow = {
    groups: [
      {
        items: [
          {
            detail: "",
            dueLabel: "",
            key: "r1",
            label: "Trash",
            route: "/routines/today?date=2026-11-23&task=t-1",
            snapshot: {
              description: "Trash",
              routineEvent: "REMINDER",
              routineName: "House",
              taskName: "Trash",
              timeOfDay: "20:00",
              whose: "MINE",
            },
            state: "DUE_TODAY",
            type: "ROUTINE_REMINDER",
          },
        ],
        state: "DUE_TODAY",
      },
    ],
    id: "n-2",
    isReminder: true,
    isUnread: true,
    isUrgent: false,
    itemCount: 1,
    routine: true,
    time: "20:00",
    title: "Trash",
  };

  setup({
    days: [{ key: "2026-11-23", label: "Hoje", rows: [routineRow] }],
  });

  expect(
    screen.getByText(/notifications.routineNotice.badge.REMINDER/),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(notificationsTestIds.noticeAction("n-2")));

  expect(vm.onItemPress).toHaveBeenCalledWith(
    "/routines/today?date=2026-11-23&task=t-1",
  );
});
