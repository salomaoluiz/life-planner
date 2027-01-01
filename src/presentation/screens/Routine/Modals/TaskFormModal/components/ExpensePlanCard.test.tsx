import { fireEvent, render, screen } from "@tests";

import routineTestIds from "@screens/Routine/testIds";

import {
  defaultExpensePlanForm,
  ExpensePlanForm,
} from "../models/expensePlanForm";
import ExpensePlanCard, { ExpensePlanCardProps } from "./ExpensePlanCard";

const ids = routineTestIds.taskForm;

function setup(
  form: Partial<ExpensePlanForm> = {},
  props: Partial<ExpensePlanCardProps> = {},
) {
  const handlers = { onChange: jest.fn(), onNewPlan: jest.fn() };

  render(
    <ExpensePlanCard
      categoryNodes={[
        { color: "#123456", icon: "home", id: "cat-1", name: "Home" },
      ]}
      compact={false}
      currency="BRL"
      form={{ ...defaultExpensePlanForm(), ...form }}
      invalid={false}
      preview=""
      sourceOptions={[{ label: "Main account", value: "ACCOUNT:acc-1" }]}
      taskName="Pest control"
      {...handlers}
      {...props}
    />,
  );

  return handlers;
}

describe("ExpensePlanCard", () => {
  it("SHOULD show only the switch AND its hint WHEN it is off", () => {
    setup();

    expect(screen.getByTestId(ids.expensePlanSwitch)).toBeOnTheScreen();
    expect(screen.getByText("routines.expensePlan.hint")).toBeOnTheScreen();
    expect(screen.queryByTestId(ids.expensePlanValue)).toBeNull();
  });

  it("SHOULD report the switch", () => {
    const { onChange } = setup();

    fireEvent.press(screen.getByTestId(ids.expensePlanSwitch));

    expect(onChange).toHaveBeenCalledWith({ on: true });
  });

  it("SHOULD show value, category, source, description, the preview AND the warning WHEN it is on", () => {
    setup(
      { on: true, valueCents: 35000 },
      { preview: "Next: Sep 12 · R$ 350,00 · then every 6 months" },
    );

    expect(screen.getByTestId(ids.expensePlanValue)).toBeOnTheScreen();
    expect(
      screen.getByTestId(`${ids.expensePlanCategory}-field`),
    ).toBeOnTheScreen();
    expect(screen.getByTestId(ids.expensePlanSource)).toBeOnTheScreen();
    expect(screen.getByTestId(ids.expensePlanDescription)).toBeOnTheScreen();
    expect(screen.getByTestId(ids.expensePlanPreview)).toBeOnTheScreen();
    expect(screen.getByText("routines.expensePlan.warn")).toBeOnTheScreen();
  });

  it("SHOULD say there is no account or card WHEN the owner has none", () => {
    setup({ on: true }, { sourceOptions: [] });

    expect(screen.getByText("routines.expensePlan.noSource")).toBeOnTheScreen();
  });

  it("SHOULD show the refusal of the API under the card AND keep the fields", () => {
    setup(
      { on: true },
      { errorKey: "routines.errors.EXPENSE_PLAN_REMOVE_FIRST" },
    );

    expect(screen.getByTestId(ids.expensePlanError)).toBeOnTheScreen();
    expect(screen.getByTestId(ids.expensePlanValue)).toBeOnTheScreen();
  });

  it("SHOULD show the reason AND Set a new plan for an ended plan", () => {
    const { onNewPlan } = setup(
      {
        ended: { recurrenceId: "rec-1" } as never,
      },
      {
        endedLastValue: "Value: R$ 350,00",
        endedReasonKey: "routines.expensePlan.ended.SOURCE_ARCHIVED",
      },
    );

    expect(screen.getByTestId(ids.expensePlanEnded)).toBeOnTheScreen();
    expect(screen.queryByTestId(ids.expensePlanSwitch)).toBeNull();

    fireEvent.press(screen.getByTestId(ids.expensePlanNewPlan));

    expect(onNewPlan).toHaveBeenCalledTimes(1);
  });
});
