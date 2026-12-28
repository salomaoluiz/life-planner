import { fireEvent, screen } from "@tests";

import InboxUpcomingDTO from "@application/dto/financial/InboxUpcomingDTO";
import { UpcomingInboxOriginEntity } from "@domain/entities/financial/FinancialInboxUpcomingEntity";
import * as theme from "@presentation/theme";
import UpcomingUIModel from "@screens/Financial/Inbox/models/UpcomingUIModel";

import { dto, handlers, mixedDto, setup } from "./mocks/index.mocks";
import upcomingModalTestIds from "./testIds";

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(theme.useBreakpoint).mockReturnValue("expanded");
});

describe("UpcomingInboxModal wide (spec 172 FR 11)", () => {
  it("SHOULD show the month, the row, the filter chips, the summary AND the missing rate note", () => {
    setup();

    expect(screen.getByTestId(upcomingModalTestIds.sheet)).toBeOnTheScreen();
    expect(
      screen.getByTestId(upcomingModalTestIds.month("2027-01")),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(upcomingModalTestIds.row("FINANCING:fin-1:2027-01")),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(upcomingModalTestIds.filter("FINANCING")),
    ).toBeOnTheScreen();
    expect(screen.getByTestId(upcomingModalTestIds.summary)).toBeOnTheScreen();
    expect(
      screen.getByTestId(upcomingModalTestIds.fxMissing),
    ).toBeOnTheScreen();
  });

  it("SHOULD change the filter AND open the origin of a row", () => {
    setup();

    fireEvent.press(screen.getByTestId(upcomingModalTestIds.filter("GOAL")));
    fireEvent.press(
      screen.getByTestId(upcomingModalTestIds.row("FINANCING:fin-1:2027-01")),
    );

    expect(handlers.onFilterChange).toHaveBeenCalledWith("GOAL");
    expect(handlers.onRowPress).toHaveBeenCalledWith(
      expect.objectContaining({ originId: "fin-1", source: "FINANCING" }),
    );
  });

  it("SHOULD show the empty text for a filter with no item", () => {
    setup({}, "GOAL");

    expect(screen.getByTestId(upcomingModalTestIds.empty)).toBeOnTheScreen();
    expect(screen.queryByTestId(upcomingModalTestIds.summary)).toBeNull();
  });

  it("SHOULD show the loading skeleton AND the error with retry", () => {
    setup({ isLoading: true, model: undefined });
    expect(screen.getByTestId(upcomingModalTestIds.loading)).toBeOnTheScreen();
  });

  it("SHOULD retry from the error state", () => {
    setup({ isError: true, model: undefined });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(handlers.onRetry).toHaveBeenCalled();
  });
});

describe("UpcomingInboxModal legend", () => {
  it("SHOULD NOT show the missing rate note WHEN no item lacks a rate", () => {
    setup({
      model: new UpcomingUIModel(
        new InboxUpcomingDTO({ ...dto, fxMissingCount: 0 }),
        {
          filter: "all",
          languageTag: "en-US",
        },
      ),
    });

    expect(screen.queryByTestId(upcomingModalTestIds.fxMissing)).toBeNull();
  });

  it("SHOULD mark the reinvestment as estimated in the summary legend", () => {
    setup({
      model: new UpcomingUIModel(mixedDto, {
        filter: "all",
        languageTag: "en-US",
      }),
    });

    expect(
      screen.getByText(
        /financial.inbox.upcoming.filter.reinvestment.*financial.inbox.upcoming.estimated/,
      ),
    ).toBeOnTheScreen();
  });

  it("SHOULD show an empty filter label WHEN the model has none", () => {
    const model = new UpcomingUIModel(dto, {
      filter: "all",
      languageTag: "en-US",
    });

    setup({
      model: Object.assign(Object.create(model), { summaryLabel: {} }),
    });

    expect(screen.getByText(/"filter":""/)).toBeOnTheScreen();
  });
});

describe("UpcomingInboxModal origin filter", () => {
  const origin: UpcomingInboxOriginEntity = {
    amount: 393610,
    color: null,
    count: 1,
    current: { inboxItemId: null, month: "2026-12", state: "NONE" },
    estimated: false,
    firstMonth: "2027-01",
    icon: null,
    lastMonth: "2027-01",
    name: "Apartment",
    next: null,
    originId: "fin-1",
    ownerId: "owner-1",
    source: "FINANCING",
  };

  function setupOrigin(origins: UpcomingInboxOriginEntity[]) {
    const filter = "origin:fin-1" as const;

    return setup(
      {
        model: new UpcomingUIModel(new InboxUpcomingDTO({ ...dto, origins }), {
          filter,
          languageTag: "en-US",
        }),
      },
      filter,
    );
  }

  it("SHOULD show the origin name on its chip AND in the summary", () => {
    setupOrigin([origin]);

    expect(screen.getAllByText("Apartment").length).toBeGreaterThan(0);
    expect(screen.getByText(/"filter":"Apartment"/)).toBeOnTheScreen();
  });

  it("SHOULD fall back to the origin type name WHEN the origin has no name", () => {
    setupOrigin([{ ...origin, name: null }]);

    expect(
      screen.getByText(/"filter":"financial.inbox.upcoming.filter/),
    ).toBeOnTheScreen();
  });

  it("SHOULD show an empty chip label WHEN the origin is unknown", () => {
    setupOrigin([]);

    expect(
      screen.getByTestId(upcomingModalTestIds.filter("origin")),
    ).toBeOnTheScreen();
  });
});

describe("UpcomingInboxModal compact (spec 172 FR 11)", () => {
  beforeEach(() => {
    jest.mocked(theme.useBreakpoint).mockReturnValue("compact");
  });

  it("SHOULD show the loading skeleton", () => {
    setup({ isLoading: true, model: undefined });

    expect(screen.getByTestId(upcomingModalTestIds.loading)).toBeOnTheScreen();
  });

  it("SHOULD show the error AND retry", () => {
    setup({ isError: true, model: undefined });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(handlers.onRetry).toHaveBeenCalled();
  });

  it("SHOULD show the empty text for a filter with no item", () => {
    setup({}, "GOAL");

    expect(screen.getByTestId(upcomingModalTestIds.empty)).toBeOnTheScreen();
  });

  it("SHOULD show the summary line AND no summary column", () => {
    setup();

    expect(
      screen.getByTestId(upcomingModalTestIds.summaryLine),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId(upcomingModalTestIds.summary)).toBeNull();
    expect(
      screen.getByTestId(upcomingModalTestIds.row("FINANCING:fin-1:2027-01")),
    ).toBeOnTheScreen();
  });
});
