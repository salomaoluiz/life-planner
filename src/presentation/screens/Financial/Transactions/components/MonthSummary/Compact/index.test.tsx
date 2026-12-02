import { screen } from "@tests";

import { AmountText } from "@components";

import { setupCompact } from "../mocks/index.mocks";

const labels = {
  expenses: "Expenses",
  income: "Incomes",
  projected: "Projected",
  result: "Result",
  resultWithProjectedA11y: "Result with projected",
  toPay: "To pay",
  toReceive: "To receive",
  withProjected: "with projected",
};

function values(overrides = {}) {
  return {
    balanceCents: 1230455,
    expenseCents: 2010545,
    incomeCents: 3241000,
    projectedExpenseCents: 0,
    projectedIncomeCents: 0,
    toPayCents: 487090,
    toReceiveCents: 250000,
    ...overrides,
  };
}

const favorite = {
  emphasis: "primary" as const,
  key: "favorite",
  label: "Nubank",
  values: values(),
};
const total = {
  emphasis: "muted" as const,
  key: "total",
  label: "Total",
  values: values({ balanceCents: 1894720 }),
};

function table(props = {}) {
  return setupCompact({
    columns: [favorite, total],
    rowA11yLabel: (label, parts) => `${label}: ${parts.join(" | ")}`,
    tableLabels: labels,
    tableTestID: "table",
    valuesInLabel: "Everything · values in R$",
    ...props,
  });
}

describe("favorite | total table", () => {
  it("SHOULD render both columns, name the currency once and drop the symbol from the cells", () => {
    table();

    expect(screen.getByText("Nubank")).toBeOnTheScreen();
    expect(screen.getByText("Total")).toBeOnTheScreen();
    expect(screen.getByText("Everything · values in R$")).toBeOnTheScreen();
    expect(screen.getByTestId("table-favorite-balanceCents")).toHaveTextContent(
      /^12,304\.55$/,
    );
    expect(screen.getByTestId("table-total-balanceCents")).toBeOnTheScreen();
  });

  it("SHOULD hide the pending rows WHEN every column is zero", () => {
    table({
      columns: [
        { ...favorite, values: values({ toPayCents: 0, toReceiveCents: 0 }) },
        { ...total, values: values({ toPayCents: 0, toReceiveCents: 0 }) },
      ],
    });

    expect(screen.queryByText("To pay")).toBeNull();
    expect(screen.queryByText("To receive")).toBeNull();
    expect(screen.getByText("Incomes")).toBeOnTheScreen();
  });

  it("SHOULD show signs on Projected, the caption and the a11y label with the currency", () => {
    table({
      columns: [
        {
          ...favorite,
          values: values({
            projectedExpenseCents: 1342410,
            projectedIncomeCents: 1611058,
          }),
        },
        total,
      ],
    });

    expect(screen.getByText("+16,110.58")).toBeOnTheScreen();
    expect(screen.getByText("−13,424.10")).toBeOnTheScreen();
    expect(screen.getByText("with projected")).toBeOnTheScreen();
    expect(
      screen.getByLabelText(/^Result with projected: .*R\$.*\|.*R\$/),
    ).toBeOnTheScreen();
  });

  it("SHOULD never ellipsize an amount", () => {
    table();

    screen.UNSAFE_getAllByType(AmountText).forEach((node) => {
      expect(node.props.fit).toBe(true);
    });
  });
});

describe("single figure", () => {
  it("SHOULD put the result on the title line and list the projected line", () => {
    setupCompact({
      balanceCents: 12190,
      projectedExpenseCents: 1570280,
      projectedIncomeCents: 1824000,
      projectedLabel: "Projected",
      projectedTestID: "projected-line",
      withProjectedLabel: "with projected",
    });

    expect(screen.getByText("with projected")).toBeOnTheScreen();
    expect(screen.getByTestId("projected-line")).toBeOnTheScreen();
    expect(screen.getByText(/^\+R\$/)).toBeOnTheScreen();
  });

  it("SHOULD show the pending captions only WHEN something is pending", () => {
    setupCompact({
      toPayCents: 0,
      toPayLabel: "To pay",
      toReceiveCents: 500,
      toReceiveLabel: "To receive",
    });

    expect(screen.getByText("To receive")).toBeOnTheScreen();
    expect(screen.queryByText("To pay")).toBeNull();
  });
});
