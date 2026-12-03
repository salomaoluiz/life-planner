import { fireEvent, render, screen } from "@testing-library/react-native";

import { useClosingNotice } from "./hooks";
import ClosingNotice from "./index";
import testIds from "./testIds";

jest.mock("./hooks");
jest.mock("@screens/Stock/hooks/useCurrentUserId", () => ({
  __esModule: true,
  default: () => "u1",
}));

const draftSummary = {
  step: "NEW_ITEMS" as const,
  stepCount: 4,
  stepIndex: 2,
  updatedAt: "2026-12-02T10:00:00.000Z",
};
function flow(overrides: Record<string, unknown> = {}) {
  const value = {
    cancel: jest.fn(),
    confirming: false,
    confirmTakeOver: jest.fn(),
    draft: undefined,
    draftUpdatedAt: undefined,
    draftUpdatedBy: undefined,
    failed: false,
    openWizard: jest.fn(),
    startTakeOver: jest.fn(),
    ...overrides,
  };

  jest.mocked(useClosingNotice).mockReturnValue(value as never);

  return value;
}

function lock(id: string) {
  return {
    at: "2026-12-02T10:00:00.000Z",
    by: { id, name: "Ana" },
    expiresAt: "2026-12-02T10:03:00.000Z",
  };
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD render nothing WHEN there is no lock and no draft", () => {
  flow();
  render(<ClosingNotice purchaseId="p1" />);

  expect(screen.queryByTestId(testIds.banner)).toBeNull();
  expect(useClosingNotice).not.toHaveBeenCalled();
});

it("SHOULD offer 'continue closing' for a draft AND for the own lock on another device", () => {
  const value = flow();
  const { unmount } = render(
    <ClosingNotice closingDraft={draftSummary} purchaseId="p1" />,
  );

  expect(screen.getByTestId(testIds.banner)).toBeTruthy();
  fireEvent.press(screen.getByText("stock.purchase.continueClosing"));
  expect(value.openWizard).toHaveBeenCalled();
  unmount();

  render(
    <ClosingNotice
      closing={lock("u1")}
      closingDraft={draftSummary}
      purchaseId="p1"
    />,
  );
  expect(screen.getByText(/stock\.purchase\.closingOtherDevice/)).toBeTruthy();
});

it("SHOULD offer 'take over' for another member's lock AND open the confirmation", () => {
  const value = flow();

  render(
    <ClosingNotice
      closing={lock("u2")}
      closingDraft={draftSummary}
      purchaseId="p1"
    />,
  );
  fireEvent.press(screen.getByText("stock.purchase.takeOver"));

  expect(value.startTakeOver).toHaveBeenCalled();
});

it("SHOULD summarize the draft in the confirmation AND confirm or cancel", () => {
  const value = flow({
    confirming: true,
    draft: {
      payment: { accountId: "a1" },
      receiptTotalCents: 18740,
      rows: { r1: { unitPriceCents: 100 }, r2: {} },
      step: "NEW_ITEMS",
      version: 1,
    },
    draftUpdatedAt: "2026-12-02T10:00:00.000Z",
    draftUpdatedBy: { id: "u2", name: "Ana" },
    failed: true,
  });

  render(
    <ClosingNotice
      closing={lock("u2")}
      closingDraft={draftSummary}
      purchaseId="p1"
      rowCount={9}
    />,
  );

  expect(screen.getByText("stock.close.draftTitle")).toBeTruthy();
  expect(screen.getByText("stock.purchase.errorSave")).toBeTruthy();
  fireEvent.press(screen.getByTestId(testIds.sheetConfirm));
  expect(value.confirmTakeOver).toHaveBeenCalled();
  fireEvent.press(screen.getByText("common.actions.cancel"));
  expect(value.cancel).toHaveBeenCalled();
});

it("SHOULD show 'not chosen' for an empty draft", () => {
  flow({ confirming: true, draft: { step: "PRICES", version: 1 } });
  render(
    <ClosingNotice
      closing={lock("u2")}
      closingDraft={{ ...draftSummary, step: "PRICES", stepIndex: 1 }}
      purchaseId="p1"
    />,
  );

  expect(
    screen.getAllByText("stock.close.draftNotChosen").length,
  ).toBeGreaterThan(0);
});
