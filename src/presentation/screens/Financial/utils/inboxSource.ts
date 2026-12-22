import InboxItemDTO from "@application/dto/financial/InboxItemDTO";

// Spec 165 FR 5: the modal shows the source in its banner. The two labels that are not raw text (a token name or a
// source text) travel as markers and the modal translates them in the active locale.
const INBOX_SOURCE_REINVESTMENT = "@source/reinvestment";
const INBOX_SOURCE_AUTOMATION = "@source/automation";
const INBOX_SOURCE_FINANCING = "@source/financing";

function inboxSourceOf(item: InboxItemDTO) {
  if (item.source === "FINANCING") {
    return INBOX_SOURCE_FINANCING;
  }
  if (item.source === "REINVESTMENT") {
    return INBOX_SOURCE_REINVESTMENT;
  }

  return item.tokenName ?? item.sourceText ?? INBOX_SOURCE_AUTOMATION;
}

export {
  INBOX_SOURCE_AUTOMATION,
  INBOX_SOURCE_FINANCING,
  INBOX_SOURCE_REINVESTMENT,
  inboxSourceOf,
};
