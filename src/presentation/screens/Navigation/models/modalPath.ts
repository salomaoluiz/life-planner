import { FINANCIAL_SECTIONS } from "@screens/Financial/Layout/models/financialSections";
import { INVESTMENT_SECTIONS } from "@screens/Investment/Layout/models/investmentSections";
import { ROUTINE_SECTIONS } from "@screens/Routine/Layout/models/routineSections";
import { STOCK_SECTIONS } from "@screens/Stock/Layout/models/stockSections";
import { TRAVEL_SECTIONS } from "@screens/Travel/Layout/models/travelSections";

export const MODAL_NAMES = [
  "activity_batch",
  "add_new_transaction",
  "add_new_account",
  "add_new_credit_card",
  "add_new_category",
  "add_new_tag",
  "financing_actions",
  "financing_form",
  "goal_form",
  "inbox_upcoming",
  "invoice_detail",
  "edit_installment",
  "prepay_installments",
  "card_refund",
  "card_early_payment",
  "confirm_projected",
  "confirm_transaction_amount",
  "confirm_payment",
  "section_picker",
  "add_new_stock_item",
  "stock_movement",
  "stock_add_to_list",
  "stock_barcode",
  "stock_brand",
  "stock_group",
  "stock_shopping_list",
  "stock_start_purchase",
  "investment_allocation_targets",
  "investment_asset",
  "investment_contribution",
  "investment_conversion",
  "investment_fixed_income",
  "investment_fixed_income_adjust",
  "investment_fixed_income_contribution",
  "investment_fixed_income_rate",
  "investment_fixed_income_redeem",
  "investment_fraction_sale",
  "investment_income",
  "investment_income_receive",
  "investment_month_income",
  "investment_index_history",
  "investment_operation",
  "investment_asset_groups",
  "investment_matrix_copy",
  "investment_matrix_group",
  "investment_matrix_template",
  "investment_review",
  "investment_review_settings",
  "investment_valuation",
  "routines_add_template",
  "routines_change_owner",
  "routines_goal_entries",
  "routines_link_expenses",
  "routines_comments",
  "routines_mark_by",
  "routines_mark_done",
  "routines_mark_stock",
  "routines_move_family",
  "routines_new",
  "routines_notices",
  "routines_person_report",
  "routines_points_goal",
  "routines_points_settings",
  "routines_redeem",
  "routines_reward_form",
  "routines_rooms",
  "routines_routine_form",
  "routines_save_template",
  "routines_skip",
  "routines_skip_all",
  "routines_swap_request",
  "routines_task_form",
  "routines_task_turns",
  "routines_template_edit",
  "travel_attachment_viewer",
  "travel_booking",
  "travel_booking_form",
  "travel_booking_link",
  "travel_bring_existing",
  "travel_budget",
  "travel_calendar",
  "travel_checklist_apply",
  "travel_checklist_item",
  "travel_checklist_save_template",
  "travel_day_picker",
  "travel_itinerary_day",
  "travel_itinerary_item",
  "travel_notices",
  "travel_packing_apply",
  "travel_packing_item",
  "travel_packing_save_template",
  "travel_plan",
  "travel_currency",
  "travel_invoice_check",
  "travel_place_category",
  "travel_place_form",
  "travel_place_visit",
  "travel_savings",
  "travel_settlement",
  "travel_split_guest",
  "travel_split_setup",
  "travel_split_share",
  "travel_trip_form",
  "travel_weather_day",
  "travel_destination_city",
  "add_new_family",
  "add_new_family_member",
  "api_token_create",
  "api_token_created",
  "invite",
  "quick_add",
  "business_feedback",
  "versions",
] as const;

export type ModalName = (typeof MODAL_NAMES)[number];

export interface ModalPathParts {
  base: string;
  modal: ModalName;
  rawBase: string;
}

const HOME = "/";

