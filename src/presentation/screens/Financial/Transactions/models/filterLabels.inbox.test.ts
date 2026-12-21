import { buildActiveChips } from "./filterLabels";
import { EMPTY_FILTERS } from "./transactionFilters";

const names = { categories: new Map(), sources: new Map(), tags: new Map() };
function t(key: string) {
  return key;
}

describe("buildActiveChips with the switch off (spec 166 FR 19)", () => {
  it('SHOULD add the chip "without To record" only WHEN the switch is off', () => {
    expect(
      buildActiveChips(EMPTY_FILTERS, names, "en-US", t as never, true),
    ).toEqual([
      {
        group: "inbox",
        label: "financial.transactions.filters.chip.noInbox",
      },
    ]);
    expect(buildActiveChips(EMPTY_FILTERS, names, "en-US", t as never)).toEqual(
      [],
    );
  });
});
