import { fireEvent, screen } from "@tests";

import * as theme from "@presentation/theme";

import {
  handlers,
  indexes,
  reinvestmentOwners,
  reinvestmentViewModel,
  setup,
} from "./mocks/index.mocks";
import settingsTestIds from "./testIds";

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(theme, "useBreakpoint").mockReturnValue("expanded");
});

it("SHOULD show the module AND the Settings section in the header, the subtitle AND when it was updated", () => {
  setup();

  expect(screen.getByText("navigation.tabs.investments")).toBeOnTheScreen();
  expect(
    screen.getAllByText("investment.sections.settings").length,
  ).toBeGreaterThan(0);
  expect(screen.getByText("investment.settings.subtitle")).toBeOnTheScreen();
  expect(screen.getByTestId(settingsTestIds.updatedAt)).toBeOnTheScreen();
});

it("SHOULD show the three index cards with their values AND the followers", () => {
  setup();

  expect(screen.getByTestId(settingsTestIds.card("cdi"))).toBeOnTheScreen();
  expect(screen.getByTestId(settingsTestIds.card("selic"))).toBeOnTheScreen();
  expect(screen.getByTestId(settingsTestIds.card("ipca"))).toBeOnTheScreen();
  expect(screen.getByText(/^14[.,]90%$/)).toBeOnTheScreen();
  expect(screen.getByText(/^15[.,]00%$/)).toBeOnTheScreen();
  expect(screen.getByText(/^4[.,]68%$/)).toBeOnTheScreen();
  expect(screen.getByText("4")).toBeOnTheScreen();
});

it("SHOULD open the history of the chosen index", () => {
  setup();

  fireEvent.press(screen.getByTestId(settingsTestIds.history.open("IPCA")));
  fireEvent.press(screen.getByTestId(settingsTestIds.history.open("CDI")));

  expect(handlers.onOpenHistory).toHaveBeenNthCalledWith(1, "IPCA");
  expect(handlers.onOpenHistory).toHaveBeenNthCalledWith(2, "CDI");
});

it("SHOULD show the FX pairs, read only, AND where the values come from", () => {
  setup();

  expect(screen.getByTestId(settingsTestIds.fx)).toBeOnTheScreen();
  expect(screen.getByText("USD → BRL")).toBeOnTheScreen();
  expect(screen.getByTestId(settingsTestIds.source)).toBeOnTheScreen();
});

it("SHOULD hide the FX section WHEN no pair is stored", () => {
  setup({ data: { ...indexes, fx: [] } });

  expect(screen.queryByTestId(settingsTestIds.fx)).toBeNull();
});

it("SHOULD refresh from the header button", () => {
  setup();

  fireEvent.press(screen.getByTestId(settingsTestIds.refresh));

  expect(handlers.onRefresh).toHaveBeenCalledTimes(1);
});

it("SHOULD warn WHEN an index is stale, with the last value kept", () => {
  setup({
    notice: {
      date: "09/11/2026",
      index: "CDI",
      value: "14,90",
      valueDate: "08/11/2026",
    },
  });

  expect(screen.getByTestId(settingsTestIds.staleBanner)).toBeOnTheScreen();
  expect(screen.getByText(/investment.settings.stale/)).toBeOnTheScreen();
});

it("SHOULD show the empty state with Fetch now BEFORE the first run", () => {
  setup({ data: undefined, isEmpty: true });

  expect(screen.getByTestId(settingsTestIds.empty)).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(settingsTestIds.emptyFetch));

  expect(handlers.onRefresh).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId(settingsTestIds.card("cdi"))).toBeNull();
});

it("SHOULD show skeletons while loading, no cards AND no empty state", () => {
  setup({ data: undefined, isLoading: true });
  expect(screen.queryByTestId(settingsTestIds.card("cdi"))).toBeNull();
  expect(screen.queryByTestId(settingsTestIds.empty)).toBeNull();
});

it("SHOULD show the retry WHEN the load failed", () => {
  setup({ data: undefined, isError: true });

  expect(screen.getByTestId(settingsTestIds.errorRetry)).toBeOnTheScreen();
  fireEvent.press(screen.getByText("investment.settings.retry"));

  expect(handlers.onRetry).toHaveBeenCalledTimes(1);
});

it("SHOULD show the minute limit toast", () => {
  setup({ toastVisible: true });

  expect(screen.getByText("investment.settings.tooMany")).toBeOnTheScreen();
});

