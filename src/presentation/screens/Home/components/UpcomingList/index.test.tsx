import { StyleSheet } from "react-native";

import { fireEvent, render, screen } from "@tests";

import InboxItemDTO from "@application/dto/financial/InboxItemDTO";
import InboxListDTO from "@application/dto/financial/InboxListDTO";
import UpcomingDTO, {
  UpcomingItemDTO,
} from "@application/dto/home/UpcomingDTO";
import InboxGroupUIModel from "@screens/Home/models/InboxUIModel";
import UpcomingUIModel from "@screens/Home/models/UpcomingUIModel";
import homeTestIds from "@screens/Home/testIds";

import UpcomingList from "./";

const now = new Date(2026, 10, 12, 10);

function item(
  date: string,
  overrides: Partial<UpcomingItemDTO> = {},
): UpcomingItemDTO {
  return {
    accountId: "account-id",
    categoryId: "category-id",
    creditCardId: null,
    currency: "BRL",
    date,
    description: `Bill ${date}`,
    id: `id-${date}`,
    invoiceMonth: null,
    kind: "TRANSACTION",
    occurrenceNumber: null,
    owner: "USER",
    ownerId: "owner-id",
    purchaseCount: null,
    recurrenceId: null,
    type: "EXPENSE",
    valueCents: 1000,
    ...overrides,
  };
}
function model(overdue: UpcomingItemDTO[], next: UpcomingItemDTO[]) {
  return new UpcomingUIModel(
    new UpcomingDTO({
      next,
      nextTotal: next.length,
      overdue,
      overdueExpenseCents: 3000,
    }),
    now,
    "en-US",
  );
}

const handlers = {
  onAddTransactionPress: jest.fn(),
  onInboxDiscard: jest.fn(),
  onInboxRecord: jest.fn(),
  onInboxSeeAll: jest.fn(),
  onInvoicePress: jest.fn(),
  onItemPress: jest.fn(),
  onSeeAllPress: jest.fn(),
};

function inboxItem(
  id: string,
  overrides: Partial<ConstructorParameters<typeof InboxItemDTO>[0]> = {},
) {
  return new InboxItemDTO({
    accountId: null,
    amount: 2340,
    categoryId: null,
    createdAt: "2026-12-16T15:02:11Z",
    creditCardId: null,
    currency: "BRL",
    date: new Date(2026, 11, 15, 12).toISOString(),
    description: `Item ${id}`,
    id,
    kind: "EXPENSE",
    missingFxCount: 0,
    month: null,
    owner: "USER",
    ownerId: "user-id",
    source: "API",
    sourceText: "Cartão Azul",
    tokenName: "iPhone Carteira",
    ...overrides,
  });
}

function inboxModel(items: InboxItemDTO[], count = items.length) {
  return new InboxGroupUIModel(new InboxListDTO({ count, items }), {
    accounts: [],
    languageTag: "en-US",
  });
}

function renderLoaded(
  data: UpcomingUIModel,
  options: {
    inbox?: InboxGroupUIModel;
    inboxError?: boolean;
    inboxReadOnly?: boolean;
  } = {},
) {
  render(
    <UpcomingList
      {...handlers}
      inbox={{
        data: options.inbox,
        isError: !!options.inboxError,
        isLoading: false,
        onRetry: jest.fn(),
      }}
      inboxReadOnly={options.inboxReadOnly}
      state={{ data, isError: false, isLoading: false, onRetry: jest.fn() }}
    />,
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  jest
    .requireMock("@presentation/theme")
    .useBreakpoint.mockReturnValue("compact");
});

it("SHOULD render skeleton rows WHILE loading", () => {
  render(
    <UpcomingList
      {...handlers}
      state={{ isError: false, isLoading: true, onRetry: jest.fn() }}
    />,
  );

  expect(
    screen.getAllByTestId(homeTestIds.financeUpcomingLoading).length,
  ).toBeGreaterThan(0);
});

