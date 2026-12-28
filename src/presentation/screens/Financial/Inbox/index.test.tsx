import { fireEvent, screen } from "@tests";

import * as theme from "@presentation/theme";

import {
  archivedItem,
  expenseItem,
  handlers,
  missingFxItem,
  reinvestmentItem,
  setup,
  vmFor,
} from "./mocks/screen.mocks";
import { mixedDto } from "./modals/UpcomingInboxModal/mocks/index.mocks";
import UpcomingUIModel from "./models/UpcomingUIModel";
import inboxScreenTestIds from "./testIds";

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(theme.useBreakpoint).mockReturnValue("expanded");
});

it("SHOULD show the loaded screen with the groups, the summary AND the iPhone card", () => {
  setup();

  expect(screen.getByTestId(inboxScreenTestIds.screen)).toBeOnTheScreen();
  expect(screen.getByText("financial.inbox.screenSubtitle")).toBeOnTheScreen();
  expect(
    screen.getByTestId(
      `financial.inbox.originCard.REINVESTMENT.${reinvestmentItem.ownerId}`,
    ),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(inboxScreenTestIds.group("date-2026-12-15")),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(inboxScreenTestIds.group("date-2026-12-16")),
  ).toBeOnTheScreen();
  expect(screen.getByText("Reinvestment Dec 2026")).toBeOnTheScreen();
  expect(screen.getByText("Padaria")).toBeOnTheScreen();
  expect(screen.getByText("iPhone Carteira")).toBeOnTheScreen();
  expect(screen.getByText("Dec 16 · Card Blue")).toBeOnTheScreen();
  expect(screen.getByTestId(inboxScreenTestIds.summary)).toBeOnTheScreen();
  expect(
    screen.getByText('financial.inbox.summary.items_other {"count":3}'),
  ).toBeOnTheScreen();
  expect(screen.getByTestId(inboxScreenTestIds.summaryOut)).toBeOnTheScreen();
  expect(screen.getByTestId(inboxScreenTestIds.summaryIn)).toBeOnTheScreen();
  expect(screen.getByTestId(inboxScreenTestIds.iphone)).toBeOnTheScreen();
});

it("SHOULD call the record AND discard handlers of a row", () => {
  setup();

  fireEvent.press(
    screen.getByTestId(inboxScreenTestIds.record(expenseItem.id)),
  );
  fireEvent.press(
    screen.getByTestId(inboxScreenTestIds.discard(expenseItem.id)),
  );

  expect(handlers.onRecord).toHaveBeenCalledWith(expenseItem);
  expect(handlers.onDiscard).toHaveBeenCalledWith(expenseItem);
});

it("SHOULD open Integrations from the iPhone card", () => {
  setup();

  fireEvent.press(screen.getByTestId(inboxScreenTestIds.iphoneAction));

  expect(handlers.onIntegrationsPress).toHaveBeenCalledTimes(1);
});

it("SHOULD show the missing exchange rate note of a reinvestment item", () => {
  setup({ ...vmFor([missingFxItem]) });

  expect(
    screen.getByTestId(inboxScreenTestIds.missingFx(missingFxItem.id)),
  ).toBeOnTheScreen();
  expect(
    screen.getByText('financial.inbox.missingFx_one {"count":1}'),
  ).toBeOnTheScreen();
});

it("SHOULD show the plural missing exchange rate note", () => {
  setup({ ...vmFor([reinvestmentItem]) });

  expect(
    screen.getByText('financial.inbox.missingFx_other {"count":2}'),
  ).toBeOnTheScreen();
});

it("SHOULD hide the actions AND show the read-only notice for an archived family", () => {
  setup({ ...vmFor([archivedItem]) });

  expect(
    screen.getByTestId(inboxScreenTestIds.readOnlyNotice),
  ).toBeOnTheScreen();
  expect(screen.getByText("financial.inbox.readOnly")).toBeOnTheScreen();
  expect(
    screen.queryByTestId(inboxScreenTestIds.record(archivedItem.id)),
  ).toBeNull();
  expect(
    screen.queryByTestId(inboxScreenTestIds.discard(archivedItem.id)),
  ).toBeNull();
});

it("SHOULD keep the actions of active items WHEN another item is read-only", () => {
  setup({ ...vmFor([expenseItem, archivedItem]) });

  expect(
    screen.getByTestId(inboxScreenTestIds.readOnlyNotice),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(inboxScreenTestIds.record(expenseItem.id)),
  ).toBeOnTheScreen();
  expect(
    screen.queryByTestId(inboxScreenTestIds.record(archivedItem.id)),
  ).toBeNull();
});

it("SHOULD show the empty state with a link to Integrations", () => {
  setup({ count: 0, groups: [], isEmpty: true });

  expect(screen.getByTestId(inboxScreenTestIds.empty)).toBeOnTheScreen();
  expect(screen.getByText("financial.inbox.empty")).toBeOnTheScreen();
  expect(screen.getByText("financial.inbox.emptyHint")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId(`${inboxScreenTestIds.empty}-action`));

  expect(handlers.onIntegrationsPress).toHaveBeenCalledTimes(1);
});