describe("monthly reinvestment", () => {
  it("SHOULD show the section with the help AND one card per owner with its switch", () => {
    setup();

    expect(
      screen.getByTestId(settingsTestIds.reinvestment.root),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("investment.settings.reinvestment.title"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("investment.settings.reinvestment.help"),
    ).toBeOnTheScreen();
    expect(
      screen.getByText("investment.settings.reinvestment.helpExtra"),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(settingsTestIds.reinvestment.card("user-id")),
    ).toBeOnTheScreen();
    expect(screen.getByText("Test User")).toBeOnTheScreen();
    expect(
      screen.getByText("investment.settings.reinvestment.kind.personal"),
    ).toBeOnTheScreen();
    expect(
      screen.getAllByText("investment.settings.reinvestment.kind.family")
        .length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByTestId(settingsTestIds.reinvestment.switch("user-id")).props
        .value,
    ).toBe(true);
    expect(
      screen.getByTestId(settingsTestIds.reinvestment.switch("family-1")).props
        .value,
    ).toBe(false);
  });

  it("SHOULD toggle an owner switch", () => {
    setup();

    fireEvent(
      screen.getByTestId(settingsTestIds.reinvestment.switch("family-1")),
      "valueChange",
      true,
    );

    expect(handlers.onToggle).toHaveBeenCalledWith("family-1", true);
  });

  it("SHOULD show the pickers AND the preview WHEN the switch is on, AND the off hint otherwise", () => {
    setup();

    expect(
      screen.getByTestId(
        `${settingsTestIds.reinvestment.category("user-id")}-field`,
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(settingsTestIds.reinvestment.account("user-id")),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        'investment.settings.reinvestment.preview {"amount":"R$ 300.00","received":"R$ 280.30"}',
      ),
    ).toBeOnTheScreen();
    expect(
      screen.queryByTestId(
        `${settingsTestIds.reinvestment.category("family-1")}-field`,
      ),
    ).toBeNull();
    expect(
      screen.getAllByText("investment.settings.reinvestment.offHint").length,
    ).toBeGreaterThan(0);
  });

  it("SHOULD show the missing FX note WHEN the preview reports one", () => {
    setup({
      reinvestment: reinvestmentViewModel({
        owners: [
          { ...reinvestmentOwners[0], missingFxCount: 2 },
          ...reinvestmentOwners.slice(1),
        ],
      }),
    });

    expect(
      screen.getByText(
        'investment.settings.reinvestment.missingFx_other {"count":2}',
      ),
    ).toBeOnTheScreen();
    expect(
      screen.getByTestId(settingsTestIds.reinvestment.missingFx("user-id")),
    ).toBeOnTheScreen();
  });

  it("SHOULD change the category AND the account of the owner", () => {
    setup();

    fireEvent.press(
      screen.getByTestId(
        `${settingsTestIds.reinvestment.category("user-id")}-field`,
      ),
    );
    fireEvent.press(
      screen.getByTestId(
        `${settingsTestIds.reinvestment.category("user-id")}-picker-option-cat-2`,
      ),
    );
    expect(handlers.onCategoryChange).toHaveBeenCalledWith("user-id", "cat-2");

    fireEvent.press(
      screen.getByTestId(settingsTestIds.reinvestment.account("user-id")),
    );
    fireEvent.press(
      screen.getByTestId(
        `${settingsTestIds.reinvestment.account("user-id")}-option-account-1`,
      ),
    );
    expect(handlers.onAccountChange).toHaveBeenCalledWith(
      "user-id",
      "account-1",
    );
  });

  it("SHOULD offer to create the default category only WHEN the owner has none AND call the handler", () => {
    setup({
      reinvestment: reinvestmentViewModel({
        owners: [{ ...reinvestmentOwners[0], canCreateCategory: true }],
      }),
    });

    expect(
      screen.queryByTestId(
        settingsTestIds.reinvestment.createCategory("family-1"),
      ),
    ).toBeNull();
    fireEvent.press(
      screen.getByTestId(
        settingsTestIds.reinvestment.createCategory("user-id"),
      ),
    );

    expect(handlers.onCreateCategory).toHaveBeenCalledWith(
      "user-id",
      "investment.settings.reinvestment.defaultCategoryName",
    );
  });

  it("SHOULD show the archived family read-only with its controls disabled", () => {
    setup({
      reinvestment: reinvestmentViewModel({
        owners: [
          {
            ...reinvestmentOwners[2],
            categoryId: "category-old",
            enabled: true,
          },
        ],
      }),
    });

    expect(
      screen.getByTestId(settingsTestIds.reinvestment.readOnly("family-old")),
    ).toBeOnTheScreen();
    expect(screen.getByText("family.archived.banner")).toBeOnTheScreen();
    expect(
      screen.getByTestId(settingsTestIds.reinvestment.switch("family-old"))
        .props.disabled,
    ).toBe(true);
  });

  it("SHOULD show the loading, the error with retry AND the reinvestment toast", () => {
    setup({
      reinvestment: reinvestmentViewModel({
        isLoading: true,
        owners: [],
      }),
    });
    expect(
      screen.queryByTestId(settingsTestIds.reinvestment.card("user-id")),
    ).toBeNull();

    setup({
      reinvestment: reinvestmentViewModel({
        isError: true,
        owners: [],
      }),
    });
    fireEvent.press(screen.getByText("investment.settings.retry"));
    expect(handlers.onRetry).toHaveBeenCalled();

    setup({
      reinvestment: reinvestmentViewModel({
        toast: {
          messageKey: "investment.settings.reinvestment.errors.invalidCategory",
        },
      }),
    });
    expect(
      screen.getByTestId(settingsTestIds.reinvestment.toast),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        "investment.settings.reinvestment.errors.invalidCategory",
      ),
    ).toBeOnTheScreen();
  });
});
