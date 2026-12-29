import { fireEvent, render, screen } from "@tests";

import {
  balanceFixture,
  ME,
} from "@screens/Routine/Balance/mocks/balance.fixtures";
import { toBalanceUI } from "@screens/Routine/Balance/models/BalanceUIModel";

import SuggestionsCard from "./";

const t = ((key: string, params?: Record<string, unknown>) =>
  params ? `${key} ${JSON.stringify(params)}` : key) as never;

function uiOf(overrides = {}) {
  return toBalanceUI(balanceFixture(overrides), {
    languageTag: "en-US",
    meId: ME,
    t,
  });
}

it("SHOULD show a card per suggestion AND apply the one pressed, named by the whole sentence", () => {
  const onApply = jest.fn();
  const ui = uiOf();

  render(
    <SuggestionsCard
      compact={false}
      disabled={false}
      onApply={onApply}
      ui={ui}
    />,
  );
  fireEvent.press(
    screen.getByTestId("routines.balance.suggestion.bathroom.apply"),
  );

  expect(onApply).toHaveBeenCalledWith(ui.suggestions[0]);
  expect(
    screen.getByTestId("routines.balance.suggestion.bathroom.apply").props
      .accessibilityLabel,
  ).toContain("Clean the bathroom");
  expect(screen.getAllByText(/routines.balance.moveDiff/)).toHaveLength(3);
  expect(screen.getByTestId("routines.balance.suggestions")).toBeOnTheScreen();
});

it("SHOULD show the short meta AND a full-width Apply on the phone", () => {
  render(
    <SuggestionsCard
      compact
      disabled={false}
      onApply={jest.fn()}
      ui={uiOf()}
    />,
  );

  expect(screen.getAllByText(/routines.balance.moveMetaShort/)).toHaveLength(3);
  expect(screen.queryByText(/routines.balance.moveDiff/)).toBeNull();
});

it("SHOULD NOT apply while a write is on", () => {
  const onApply = jest.fn();

  render(
    <SuggestionsCard compact={false} disabled onApply={onApply} ui={uiOf()} />,
  );
  fireEvent.press(
    screen.getByTestId("routines.balance.suggestion.bathroom.apply"),
  );

  expect(onApply).not.toHaveBeenCalled();
});

it.each([
  [
    "balanced",
    {
      balance: { balanced: true, mean: 10, spread: 1, tolerance: 2 },
      suggestions: [],
    },
    "routines.balance.emptyBalanced",
  ],
  ["noMove", { suggestions: [] }, "routines.balance.emptyNoMove"],
])("SHOULD say why there is no suggestion (%s)", (_name, overrides, text) => {
  render(
    <SuggestionsCard
      compact={false}
      disabled={false}
      onApply={jest.fn()}
      ui={uiOf(overrides)}
    />,
  );

  expect(
    screen.getByTestId("routines.balance.suggestionsEmpty"),
  ).toHaveTextContent(text);
  expect(screen.getByText("routines.balance.footer")).toBeOnTheScreen();
});

it("SHOULD show no card on a past week or an archived family", () => {
  render(
    <SuggestionsCard
      compact={false}
      disabled={false}
      onApply={jest.fn()}
      ui={uiOf({ readOnly: true, suggestions: [] })}
    />,
  );

  expect(screen.queryByTestId("routines.balance.suggestions")).toBeNull();
});
