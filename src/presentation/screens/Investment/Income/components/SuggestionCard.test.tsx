import { fireEvent, screen } from "@testing-library/react-native";

import { render } from "@tests";

import { makeSuggestion } from "@screens/Investment/mocks/fixtures";
import investmentTestIds from "@screens/Investment/testIds";

import SuggestionCard from "./SuggestionCard";

const ids = investmentTestIds.suggestions;

function actions() {
  return {
    failure: undefined,
    isBusy: false,
    onApprove: jest.fn(),
    onEdit: jest.fn(),
    onReject: jest.fn(),
  };
}

it("SHOULD call approve, edit AND reject with the suggestion", () => {
  const handlers = actions();
  const suggestion = makeSuggestion();

  render(<SuggestionCard actions={handlers} suggestion={suggestion} />);
  fireEvent.press(screen.getByTestId(`${ids.approve}-sug-1`));
  fireEvent.press(screen.getByTestId(`${ids.edit}-sug-1`));
  fireEvent.press(screen.getByTestId(`${ids.reject}-sug-1`));

  expect(handlers.onApprove).toHaveBeenCalledWith(suggestion);
  expect(handlers.onEdit).toHaveBeenCalledWith(suggestion);
  expect(handlers.onReject).toHaveBeenCalledWith(suggestion);
});

it("SHOULD show the payment date before the ex-date, with no past hint", () => {
  render(<SuggestionCard actions={actions()} suggestion={makeSuggestion()} />);

  expect(
    screen.getByText(
      /investment\.suggestions\.paymentDate.*investment\.suggestions\.exDate/s,
    ),
  ).toBeOnTheScreen();
  expect(screen.queryByText(/pastPayment/)).toBeNull();
  expect(screen.queryByText(/noPaymentDate/)).toBeNull();
});

it("SHOULD show the net estimate with the rate WHEN there is withholding", () => {
  render(
    <SuggestionCard
      actions={actions()}
      suggestion={makeSuggestion({
        estimatedNet: 8160,
        withholdingRate: "0.15",
      })}
    />,
  );

  expect(
    screen.getByText(/investment.suggestions.estimateNet/),
  ).toBeOnTheScreen();
});

it("SHOULD disable the buttons WHILE a decision runs", () => {
  const handlers = { ...actions(), isBusy: true };

  render(<SuggestionCard actions={handlers} suggestion={makeSuggestion()} />);
  fireEvent.press(screen.getByTestId(`${ids.approve}-sug-1`));

  expect(handlers.onApprove).not.toHaveBeenCalled();
});
