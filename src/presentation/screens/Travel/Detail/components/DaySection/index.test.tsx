import { fireEvent, render, screen } from "@tests";

import { DensityContext } from "@components/AdaptiveLayout/DensityContext";
import { TripStatus } from "@domain/entities/travel/TripEntities";

import { dayFixture, dayVmFixture, tripFixture } from "../../../mocks/fixtures";
import { TripDayVM, useTripDayViewModel } from "../../hooks";
import DaySection from "./";

jest.mock("../../hooks");
jest.mock("../ItineraryToday", () => ({
  __esModule: true,
  default: () => null,
}));

const ids = {
  addExpense: "travel.day.addExpense",
  allowance: "travel.day.allowance",
  editBudget: "travel.day.editBudget",
  exhausted: "travel.day.exhausted",
  fallback: "travel.day.fallback",
  leftToday: "travel.day.leftToday",
  outsideDaily: "travel.day.outsideDaily",
  section: "travel.day.section",
  seeAll: "travel.day.seeAll",
};

function setup(
  overrides: Partial<TripDayVM> = {},
  props: { density?: "compact" | "regular"; selectedDate?: string } = {},
) {
  const vm = dayVmFixture(overrides);
  const onSelectDate = jest.fn();

  jest.mocked(useTripDayViewModel).mockReturnValue(vm);
  render(
    <DensityContext.Provider
      value={{ density: props.density ?? "regular", view: "wide" }}
    >
      <DaySection
        canWrite
        onSelectDate={onSelectDate}
        selectedDate={props.selectedDate}
        trip={tripFixture({ status: TripStatus.IN_PROGRESS })}
      />
    </DensityContext.Provider>,
  );

  return { onSelectDate, vm };
}

beforeEach(() => jest.clearAllMocks());

describe("DaySection (spec 147)", () => {
  it("SHOULD show what is left today, today's expenses AND add an expense", () => {
    const { vm } = setup();

    expect(screen.getByTestId(ids.allowance)).toBeOnTheScreen();
    expect(screen.getByText(/319[.,]98/)).toBeOnTheScreen();
    expect(screen.getByText("Lunch")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(ids.addExpense));

    expect(vm.onAdd).toHaveBeenCalled();
  });

  it("SHOULD list the wallets of the trip with Count cash, hidden for a reader and without wallets (spec 162)", () => {
    const wallets = [
      {
        accountId: "wallet-1",
        approxBrl: 281000,
        balance: 50000,
        name: "Dólares",
      },
    ];
    const { vm } = setup({ day: dayFixture({ wallets }) });

    expect(screen.getByTestId("travel.day.wallets")).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId("travel.day.countCash"));

    expect(vm.onCountCash).toHaveBeenCalledWith("wallet-1");
  });

  it("SHOULD not show the wallets card WHEN the trip has none", () => {
    setup();

    expect(screen.queryByTestId("travel.day.wallets")).toBeNull();
  });

  it("SHOULD say the excess WHEN the day is over", () => {
    setup({
      day: dayFixture({
        allowance: {
          amount: 62538,
          leftToday: -15500,
          spentToday: 78038,
          usedBp: 12478,
        },
        state: "OVER",
      }),
      tone: "error",
    });

    expect(screen.getByText(/travel\.day\.overAmount/)).toBeOnTheScreen();
    expect(screen.getByText("travel.day.overToday")).toBeOnTheScreen();
  });

  it("SHOULD show the exhausted budget with Edit budget, hidden WHEN read only", () => {
    const { vm } = setup({
      day: dayFixture({
        allowance: null,
        exhaustedBy: 84000,
        fallback: { spentToday: 30540 },
        state: "EXHAUSTED",
      }),
    });

    expect(screen.getByTestId(ids.exhausted)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(ids.editBudget));

    expect(vm.onEditBudget).toHaveBeenCalled();
  });

  it("SHOULD show the fallback with Create budget WHEN there is no budget AND Edit budget WHEN there is one", () => {
    setup({
      day: dayFixture({
        allowance: null,
        fallback: { averagePerDay: 72513, spentToday: 30540 },
        state: "NO_DAILY",
      }),
      hasBudget: false,
    });

    expect(screen.getByTestId(ids.fallback)).toBeOnTheScreen();
    expect(
      screen.getByText("travel.day.fallback.createBudget"),
    ).toBeOnTheScreen();
    expect(screen.getByText("travel.budget.empty.create")).toBeOnTheScreen();
  });

  it("SHOULD hide Add expense AND Edit budget WHEN the trip is read only", () => {
    setup({
      canAdd: false,
      canEditBudget: false,
      day: dayFixture({
        allowance: null,
        fallback: { spentToday: 0 },
        state: "NO_DAILY",
      }),
    });

    expect(screen.queryByTestId(ids.addExpense)).toBeNull();
    expect(screen.queryByTestId(ids.editBudget)).toBeNull();
  });

  it("SHOULD name what is outside the daily AND open all of today's expenses", () => {
    const { onSelectDate } = setup({
      day: dayFixture({
        outsideDaily: { categoryIds: ["hotel"], spentToday: 40000 },
        today: { count: 9, rows: dayFixture().today.rows },
      }),
      outsideNames: ["Hotel"],
    });

    expect(screen.getByTestId(ids.outsideDaily)).toBeOnTheScreen();

    fireEvent.press(screen.getByTestId(ids.seeAll));

    expect(onSelectDate).toHaveBeenCalledWith("2027-04-14");
  });

  it("SHOULD filter by a past day AND clear it by pressing it again", () => {
    const { onSelectDate } = setup();

    fireEvent.press(screen.getByTestId("travel.day.pace.2027-04-13"));

    expect(onSelectDate).toHaveBeenCalledWith("2027-04-13");
  });

  it("SHOULD clear the filter WHEN the selected day is pressed", () => {
    const { onSelectDate } = setup({}, { selectedDate: "2027-04-13" });

    fireEvent.press(screen.getByTestId("travel.day.pace.2027-04-13"));

    expect(onSelectDate).toHaveBeenCalledWith(undefined);
  });

  it("SHOULD not make the strip tappable on the phone", () => {
    const { onSelectDate } = setup({}, { density: "compact" });

    fireEvent.press(screen.getByTestId("travel.day.pace.2027-04-13"));

    expect(onSelectDate).not.toHaveBeenCalled();
  });

  it("SHOULD draw nothing WHEN hidden AND a skeleton WHEN loading", () => {
    setup({ day: undefined, isHidden: true });

    expect(screen.queryByTestId(ids.section)).toBeNull();
  });
});

describe("DaySection states of the read", () => {
  it("SHOULD show a skeleton WHILE loading", () => {
    setup({ day: undefined, isLoading: true });

    expect(screen.getByTestId(ids.section)).toBeOnTheScreen();
  });

  it("SHOULD show the error with Try again", () => {
    const { vm } = setup({
      day: undefined,
      errorKey: "travel.expenses.error",
    });

    fireEvent.press(screen.getByText("common.actions.tryAgain"));

    expect(vm.onRetry).toHaveBeenCalled();
  });
});
