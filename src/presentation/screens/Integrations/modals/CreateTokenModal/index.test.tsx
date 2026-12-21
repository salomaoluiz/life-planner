import { fireEvent, hasText, render, screen } from "@tests";

import { SelectField } from "@components";
import {
  ApiTokenExpiryIn,
  ApiTokenScope,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { useBreakpoint } from "@presentation/theme";

import CreateTokenModal from "./";
import { CreateTokenVM, useCreateTokenViewModel } from "./hooks";
import createTokenTestIds from "./testIds";

jest.mock("./hooks");

function setup(overrides: Partial<CreateTokenVM> = {}) {
  const vm = viewModel(overrides);
  jest.mocked(useCreateTokenViewModel).mockReturnValue(vm);

  render(<CreateTokenModal />);

  return vm;
}

function viewModel(overrides: Partial<CreateTokenVM> = {}): CreateTokenVM {
  return {
    canSubmit: true,
    destination: "none",
    destinationOptions: [{ label: "", value: "none" }],
    expiry: ApiTokenExpiryIn.NEVER,
    expiryOptions: [
      ApiTokenExpiryIn.NEVER,
      ApiTokenExpiryIn.DAYS_90,
      ApiTokenExpiryIn.YEAR_1,
    ],
    formErrorKey: undefined,
    isSaving: false,
    name: "iPhone Carteira",
    nameErrorKey: undefined,
    onClose: jest.fn(),
    onDestinationChange: jest.fn(),
    onExpiryChange: jest.fn(),
    onNameChange: jest.fn(),
    onOwnerChange: jest.fn(),
    onSubmit: jest.fn(),
    ownerChoices: [
      { labelKey: "financial.common.personal", value: "user-id" },
      { label: "Silva", value: "family-1" },
    ],
    ownerErrorKey: undefined,
    scope: ApiTokenScope.FINANCE_INBOX_CREATE,
    selectedOwnerId: "user-id",
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useBreakpoint).mockReturnValue("expanded");
});

it("SHOULD show the fields, the single scope AND the expiry choices", () => {
  setup();

  expect(screen.getByTestId(createTokenTestIds.sheet)).toBeOnTheScreen();
  expect(screen.getByTestId(createTokenTestIds.name)).toBeOnTheScreen();
  const selects = screen.UNSAFE_getAllByType(SelectField);
  expect(selects).toHaveLength(3);
  expect(selects[0].props.disabled).toBe(true);
  expect(selects[0].props.options).toEqual([
    {
      label: "configurations.integrations.scope.FINANCE_INBOX_CREATE",
      value: "FINANCE_INBOX_CREATE",
    },
  ]);
  expect(selects[1].props.options).toEqual([
    { icon: undefined, label: "financial.common.personal", value: "user-id" },
    { icon: undefined, label: "Silva", value: "family-1" },
  ]);
  expect(
    screen.getByTestId(
      `${createTokenTestIds.expiry}-${ApiTokenExpiryIn.DAYS_90}`,
    ),
  ).toBeOnTheScreen();
  expect(hasText("configurations.integrations.help.scopeNote")).toBe(true);
});

it("SHOULD edit the name, the owner AND the expiry, then cancel or submit", () => {
  const vm = setup();

  fireEvent.changeText(screen.getByTestId(createTokenTestIds.name), "New name");
  fireEvent.press(screen.getByTestId(createTokenTestIds.owner));
  fireEvent.press(
    screen.getByTestId(`${createTokenTestIds.owner}-option-family-1`),
  );
  fireEvent.press(
    screen.getByTestId(
      `${createTokenTestIds.expiry}-${ApiTokenExpiryIn.YEAR_1}`,
    ),
  );
  fireEvent.press(screen.getByTestId(createTokenTestIds.submit));
  fireEvent.press(screen.getByTestId(createTokenTestIds.cancel));
  fireEvent.press(screen.getByTestId(`${createTokenTestIds.sheet}-close`));

  expect(vm.onNameChange).toHaveBeenCalledWith("New name");
  expect(vm.onOwnerChange).toHaveBeenCalledWith("family-1");
  expect(vm.onExpiryChange).toHaveBeenCalledWith(ApiTokenExpiryIn.YEAR_1);
  expect(vm.onSubmit).toHaveBeenCalledTimes(1);
  expect(vm.onClose).toHaveBeenCalledTimes(2);
});

it("SHOULD disable the submit button AND show the errors", () => {
  setup({
    canSubmit: false,
    formErrorKey: "configurations.integrations.errors.tokenLimit",
    nameErrorKey: "configurations.integrations.errors.name",
    ownerErrorKey: "configurations.integrations.errors.owner",
  });

  expect(screen.getByTestId(createTokenTestIds.formError)).toBeOnTheScreen();
  expect(hasText("configurations.integrations.errors.tokenLimit")).toBe(true);
  expect(hasText("configurations.integrations.errors.name")).toBe(true);
  expect(hasText("configurations.integrations.errors.owner")).toBe(true);
  fireEvent.press(screen.getByTestId(createTokenTestIds.submit));
  expect(
    screen.getByTestId(createTokenTestIds.submit).props.accessibilityState
      .disabled,
  ).toBe(true);
});

it("SHOULD show the help panel on the right on web/tablet WITH the URL, the header, the body AND the steps", () => {
  setup();

  expect(screen.queryByTestId(createTokenTestIds.helpToggle)).toBeNull();
  expect(screen.getByTestId(createTokenTestIds.help)).toBeOnTheScreen();
  expect(screen.getByTestId(createTokenTestIds.helpCode)).toBeOnTheScreen();
  expect(
    screen.getByText(/configurations\.integrations\.help\.sampleUrl/),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/configurations\.integrations\.help\.body/),
  ).toBeOnTheScreen();
  expect(
    screen.getByText(/configurations\.integrations\.help\.authHeader/),
  ).toBeOnTheScreen();
  expect(hasText("1. configurations.integrations.help.step1")).toBe(true);
  expect(hasText("configurations.integrations.help.field.description")).toBe(
    true,
  );
  expect(hasText("configurations.integrations.help.field.amount")).toBe(true);
  expect(hasText("configurations.integrations.help.field.source")).toBe(true);
  expect(hasText("configurations.integrations.help.field.date")).toBe(true);
  expect(hasText("configurations.integrations.help.field.kind")).toBe(true);
  expect(hasText("configurations.integrations.vpnNote")).toBe(true);
});

it("SHOULD collapse the help behind How to use it on the phone", () => {
  jest.mocked(useBreakpoint).mockReturnValue("compact");
  setup();

  expect(screen.getByTestId(createTokenTestIds.helpToggle)).toBeOnTheScreen();
  expect(screen.queryByTestId(createTokenTestIds.help)).toBeNull();

  fireEvent.press(screen.getByTestId(createTokenTestIds.helpToggle));

  expect(screen.getByTestId(createTokenTestIds.help)).toBeOnTheScreen();
  expect(screen.getByTestId(createTokenTestIds.helpCode)).toBeOnTheScreen();

  fireEvent.press(screen.getByTestId(createTokenTestIds.helpToggle));
  expect(screen.queryByTestId(createTokenTestIds.help)).toBeNull();
});