// A modal can open over the detail of an asset: `/investments/asset/<id>` (spec 102). The detail lives under `asset/` so that `/investments/<modal>` (a modal opened from the list) is never read as an asset id.
// Same for the detail of a shopping list: `/stock/list/<id>` (singular), spec 118.
const STOCK_LIST_DETAIL = /^\/stock\/list\/[^/]+$/;
// And over the shopping mode of a purchase: `/stock/purchases/<id>` (spec 121: the reader adds rows by code).
const STOCK_PURCHASE = /^\/stock\/purchases\/[^/]+$/;
const FINANCING_DETAIL = /^\/financial\/financing\/detail\/[^/]+$/;
// Spec 168: a modal opens over the detail of a goal: `/financial/goals/detail/<id>`.
const GOAL_DETAIL = /^\/financial\/goals\/detail\/[^/]+$/;
const INVESTMENT_DETAIL = /^\/investments\/asset\/[^/]+$/;
// Spec 173: a modal opens over the detail of a routine: `/routines/detail/<id>` (under `detail/` so `/routines/<modal>` is never read as an id).
const ROUTINE_DETAIL = /^\/routines\/detail\/[^/]+$/;
// Spec 182: and over the history of a task: `/routines/tasks/<id>/history` (the task form and the skip modal open over it).
const ROUTINE_TASK_HISTORY = /^\/routines\/tasks\/[^/]+\/history$/;
// And over the detail of a trip: `/travel/trip/<id>` (singular, so `/travel/<modal>` is never read as an id), spec 143.
const TRAVEL_TRIP_DETAIL = /^\/travel\/trip\/[^/]+$/;
// And over its report (spec 148: "Create budget").
const TRAVEL_TRIP_REPORT = /^\/travel\/trip\/[^/]+\/report$/;
// And over its checklist (spec 155: the item form and the template modals).
const TRAVEL_TRIP_CHECKLIST = /^\/travel\/trip\/[^/]+\/checklist$/;
// And over its packing list (spec 156: the item form and the template modals).
const TRAVEL_TRIP_PACKING = /^\/travel\/trip\/[^/]+\/packing$/;

// And over its split (spec 159: the share, guest expense and setup modals).
const TRAVEL_TRIP_SPLIT = /^\/travel\/trip\/[^/]+\/split$/;

export const VALID_BASES: readonly string[] = [
  ...new Set([
    "/family",
    "/integrations",
    "/investments",
    "/routines",
    // Spec 179: Overdue is not a section (no rail item), but modals open over it.
    "/routines/overdue",
    // Spec 184: Templates is not a section either, and its rename modal opens over it.
    "/routines/templates",
    "/settings",
    "/stock",
    "/travel",
    HOME,
    ...FINANCIAL_SECTIONS.map((section) => section.path),
    ...INVESTMENT_SECTIONS.map((section) => section.path),
    ...ROUTINE_SECTIONS.map((section) => section.path),
    ...STOCK_SECTIONS.map((section) => section.path),
    ...TRAVEL_SECTIONS.map((section) => section.path),
  ]),
];

export function buildModalPath(base: string, modal: ModalName): string {
  const normalized = normalizeBase(base);

  return normalized === HOME ? `/${modal}` : `${normalized}/${modal}`;
}

export function fallbackBase({
  modal,
  rawBase,
}: Pick<ModalPathParts, "modal" | "rawBase">): string {
  if (modal === "invite" && rawBase === HOME) {
    return "/family";
  }

  return isValidBase(rawBase) ? normalizeBase(rawBase) : HOME;
}

export function isModalName(value: string): value is ModalName {
  return (MODAL_NAMES as readonly string[]).includes(value);
}

export function isValidBase(base: string): boolean {
  const normalized = normalizeBase(base);

  return (
    VALID_BASES.includes(normalized) ||
    FINANCING_DETAIL.test(normalized) ||
    GOAL_DETAIL.test(normalized) ||
    INVESTMENT_DETAIL.test(normalized) ||
    ROUTINE_DETAIL.test(normalized) ||
    ROUTINE_TASK_HISTORY.test(normalized) ||
    STOCK_LIST_DETAIL.test(normalized) ||
    TRAVEL_TRIP_DETAIL.test(normalized) ||
    TRAVEL_TRIP_REPORT.test(normalized) ||
    TRAVEL_TRIP_CHECKLIST.test(normalized) ||
    TRAVEL_TRIP_PACKING.test(normalized) ||
    TRAVEL_TRIP_SPLIT.test(normalized) ||
    STOCK_PURCHASE.test(normalized)
  );
}

// The path of the screen: the pathname itself, or the base WHEN a modal is open over it.
export function screenPath(pathname: string): string {
  return splitModalPath(pathname)?.rawBase ?? pathname;
}

export function splitModalPath(path: string): ModalPathParts | null {
  const pathname = path.split("?")[0].replace(/\/+$/, "");
  const index = pathname.lastIndexOf("/");
  const modal = pathname.slice(index + 1);

  if (!isModalName(modal)) {
    return null;
  }

  const rawBase = normalizeBase(pathname.slice(0, index));

  return { base: rawBase, modal, rawBase };
}

function normalizeBase(base: string): string {
  const trimmed = base.replace(/\/+$/, "");

  return trimmed === "" ? HOME : trimmed;
}
