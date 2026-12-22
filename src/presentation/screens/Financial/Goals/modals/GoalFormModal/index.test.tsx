import { fireEvent, screen } from "@testing-library/react-native";

import { hasText, render } from "@tests";

import { detail } from "../../mocks/goal.mocks";
import GoalFormModal from "./";
import { useGoalFormViewModel } from "./hooks";
import { stateFromDetail } from "./models/goalForm";
import testIds from "./testIds";
import { Compact, Wide } from "./views";

jest.mock("./hooks");

const preview = {
  counted: [],
  left: 210000,
  monthsLeft: 7,
  neededThisMonth: 30000,
  overlaps: [],
  plan: [
    { amount: 30000, month: "2026-12", savedAfter: 120000 },
    { amount: 30000, month: "2027-06", savedAfter: 300000 },
  ],
  saved: 90000,
};
const sources = [
  {
    balance: 90000,
    capCents: 0,
    hasMode: true,
    key: "source-1",
    kind: "ACCOUNT" as const,
    mode: "WHOLE_BALANCE" as const,
    name: "Savings",
    overlaps: [
      {
        goalId: "goal-2",
        name: "Emergency",
        sourceId: "account-2",
        sourceKind: "ACCOUNT" as const,
      },
    ],
  },
  {
    balance: undefined,
    capCents: 0,
    hasMode: false,
    key: "source-2",
    kind: "ASSET" as const,
    mode: "WHOLE_BALANCE" as const,
    name: "Bond",
    overlaps: [],
  },
];
const base = {
  accountOptions: [{ label: "Checking", value: "account-1" }],
  autoFocusDeadline: false,
  candidates: [{ label: "Wallet", value: "ACCOUNT:account-9" }],
  errors: {},
  formErrorKey: undefined,
  isDirty: false,
  isEditing: false,
  isLoading: false,
  isNotFound: false,
  isPreviewOpen: false,
  isSaving: false,
  languageTag: "pt-BR",
  maxSources: 10,
  onAddSource: jest.fn(),
  onClose: jest.fn(),
  onCloseSheet: jest.fn(),
  onOpenSheet: jest.fn(),
  onRemoveSource: jest.fn(),
  onSave: jest.fn(),
  onSourceCap: jest.fn(),
  onSourceMode: jest.fn(),
  onTogglePreview: jest.fn(),
  ownerChoices: [
    { label: "Personal", value: "owner-1" },
    { label: "Family", value: "family-1" },
  ],
  patch: jest.fn(),
  preview,
  previewLoading: false,
  sheetKey: undefined,
  sources,
  state: {
    ...stateFromDetail(detail),
    name: "Printer",
  },
  today: "2026-12-03",
} as unknown as ReturnType<typeof useGoalFormViewModel>;

function setup(overrides: Record<string, unknown> = {}) {
  jest
    .mocked(useGoalFormViewModel)
    .mockReturnValue({ ...base, ...overrides } as never);

  return render(<Wide vm={{ ...base, ...overrides } as never} />);
}

beforeEach(() => jest.clearAllMocks());

it("SHOULD pick the view of the screen width", () => {
  jest.mocked(useGoalFormViewModel).mockReturnValue(base);
  render(<GoalFormModal />);

  expect(screen.getByTestId(testIds.name)).toBeOnTheScreen();
});

it("SHOULD show the fields, the sources with their mode AND the plan preview", () => {
  setup();

  expect(screen.getByTestId(testIds.name)).toBeOnTheScreen();
  expect(screen.getByTestId(testIds.target)).toBeOnTheScreen();
  expect(screen.getByTestId(testIds.deadline)).toBeOnTheScreen();
  expect(screen.getByTestId(testIds.source(0))).toBeOnTheScreen();
  expect(screen.getByTestId(testIds.sourceMode(0))).toBeOnTheScreen();
  expect(screen.getByTestId(testIds.cap(0))).toBeOnTheScreen();
  expect(screen.getByTestId(testIds.preview)).toBeOnTheScreen();
  expect(hasText("financial.goals.preview")).toBe(true);
  expect(hasText("financial.goals.mode.assetHint")).toBe(true);
});

it("SHOULD warn about the overlap AND remove a source", () => {
  const onRemoveSource = jest.fn();
  setup({ onRemoveSource });

  expect(screen.getByTestId(testIds.overlap)).toBeOnTheScreen();
  fireEvent.press(screen.getByTestId(testIds.removeSource(0)));

  expect(onRemoveSource).toHaveBeenCalledWith("source-1");
});

