import { ComponentType, lazy } from "react";

import { ModalName } from "@screens/Navigation/models/modalPath";

// Every modal is its own chunk on web (spec 089): none of them ships in the entry bundle.
type ModalModule = Record<string, ComponentType>;

function lazyModal(
  load: () => Promise<object>,
  key = "default",
): ComponentType {
  return lazy<ComponentType>(async () => {
    const loaded = (await load()) as unknown as ModalModule;

    return { default: loaded[key] };
  });
}

// Add a modal here (and its name to MODAL_NAMES); the catch-all route serves `<base>/<name>`.
export const MODAL_ROUTES: Record<ModalName, ComponentType> = {
  activity_batch: lazyModal(
    async () => import("@screens/Activity/modals/BatchModal"),
    "ActivityBatchModal",
  ),
  add_new_account: lazyModal(
    async () => import("@screens/Financial/Accounts/modals"),
    "NewAccountModal",
  ),
  add_new_category: lazyModal(
    async () => import("@screens/Financial/Categories/modals"),
    "NewCategoryModal",
  ),
  add_new_credit_card: lazyModal(
    async () => import("@screens/Financial/Cards/modals"),
    "NewCreditCardModal",
  ),
  add_new_family: lazyModal(
    async () => import("@screens/Family/modals"),
    "AddNewFamily",
  ),
  add_new_family_member: lazyModal(
    async () => import("@screens/Family/modals"),
    "AddNewFamilyMember",
  ),
  add_new_stock_item: lazyModal(
    async () => import("@screens/Stock/modals"),
    "NewStockItemModal",
  ),
  add_new_tag: lazyModal(
    async () => import("@screens/Financial/Tags/modals"),
    "NewTagModal",
  ),
  add_new_transaction: lazyModal(
    async () =>
      import("@screens/Financial/Transactions/modals/NewTransactionModal"),
  ),
  api_token_create: lazyModal(
    async () => import("@screens/Integrations/modals/CreateTokenModal"),
  ),
  api_token_created: lazyModal(
    async () => import("@screens/Integrations/modals/TokenCreatedModal"),
  ),
  business_feedback: lazyModal(
    async () => import("@screens/Feedback"),
    "BusinessFeedback",
  ),
  card_early_payment: lazyModal(
    async () => import("@screens/Financial/EarlyPayment"),
    "EarlyPaymentModal",
  ),
  card_refund: lazyModal(
    async () => import("@screens/Financial/Refund"),
    "RefundModal",
  ),
  confirm_payment: lazyModal(
    async () => import("@screens/Financial/ConfirmPayment"),
    "ConfirmPaymentModal",
  ),
  confirm_projected: lazyModal(
    async () => import("@screens/Financial/ConfirmProjected"),
    "ConfirmProjectedModal",
  ),
  confirm_transaction_amount: lazyModal(
    async () => import("@screens/Financial/ConfirmAmount"),
    "ConfirmAmountModal",
  ),
  edit_installment: lazyModal(
    async () => import("@screens/Financial/InstallmentEdit"),
    "InstallmentEditModal",
  ),
  financing_actions: lazyModal(
    async () =>
      import("@screens/Financial/Financing/modals/FinancingActionsModal"),
  ),
  financing_form: lazyModal(
    async () =>
      import("@screens/Financial/Financing/modals/FinancingFormModal"),
  ),
  goal_form: lazyModal(
    async () => import("@screens/Financial/Goals/modals/GoalFormModal"),
  ),
  inbox_upcoming: lazyModal(
    async () => import("@screens/Financial/Inbox/modals/UpcomingInboxModal"),
    "UpcomingInboxModal",
  ),
  investment_allocation_targets: lazyModal(
    async () => import("@screens/Investment/Modals/AllocationTargetsModal"),
  ),
  investment_asset: lazyModal(
    async () => import("@screens/Investment/Modals/AssetModal"),
  ),
  investment_asset_groups: lazyModal(
    async () => import("@screens/Investment/Modals/AssetGroupsModal"),
  ),
  investment_contribution: lazyModal(
    async () => import("@screens/Investment/Modals/ContributionModal"),
  ),
  investment_conversion: lazyModal(
    async () => import("@screens/Investment/Modals/ConversionModal"),
  ),
  investment_fixed_income: lazyModal(
    async () => import("@screens/Investment/Modals/FixedIncomeTitleModal"),
  ),
  investment_fixed_income_adjust: lazyModal(
    async () => import("@screens/Investment/Modals/FixedIncomeAdjustModal"),
  ),
  investment_fixed_income_contribution: lazyModal(
    async () =>
      import("@screens/Investment/Modals/FixedIncomeContributionModal"),
  ),
  investment_fixed_income_rate: lazyModal(
    async () => import("@screens/Investment/Modals/FixedIncomeRateModal"),
  ),
  investment_fixed_income_redeem: lazyModal(
    async () => import("@screens/Investment/Modals/FixedIncomeRedeemModal"),
  ),
  investment_fraction_sale: lazyModal(
    async () => import("@screens/Investment/Modals/FractionSaleModal"),
  ),
  investment_income: lazyModal(
    async () => import("@screens/Investment/Modals/IncomeModal"),
  ),
  investment_income_receive: lazyModal(
    async () => import("@screens/Investment/Modals/IncomeReceiveModal"),
  ),
  investment_index_history: lazyModal(
    async () => import("@screens/Investment/Modals/IndexHistoryModal"),
  ),
  investment_matrix_copy: lazyModal(
    async () => import("@screens/Investment/Modals/MatrixCopyModal"),
  ),
  investment_matrix_group: lazyModal(
    async () => import("@screens/Investment/Modals/MatrixGroupModal"),
  ),
  investment_matrix_template: lazyModal(
    async () => import("@screens/Investment/Modals/MatrixTemplateModal"),
  ),
  investment_month_income: lazyModal(
    async () => import("@screens/Investment/Modals/MonthIncomeModal"),
  ),
  investment_operation: lazyModal(
    async () => import("@screens/Investment/Modals/OperationModal"),
  ),
  investment_review: lazyModal(
    async () => import("@screens/Investment/Modals/ReviewModal"),
  ),
  investment_review_settings: lazyModal(
    async () => import("@screens/Investment/Modals/ReviewSettingsModal"),
  ),
  investment_valuation: lazyModal(
    async () => import("@screens/Investment/Modals/ValuationModal"),
  ),
  invite: lazyModal(async () => import("@screens/Invite")),
  invoice_detail: lazyModal(
    async () => import("@screens/Financial/Invoice"),
    "InvoiceModal",
  ),
  prepay_installments: lazyModal(
    async () => import("@screens/Financial/Prepayment"),
    "PrepaymentModal",
  ),
  quick_add: lazyModal(async () => import("@screens/QuickAdd")),
  routines_add_template: lazyModal(
    async () => import("@screens/Routine/Modals/AddFromTemplateModal"),
  ),
  routines_change_owner: lazyModal(
    async () => import("@screens/Routine/Modals/ChangeOwnerModal"),
  ),
  routines_comments: lazyModal(
    async () => import("@screens/Routine/Modals/CommentsModal"),
  ),
  routines_goal_entries: lazyModal(
    async () => import("@screens/Routine/Modals/GoalEntryModal"),
  ),
  routines_link_expenses: lazyModal(
    async () => import("@screens/Routine/Modals/LinkExpensesModal"),
  ),
  routines_mark_by: lazyModal(
    async () => import("@screens/Routine/Modals/MarkByModal"),
  ),
  routines_mark_done: lazyModal(
    async () => import("@screens/Routine/Modals/MarkDoneModal"),
  ),
  routines_mark_stock: lazyModal(
    async () => import("@screens/Routine/Modals/MarkStockModal"),
  ),
  routines_move_family: lazyModal(
    async () => import("@screens/Routine/Modals/MoveToFamilyModal"),
  ),
  routines_new: lazyModal(
    async () => import("@screens/Routine/Modals/NewRoutineModal"),
  ),
  routines_notices: lazyModal(
    async () => import("@screens/Routine/Modals/NoticesModal"),
  ),
  routines_person_report: lazyModal(
    async () => import("@screens/Routine/Modals/PersonReportModal"),
  ),
  routines_points_goal: lazyModal(
    async () => import("@screens/Routine/Modals/GoalModal"),
  ),
  routines_points_settings: lazyModal(
    async () => import("@screens/Routine/Modals/PointsSettingsModal"),
  ),
  routines_redeem: lazyModal(
    async () => import("@screens/Routine/Modals/RedeemModal"),
  ),
  routines_reward_form: lazyModal(
    async () => import("@screens/Routine/Modals/RewardFormModal"),
  ),
  routines_rooms: lazyModal(
    async () => import("@screens/Routine/Modals/RoomsModal"),
  ),
  routines_routine_form: lazyModal(
    async () => import("@screens/Routine/Modals/RoutineFormModal"),
  ),
  routines_save_template: lazyModal(
    async () => import("@screens/Routine/Modals/SaveTemplateModal"),
  ),
  routines_skip: lazyModal(
    async () => import("@screens/Routine/Modals/SkipModal"),
  ),
  routines_skip_all: lazyModal(
    async () => import("@screens/Routine/Modals/SkipAllModal"),
  ),
  routines_swap_request: lazyModal(
    async () => import("@screens/Routine/Modals/SwapRequestModal"),
  ),
  routines_task_form: lazyModal(
    async () => import("@screens/Routine/Modals/TaskFormModal"),
  ),
  routines_task_turns: lazyModal(
    async () => import("@screens/Routine/Modals/TaskTurnsModal"),
  ),
  routines_template_edit: lazyModal(
    async () => import("@screens/Routine/Modals/TemplateEditModal"),
  ),
  section_picker: lazyModal(
    async () => import("@screens/Financial/SectionPicker"),
  ),
  stock_add_to_list: lazyModal(
    async () => import("@screens/Stock/modals"),
    "AddToListModal",
  ),
  stock_barcode: lazyModal(
    async () => import("@screens/Stock/modals/StockBarcodeModal"),
  ),
  stock_brand: lazyModal(
    async () => import("@screens/Stock/modals"),
    "BrandFormModal",
  ),
  stock_group: lazyModal(
    async () => import("@screens/Stock/modals"),
    "GroupItemsModal",
  ),
  stock_movement: lazyModal(
    async () => import("@screens/Stock/modals"),
    "StockMovementModal",
  ),
  stock_shopping_list: lazyModal(
    async () => import("@screens/Stock/modals"),
    "ShoppingListModal",
  ),
  stock_start_purchase: lazyModal(
    async () => import("@screens/Stock/modals"),
    "StartPurchaseModal",
  ),
  travel_attachment_viewer: lazyModal(
    async () => import("@screens/Travel/Modals/AttachmentViewerModal"),
  ),
  travel_booking: lazyModal(
    async () => import("@screens/Travel/Modals/BookingModal"),
  ),
  travel_booking_form: lazyModal(
    async () => import("@screens/Travel/Modals/BookingFormModal"),
  ),
  travel_booking_link: lazyModal(
    async () => import("@screens/Travel/Modals/BookingLinkModal"),
  ),
  travel_bring_existing: lazyModal(
    async () => import("@screens/Travel/Modals/BringExistingModal"),
  ),
  travel_budget: lazyModal(
    async () => import("@screens/Travel/Modals/TripBudgetModal"),
  ),
  travel_calendar: lazyModal(
    async () => import("@screens/Travel/Modals/CalendarModal"),
  ),
  travel_checklist_apply: lazyModal(
    async () => import("@screens/Travel/Modals/ChecklistApplyModal"),
  ),
  travel_checklist_item: lazyModal(
    async () => import("@screens/Travel/Modals/ChecklistItemModal"),
  ),
  travel_checklist_save_template: lazyModal(
    async () => import("@screens/Travel/Modals/ChecklistSaveTemplateModal"),
  ),
  travel_currency: lazyModal(
    async () => import("@screens/Travel/Modals/TripCurrencyModal"),
  ),
  travel_day_picker: lazyModal(
    async () => import("@screens/Travel/Modals/DayPickerModal"),
  ),
  travel_destination_city: lazyModal(
    async () => import("@screens/Travel/Modals/DestinationCityModal"),
  ),
  travel_invoice_check: lazyModal(
    async () => import("@screens/Travel/Modals/InvoiceCheckModal"),
  ),
  travel_itinerary_day: lazyModal(
    async () => import("@screens/Travel/Modals/ItineraryDayModal"),
  ),
  travel_itinerary_item: lazyModal(
    async () => import("@screens/Travel/Modals/ItineraryItemModal"),
  ),
  travel_notices: lazyModal(
    async () => import("@screens/Travel/Modals/NoticesModal"),
  ),
  travel_packing_apply: lazyModal(
    async () => import("@screens/Travel/Modals/PackingApplyModal"),
  ),
  travel_packing_item: lazyModal(
    async () => import("@screens/Travel/Modals/PackingItemModal"),
  ),
  travel_packing_save_template: lazyModal(
    async () => import("@screens/Travel/Modals/PackingSaveTemplateModal"),
  ),
  travel_place_category: lazyModal(
    async () => import("@screens/Travel/Modals/PlaceCategoryModal"),
  ),
  travel_place_form: lazyModal(
    async () => import("@screens/Travel/Modals/PlaceFormModal"),
  ),
  travel_place_visit: lazyModal(
    async () => import("@screens/Travel/Modals/PlaceVisitModal"),
  ),
  travel_plan: lazyModal(
    async () => import("@screens/Travel/Modals/TripPlanModal"),
  ),
  travel_savings: lazyModal(
    async () => import("@screens/Travel/Modals/TripSavingsModal"),
  ),
  travel_settlement: lazyModal(
    async () => import("@screens/Travel/Modals/SettlementModal"),
  ),
  travel_split_guest: lazyModal(
    async () => import("@screens/Travel/Modals/GuestExpenseModal"),
  ),
  travel_split_setup: lazyModal(
    async () => import("@screens/Travel/Modals/SplitSetupModal"),
  ),
  travel_split_share: lazyModal(
    async () => import("@screens/Travel/Modals/ShareExpenseModal"),
  ),
  travel_trip_form: lazyModal(
    async () => import("@screens/Travel/Modals/TripFormModal"),
  ),
  travel_weather_day: lazyModal(
    async () => import("@screens/Travel/Modals/TripWeatherDayModal"),
  ),
  versions: lazyModal(
    async () => import("@screens/Config/modals"),
    "VersionsModal",
  ),
};
