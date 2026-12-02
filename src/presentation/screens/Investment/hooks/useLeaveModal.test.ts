import { renderHook } from "@tests";
import { modalNavigation } from "@tests/modalNavigation";

import useLeaveModal, { FROM_MONTH_INCOME } from "./useLeaveModal";

beforeEach(() => {
  jest.clearAllMocks();
});

it("SHOULD close the modal WHEN it was not opened from the month income", () => {
  const { result } = renderHook(() => useLeaveModal());

  result.current();

  expect(modalNavigation.closeModal).toHaveBeenCalledTimes(1);
  expect(modalNavigation.replaceModal).not.toHaveBeenCalled();
});

it("SHOULD go back to the month income WHEN it was opened from there", () => {
  const { result } = renderHook(() => useLeaveModal(FROM_MONTH_INCOME));

  result.current();

  expect(modalNavigation.replaceModal).toHaveBeenCalledWith(
    "investment_month_income",
  );
  expect(modalNavigation.closeModal).not.toHaveBeenCalled();
});
