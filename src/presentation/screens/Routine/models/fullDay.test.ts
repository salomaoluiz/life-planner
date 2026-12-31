import { formatFullDay } from "./fullDay";

it("SHOULD write the day as numbers in the order of the language", () => {
  expect(formatFullDay("2027-03-24", "pt-BR")).toBe("24/03/2027");
  expect(formatFullDay("2027-03-24", "en-US")).toBe("03/24/2027");
});

it("SHOULD NOT move the day with the time zone", () => {
  expect(formatFullDay("2026-12-31", "pt-BR")).toBe("31/12/2026");
  expect(formatFullDay("2027-01-01", "pt-BR")).toBe("01/01/2027");
});
