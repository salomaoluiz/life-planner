import { fireEvent, screen } from "@tests";

import * as theme from "@presentation/theme";

import { handlers, provider, setup, sources } from "./mocks/index.mocks";
import dataSourcesTestIds from "./testIds";

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

it("SHOULD show the module, the Data sources section, the subtitle AND the month with its renewal", () => {
  setup();

  expect(screen.getByText("navigation.tabs.investments")).toBeOnTheScreen();
  expect(
    screen.getAllByText("investment.sections.dataSources").length,
  ).toBeGreaterThan(0);
  expect(screen.getByText("investment.dataSources.subtitle")).toBeOnTheScreen();
  expect(screen.getByTestId(dataSourcesTestIds.month)).toBeOnTheScreen();
});

it("SHOULD warn WHEN brapi is reserved AND hide the banner otherwise", () => {
  setup();
  expect(screen.getByTestId(dataSourcesTestIds.banner)).toBeOnTheScreen();

  screen.unmount();
  setup({ banner: null });
  expect(screen.queryByTestId(dataSourcesTestIds.banner)).toBeNull();
});

it("SHOULD show one card per provider with its status", () => {
  setup();

  for (const row of sources.providers) {
    expect(
      screen.getByTestId(dataSourcesTestIds.card(row.provider)),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(dataSourcesTestIds.status(row.provider)),
    ).toBeOnTheScreen();
  }
});

it("SHOULD draw the usage bar with the job share mark for the provider with a quota, a plain line for the others", () => {
  setup();

  expect(
    screen.getByTestId(dataSourcesTestIds.usageBar("BRAPI")),
  ).toBeOnTheScreen();
  expect(
    screen.getByTestId(`${dataSourcesTestIds.usageBar("BRAPI")}-mark`),
  ).toBeOnTheScreen();
  expect(screen.queryByTestId(dataSourcesTestIds.usageBar("YAHOO"))).toBeNull();
  expect(
    screen.getByTestId(dataSourcesTestIds.usage("YAHOO")),
  ).toBeOnTheScreen();
});

it("SHOULD test the chosen provider AND block the other buttons while one runs", () => {
  setup();

  fireEvent.press(screen.getByTestId(dataSourcesTestIds.test("YAHOO")));
  expect(handlers.onTest).toHaveBeenCalledWith("YAHOO");

  screen.unmount();
  setup({ testing: "YAHOO" });
  expect(screen.getByTestId(dataSourcesTestIds.test("BRAPI"))).toBeDisabled();
});

it("SHOULD turn the test off for a provider that is off", () => {
  setup({
    data: {
      ...sources,
      providers: [provider({ provider: "YAHOO", status: "DISABLED" })],
    },
  });

  expect(screen.getByTestId(dataSourcesTestIds.test("YAHOO"))).toBeDisabled();
});

it("SHOULD tell the result of a test: answered, failed AND too soon", () => {
  setup({
    outcomes: {
      BRAPI: { kind: "tooSoon", seconds: 40 },
      PTAX: {
        kind: "answer",
        result: { error: "TIMEOUT", latencyMs: 5000, ok: false },
      },
      YAHOO: {
        kind: "answer",
        result: { error: null, latencyMs: 412, ok: true },
      },
    },
  });

  expect(
    screen.getByTestId(dataSourcesTestIds.testResult("BRAPI")),
  ).toBeOnTheScreen();
  expect(screen.getByText(/investment\.dataSources\.testOk/)).toBeOnTheScreen();
  expect(
    screen.getByText(/investment\.dataSources\.testFailed/),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/investment\.dataSources\.testTooSoon/),
  ).toBeOnTheScreen();

  screen.unmount();
  setup({ outcomes: { YAHOO: { kind: "failed" } } });
  expect(
    screen.getByTestId(dataSourcesTestIds.testResult("YAHOO")),
  ).toBeOnTheScreen();
});

it("SHOULD list what comes from where, with the order of the sources AND the last answer", () => {
  setup();

  expect(screen.getByTestId(dataSourcesTestIds.whereFrom)).toBeOnTheScreen();
  expect(
    screen.getByTestId(dataSourcesTestIds.chain("QUOTE_INTRADAY_B3")),
  ).toBeOnTheScreen();
  expect(screen.getByText("Yahoo → Brapi")).toBeOnTheScreen();
  expect(screen.getByText("Yahoo · 13:05")).toBeOnTheScreen();
  expect(
    screen.getByText("investment.dataSources.neverAnswered"),
  ).toBeOnTheScreen();
});

it("SHOULD show skeleton cards WHILE loading", () => {
  setup({ data: undefined, isLoading: true });

  expect(screen.queryByTestId(dataSourcesTestIds.whereFrom)).toBeNull();
  expect(screen.queryByTestId(dataSourcesTestIds.card("BRAPI"))).toBeNull();
});

it("SHOULD show the error with a retry", () => {
  setup({ data: undefined, isError: true });

  expect(screen.getByTestId(dataSourcesTestIds.errorRetry)).toBeOnTheScreen();
  fireEvent.press(screen.getByText("investment.dataSources.retry"));

  expect(handlers.onRetry).toHaveBeenCalled();
});