it("SHOULD change the mode of an account source", () => {
  const onSourceMode = jest.fn();
  setup({ onSourceMode });

  fireEvent.press(screen.getByTestId(`${testIds.sourceMode(0)}-SINCE_START`));

  expect(onSourceMode).toHaveBeenCalledWith("source-1", "SINCE_START");
});

it("SHOULD save AND close", () => {
  const onClose = jest.fn();
  const onSave = jest.fn();
  setup({ onClose, onSave });

  fireEvent.press(screen.getByTestId(testIds.save));
  fireEvent.press(screen.getByTestId(`${testIds.sheet}-close`));

  expect(onSave).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("SHOULD show the field errors, the refusal AND the edit title", () => {
  setup({
    errors: {
      day: "financial.goals.form.errorDay",
      deadline: "financial.goals.form.errorDeadline",
      name: "financial.goals.form.errorName",
      sources: "financial.goals.form.errorSources",
      target: "financial.goals.form.errorTarget",
    },
    formErrorKey: "financial.goals.errors.nameTaken",
    isEditing: true,
  });

  expect(hasText("financial.goals.form.errorName")).toBe(true);
  expect(hasText("financial.goals.form.errorSources")).toBe(true);
  expect(hasText("financial.goals.errors.nameTaken")).toBe(true);
  expect(hasText("financial.goals.form.editTitle")).toBe(true);
});

it("SHOULD show a skeleton WHILE loading AND the not found state", () => {
  setup({ isLoading: true, state: undefined });
  expect(screen.getByTestId("goal-form-skeleton")).toBeOnTheScreen();

  const onClose = jest.fn();
  setup({ isEditing: true, isNotFound: true, onClose, state: undefined });
  fireEvent.press(screen.getByText("common.actions.close"));
  expect(onClose).toHaveBeenCalled();
});

it("SHOULD hide the owner chips WHEN editing AND the picker WHEN there is nothing to add", () => {
  setup({ candidates: [], ownerChoices: [] });

  expect(screen.queryByTestId(testIds.owner)).toBeNull();
  expect(screen.queryByTestId(testIds.addSource)).toBeNull();
});

it("SHOULD explain WHEN there is nothing to add AND no source yet", () => {
  setup({ candidates: [], sources: [] });

  expect(hasText("financial.goals.form.pickerEmpty")).toBe(true);
});

describe("compact", () => {
  function setupCompact(overrides: Record<string, unknown> = {}) {
    return render(
      <Compact
        vm={
          { ...base, ...overrides } as ReturnType<typeof useGoalFormViewModel>
        }
      />,
    );
  }

  it("SHOULD show the sources as rows that open the sheet AND collapse the preview", () => {
    const onOpenSheet = jest.fn();
    const onTogglePreview = jest.fn();
    setupCompact({ onOpenSheet, onTogglePreview });

    expect(screen.queryByTestId(testIds.sourceMode(0))).toBeNull();
    expect(screen.queryByTestId(testIds.preview)).toBeNull();
    fireEvent.press(screen.getByTestId(testIds.source(0)));
    fireEvent.press(screen.getByTestId(testIds.previewToggle));

    expect(onOpenSheet).toHaveBeenCalledWith("source-1");
    expect(onTogglePreview).toHaveBeenCalledTimes(1);
    expect(
      screen.queryAllByText(/financial\.goals\.form\.previewCollapsed/).length,
    ).toBeGreaterThan(0);
  });

  it("SHOULD expand the preview AND open the small sheet of a source", () => {
    const onCloseSheet = jest.fn();
    setupCompact({ isPreviewOpen: true, onCloseSheet, sheetKey: "source-1" });

    expect(screen.getByTestId(testIds.preview)).toBeOnTheScreen();
    expect(screen.getByTestId(testIds.sourceSheet)).toBeOnTheScreen();
    expect(screen.getByTestId(testIds.sourceMode(0))).toBeOnTheScreen();
    fireEvent.press(screen.getByText("financial.goals.form.sheetApply"));

    expect(onCloseSheet).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show a skeleton WHILE loading", () => {
    setupCompact({ isLoading: true, state: undefined });

    expect(screen.getByTestId("goal-form-skeleton")).toBeOnTheScreen();
  });
});
