import { render } from "@tests";

import { DensityContext } from "@components/AdaptiveLayout/DensityContext";

import MonthSummary from "../";

const onRetry = jest.fn();

function setup(
  props: Partial<React.ComponentProps<typeof MonthSummary>> = {},
  density: "compact" | "regular" = "regular",
) {
  render(
    <DensityContext.Provider value={{ density, view: "wide" }}>
      <MonthSummary
        balanceCents={1000}
        balanceLabel={"Balance"}
        errorMessage={"boom"}
        expenseCents={2000}
        expensesLabel={"Expenses"}
        incomeCents={3000}
        incomesLabel={"Incomes"}
        isError={false}
        isLoading={false}
        onRetry={onRetry}
        retryLabel={"Try again"}
        scopeLabel={"Everything"}
        {...props}
      />
    </DensityContext.Provider>,
  );

  return { onRetry };
}

beforeEach(() => {
  jest.clearAllMocks();
});

// Fix-7 B: the card as the phone shows it.
function setupCompact(
  props: Partial<React.ComponentProps<typeof MonthSummary>> = {},
) {
  return setup(props, "compact");
}

export { setup, setupCompact };
