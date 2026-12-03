import { fireEvent, hasText, render, screen } from "@tests";

import OwnerDTO from "@application/dto/user/OwnerDTO";
import { OwnerType } from "@domain/entities/user/OwnerEntity";
import reviewsTestIds from "@screens/Investment/Reviews/testIds";

import ReviewSettingsModal from "./";
import {
  ReviewSettingsModalVM,
  useReviewSettingsModalViewModel,
} from "./hooks";

jest.mock("./hooks");

function setup(overrides: Partial<ReviewSettingsModalVM> = {}) {
  const vm: ReviewSettingsModalVM = {
    assets: 24,
    averageDays: 7.6,
    enabled: true,
    failure: undefined,
    isLoading: false,
    isNotFound: false,
    isSaving: false,
    months: 6,
    onClose: jest.fn(),
    onEnabledChange: jest.fn(),
    onMonthsChange: jest.fn(),
    onOtherChange: jest.fn(),
    onReminderChange: jest.fn(),
    onSave: jest.fn(),
    otherInvalid: false,
    otherText: "",
    owner: new OwnerDTO({
      id: "o",
      name: "Test Family",
      type: OwnerType.FAMILY,
    }),
    perMonth: 4,
    reminder: true,
    ...overrides,
  };

  jest.mocked(useReviewSettingsModalViewModel).mockReturnValue(vm);

  return { vm, ...render(<ReviewSettingsModal />) };
}

describe("ReviewSettingsModal", () => {
  it("SHOULD show the switch, the windows, the reminder AND the preview of the agenda", () => {
    setup();

    expect(screen.getByTestId(reviewsTestIds.settings.save)).toBeOnTheScreen();
    expect(hasText("investment.reviews.settings.preview")).toBe(true);
    expect(hasText("24")).toBe(true);
    expect(hasText("• investment.reviews.settings.rules.spread")).toBe(true);
    expect(hasText("investment.reviews.settings.reminder")).toBe(true);
  });

  it("SHOULD change the window, the other months field AND save", () => {
    const { vm } = setup();

    fireEvent.press(
      screen.getAllByText(/investment.reviews.settings.months/)[0] as never,
    );
    fireEvent.changeText(
      screen.getByTestId(reviewsTestIds.settings.other),
      "9",
    );
    fireEvent.press(screen.getByTestId(reviewsTestIds.settings.save));

    expect(vm.onMonthsChange).toHaveBeenCalled();
    expect(vm.onOtherChange).toHaveBeenCalledWith("9");
    expect(vm.onSave).toHaveBeenCalledTimes(1);
  });

  it("SHOULD show the failure, the invalid number, the loading AND the not found states", () => {
    setup({
      failure: { key: "investment.errors.archived" },
      otherInvalid: true,
    });
    expect(hasText("investment.errors.archived")).toBe(true);
    expect(hasText("investment.reviews.settings.windowInvalid")).toBe(true);

    setup({ isLoading: true });
    expect(screen.queryAllByTestId(reviewsTestIds.settings.other).length).toBe(
      0,
    );

    setup({ isNotFound: true, owner: undefined });
    expect(hasText("investment.reviews.error")).toBe(true);
  });
});
