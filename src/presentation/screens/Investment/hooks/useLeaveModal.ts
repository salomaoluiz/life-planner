import useModalNavigation from "@screens/Navigation/hooks/useModalNavigation";

export const FROM_MONTH_INCOME = "month_income";

// Modals do not stack: one opened from "Income of the month" (spec 134) replaces it, so leaving it goes back there
// instead of to the screen behind.
function useLeaveModal(from?: string) {
  const { closeModal, replaceModal } = useModalNavigation();

  return from === FROM_MONTH_INCOME
    ? () => replaceModal("investment_month_income")
    : closeModal;
}

export default useLeaveModal;