it("SHOULD render the error with a retry of this block only", () => {
  const onRetry = jest.fn();

  render(
    <UpcomingList
      {...handlers}
      state={{ isError: true, isLoading: false, onRetry }}
    />,
  );
  fireEvent.press(screen.getByText("common.actions.tryAgain"));

  expect(onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD show the all-set empty state with a way to add a transaction", () => {
  renderLoaded(model([], []));

  expect(
    screen.getByTestId(homeTestIds.financeUpcomingEmpty),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByText("home.upcoming.newTransaction"));

  expect(handlers.onAddTransactionPress).toHaveBeenCalledTimes(1);
});

it("SHOULD list the overdue group with its header and the next group", () => {
  renderLoaded(
    model([item("2026-11-01"), item("2026-11-11")], [item("2026-11-13")]),
  );

  expect(
    screen.getByTestId(homeTestIds.financeUpcomingOverdueHeader),
  ).toHaveTextContent(/home.upcoming.overdue \{"count":2\}/);
  expect(screen.getByText('home.upcoming.next {"count":1}')).toBeOnTheScreen();
  expect(screen.getAllByTestId(homeTestIds.financeUpcomingItem)).toHaveLength(
    3,
  );
  expect(
    screen.getByText('home.upcoming.overdueDays_one {"count":1}'),
  ).toBeOnTheScreen();
  expect(
    screen.getByText('home.upcoming.overdueDays_other {"count":11}'),
  ).toBeOnTheScreen();
});

it("SHOULD open a transaction WHEN pressing its row", () => {
  renderLoaded(model([], [item("2026-11-13")]));

  fireEvent.press(screen.getByTestId(homeTestIds.financeUpcomingItem));

  expect(handlers.onItemPress).toHaveBeenCalledWith(
    expect.objectContaining({ id: "id-2026-11-13" }),
  );
});

it("SHOULD show an invoice as one row with a See transactions button", () => {
  renderLoaded(
    model(
      [],
      [
        item("2026-11-15", {
          creditCardId: "card-id",
          description: "Main card",
          invoiceMonth: "2026-11",
          kind: "INVOICE",
          purchaseCount: 23,
        }),
      ],
    ),
  );

  expect(
    screen.getByText('home.upcoming.invoice {"card":"Main card"}'),
  ).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(homeTestIds.financeUpcomingInvoiceButton));

  expect(handlers.onInvoicePress).toHaveBeenCalledWith(
    expect.objectContaining({
      creditCardId: "card-id",
      invoiceMonth: "2026-11",
    }),
  );
  expect(handlers.onItemPress).not.toHaveBeenCalled();
});

it("SHOULD say how much of an invoice is projected (spec 096)", () => {
  renderLoaded(
    model(
      [],
      [
        item("2026-11-15", {
          creditCardId: "card-id",
          description: "Main card",
          invoiceMonth: "2026-11",
          kind: "INVOICE",
          projectedAmount: 26460,
          purchaseCount: 23,
        }),
      ],
    ),
  );

  expect(
    screen.getByText(/financial.projected.list.includes/),
  ).toBeOnTheScreen();
});

it("SHOULD scroll inside a labelled box with a capped height", () => {
  renderLoaded(model([item("2026-11-01")], []));

  const box = screen.getByLabelText("home.upcoming.listLabel");

  expect(StyleSheet.flatten(box.props.style).maxHeight).toBeGreaterThan(0);
  expect(box.props.nestedScrollEnabled).toBe(true);
});

it("SHOULD open the transactions screen WHEN pressing See all", () => {
  renderLoaded(model([], [item("2026-11-13")]));

  fireEvent.press(screen.getByText("common.actions.seeAll"));

  expect(handlers.onSeeAllPress).toHaveBeenCalledTimes(1);
});

