import { render, screen } from "@tests";

import { SuggestionUI } from "@screens/Routine/Balance/models/BalanceUIModel";

import SuggestionCard from "./SuggestionCard";

jest.mock("@presentation/i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const suggestion: SuggestionUI = {
  a11y: "apply",
  diff: "16 → 9",
  from: "You",
  fromUserId: "u-1",
  meta: "meta",
  metaShort: "short",
  points: 4,
  task: "Bathroom",
  taskId: "t-1",
  to: "Pedro",
  toUserId: "u-3",
};

it("SHOULD show the whole sentence WHEN it does not contain the task name", () => {
  render(
    <SuggestionCard
      compact={false}
      disabled={false}
      onApply={jest.fn()}
      suggestion={suggestion}
    />,
  );

  expect(screen.getByText("routines.balance.move")).toBeOnTheScreen();
});
