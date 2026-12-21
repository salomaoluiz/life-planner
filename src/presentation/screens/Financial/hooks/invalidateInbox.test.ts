import invalidateFinanceData from "./invalidateFinanceData";
import invalidateInbox from "./invalidateInbox";

jest.mock("./invalidateFinanceData");

it("SHOULD invalidate every finance query, the inbox ones included (spec 166)", async () => {
  await invalidateInbox();

  expect(invalidateFinanceData).toHaveBeenCalledTimes(1);
});
