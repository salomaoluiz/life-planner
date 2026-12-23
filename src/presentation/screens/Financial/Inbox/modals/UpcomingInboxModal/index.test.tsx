import { fireEvent, screen } from "@tests";

import * as theme from "@presentation/theme";

import { handlers, setup } from "./mocks/index.mocks";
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

describe("UpcomingInboxModal compact (spec 172 FR 11)", () => {
  beforeEach(() => {
    jest.mocked(theme.useBreakpoint).mockReturnValue("compact");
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