describe("inbox group (spec 165)", () => {
  it("SHOULD render the group first with up to 3 rows, the pill AND See all above 3", () => {
    const rows = [1, 2, 3, 4, 5].map((n) => inboxItem(`i${n}`));

    renderLoaded(model([item("2026-11-01")], [item("2026-11-13")]), {
      inbox: inboxModel(rows, 5),
    });

    expect(
      screen.getByTestId(homeTestIds.financeUpcomingInboxGroup),
    ).toBeOnTheScreen();
    expect(screen.getAllByText("financial.inbox.pill")).toHaveLength(3);
    expect(screen.getByText("financial.inbox.title · 5")).toBeOnTheScreen();
    expect(screen.queryByTestId("financial.inbox.item.i4")).toBeNull();

    fireEvent.press(screen.getByTestId("home.upcoming.inbox.seeAll"));

    expect(handlers.onInboxSeeAll).toHaveBeenCalledTimes(1);
  });

  it("SHOULD hide See all at 3 or fewer AND hide the group WHEN empty or failed", () => {
    const rows = [1, 2, 3].map((n) => inboxItem(`i${n}`));
    const { unmount } = render(
      <UpcomingList
        {...handlers}
        inbox={{
          data: inboxModel(rows, 3),
          isError: false,
          isLoading: false,
          onRetry: jest.fn(),
        }}
        state={{
          data: model([], [item("2026-11-13")]),
          isError: false,
          isLoading: false,
          onRetry: jest.fn(),
        }}
      />,
    );

    expect(screen.queryByTestId("home.upcoming.inbox.seeAll")).toBeNull();
    unmount();

    const empty = render(
      <UpcomingList
        {...handlers}
        inbox={{
          data: inboxModel([]),
          isError: false,
          isLoading: false,
          onRetry: jest.fn(),
        }}
        state={{
          data: model([], [item("2026-11-13")]),
          isError: false,
          isLoading: false,
          onRetry: jest.fn(),
        }}
      />,
    );
    expect(
      screen.queryByTestId(homeTestIds.financeUpcomingInboxGroup),
    ).toBeNull();
    empty.unmount();

    renderLoaded(model([], [item("2026-11-13")]), {
      inbox: inboxModel(rows, 3),
      inboxError: true,
    });
    expect(
      screen.queryByTestId(homeTestIds.financeUpcomingInboxGroup),
    ).toBeNull();
  });

  it("SHOULD keep the group WHEN there are no overdue or upcoming rows", () => {
    renderLoaded(model([], []), { inbox: inboxModel([inboxItem("i1")]) });

    expect(
      screen.getByTestId(homeTestIds.financeUpcomingInboxGroup),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId(homeTestIds.financeUpcomingEmpty)).toBeNull();
  });

  it("SHOULD show Record AND Discard buttons on the row on wide screens", () => {
    jest
      .requireMock("@presentation/theme")
      .useBreakpoint.mockReturnValue("expanded");
    const row = inboxItem("i1");
    renderLoaded(model([], [item("2026-11-13")]), {
      inbox: inboxModel([row]),
    });

    fireEvent.press(screen.getByTestId("financial.inbox.item.i1.record"));
    fireEvent.press(screen.getByTestId("financial.inbox.item.i1.discard"));

    expect(handlers.onInboxRecord).toHaveBeenCalledWith(
      expect.objectContaining({ id: "i1" }),
    );
    expect(handlers.onInboxDiscard).toHaveBeenCalledWith(
      expect.objectContaining({ id: "i1" }),
    );
    expect(screen.queryByTestId("home.upcoming.inbox.sheet")).toBeNull();
  });

  it("SHOULD open the action sheet WHEN tapping the row on compact AND run its actions", () => {
    const row = inboxItem("i1");
    renderLoaded(model([], [item("2026-11-13")]), {
      inbox: inboxModel([row]),
    });

    expect(screen.queryByTestId("financial.inbox.item.i1.record")).toBeNull();

    fireEvent.press(screen.getByTestId("financial.inbox.item.i1"));
    expect(screen.getByTestId("home.upcoming.inbox.sheet")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("financial.inbox.item.i1.record"));
    expect(handlers.onInboxRecord).toHaveBeenCalledWith(
      expect.objectContaining({ id: "i1" }),
    );
    expect(screen.queryByTestId("home.upcoming.inbox.sheet")).toBeNull();

    fireEvent.press(screen.getByTestId("financial.inbox.item.i1"));
    fireEvent.press(screen.getByTestId("financial.inbox.item.i1.discard"));
    expect(handlers.onInboxDiscard).toHaveBeenCalledWith(
      expect.objectContaining({ id: "i1" }),
    );
  });

  it("SHOULD hide the actions AND show the read-only notice for an archived family", () => {
    jest
      .requireMock("@presentation/theme")
      .useBreakpoint.mockReturnValue("expanded");
    renderLoaded(model([], [item("2026-11-13")]), {
      inbox: inboxModel([inboxItem("i1")]),
      inboxReadOnly: true,
    });

    expect(
      screen.getByTestId("home.upcoming.inbox.readOnly"),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId("financial.inbox.item.i1.record")).toBeNull();
    expect(screen.queryByTestId("financial.inbox.item.i1.discard")).toBeNull();
  });
});