it("SHOULD show skeletons WHILE loading", () => {
  setup({ groups: [], isLoading: true });

  expect(screen.getAllByTestId(inboxScreenTestIds.skeleton)).toHaveLength(2);
});

it("SHOULD show the error state with a retry", () => {
  setup({ groups: [], isError: true });

  expect(screen.getByTestId(inboxScreenTestIds.error)).toBeOnTheScreen();
  expect(screen.getByText("financial.inbox.loadError")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId(`${inboxScreenTestIds.error}-action`));

  expect(handlers.onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD show the discard toast with Undo", () => {
  setup({
    toast: {
      durationMs: 5000,
      itemId: expenseItem.id,
      messageKey: "financial.inbox.discarded",
      undoable: true,
    },
  });

  expect(screen.getByText("financial.inbox.discarded")).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId(inboxScreenTestIds.toastUndo));

  expect(handlers.onUndo).toHaveBeenCalledTimes(1);
});

it("SHOULD show a short toast without Undo", () => {
  setup({
    toast: { durationMs: 3000, messageKey: "financial.inbox.restored" },
  });

  expect(screen.getByText("financial.inbox.restored")).toBeOnTheScreen();
  expect(screen.queryByTestId(inboxScreenTestIds.toastUndo)).toBeNull();
});

it("SHOULD render one column on compact WITH the actions, summary AND iPhone card", () => {
  jest.mocked(theme.useBreakpoint).mockReturnValue("compact");
  setup();

  expect(screen.getByTestId(inboxScreenTestIds.screen)).toBeOnTheScreen();
  expect(screen.getByText("Padaria")).toBeOnTheScreen();
  expect(
    screen.getByTestId(inboxScreenTestIds.record(expenseItem.id)),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(inboxScreenTestIds.discard(expenseItem.id)),
  ).toBeOnTheScreen();
  expect(screen.getByTestId(inboxScreenTestIds.summary)).toBeOnTheScreen();
  expect(screen.getByTestId(inboxScreenTestIds.iphone)).toBeOnTheScreen();
});

it("SHOULD hide the compact actions for an archived family", () => {
  jest.mocked(theme.useBreakpoint).mockReturnValue("compact");
  setup({ ...vmFor([archivedItem]) });

  expect(
    screen.getByTestId(inboxScreenTestIds.readOnlyNotice),
  ).toBeOnTheScreen();
  expect(
    screen.queryByTestId(inboxScreenTestIds.record(archivedItem.id)),
  ).toBeNull();
});

describe("upcoming (spec 172)", () => {
  const upcoming = new UpcomingUIModel(mixedDto, {
    filter: "all",
    languageTag: "en-US",
  });

  it("SHOULD show the Next 12 months panel on wide AND open the modal from it", () => {
    setup({ upcoming });

    fireEvent.press(screen.getByTestId(inboxScreenTestIds.upcomingPanelOpen));

    expect(
      screen.getByTestId(inboxScreenTestIds.upcomingPanel),
    ).toBeOnTheScreen();
    expect(handlers.onOpenUpcoming).toHaveBeenCalledWith();
  });

  it("SHOULD show the forecast summary line on compact AND open the modal from the icon button", () => {
    jest.mocked(theme.useBreakpoint).mockReturnValue("compact");
    setup({ upcoming });

    fireEvent.press(screen.getByTestId(inboxScreenTestIds.upcomingButton));

    expect(
      screen.getByText(/financial.inbox.upcoming.summaryLine/),
    ).toBeOnTheScreen();
    expect(handlers.onOpenUpcoming).toHaveBeenCalledWith();
  });

  it("SHOULD open the modal from the header button", () => {
    setup();

    fireEvent.press(screen.getByTestId(inboxScreenTestIds.upcomingButton));

    expect(handlers.onOpenUpcoming).toHaveBeenCalledWith();
  });

  it("SHOULD show the upcoming line AND open the modal on its origin", () => {
    const base = vmFor([expenseItem]);
    const card = {
      key: "FINANCING:fin-1",
      line: {
        amount: 4800000,
        count: 12,
        dots: 12,
        estimated: false,
        from: "Jan/2027",
        next: null,
        status: null,
        to: "Dec/2027",
      },
      next: null,
      originId: "fin-1",
      rows: [],
      source: "FINANCING" as const,
      upcomingOnly: false,
    };

    setup({ ...base, cards: [card] });

    fireEvent.press(
      screen.getByTestId("financial.inbox.originCard.upcomingLine.fin-1"),
    );

    expect(handlers.onOpenUpcoming).toHaveBeenCalledWith(card);
  });

  it("SHOULD show the next item without buttons for an upcoming-only card", () => {
    setup({
      cards: [
        {
          key: "GOAL:goal-1",
          line: null,
          next: {
            amount: 35900,
            dateText: "Jan 5",
            description: "Save for Trip",
          },
          originId: "goal-1",
          rows: [],
          source: "GOAL",
          upcomingOnly: true,
        },
      ],
    });

    expect(
      screen.getByTestId("financial.inbox.originCard.GOAL.goal-1.next"),
    ).toBeOnTheScreen();
    expect(screen.getByText("Save for Trip")).toBeOnTheScreen();
  });
});
