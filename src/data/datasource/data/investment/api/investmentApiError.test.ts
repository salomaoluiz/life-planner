import {
  ActionRefused,
  ApiBusinessError,
  FieldInvalid,
  FixedIncomeAdjustmentOutOfRange,
  FixedIncomeContributionAfterMaturity,
  FixedIncomeFirstRateAfterFirst,
  FixedIncomeGraceDateOutOfRange,
  FixedIncomeMaturityBeforeFirst,
  FixedIncomeNotCalculated,
  FixedIncomeRateExists,
  FixedIncomeRateRequired,
  FixedIncomeRedemptionBeforeFirst,
  FixedIncomeTermsRefused,
  InvestmentRedemptionTooLarge,
  TickerExists,
} from "@domain/entities/errors";

import handleInvestmentApiError from "./investmentApiError";

jest.mock("@infrastructure/monitoring", () => ({ captureMessage: jest.fn() }));

function refusal(
  status: number,
  code: string,
  message: string,
  details?: Record<string, unknown>,
) {
  return new ApiBusinessError(
    message,
    status,
    {},
    { code, details, message, statusCode: status },
  );
}

function thrown(error: unknown): unknown {
  try {
    handleInvestmentApiError(error, { datasource: "test" });
  } catch (caught) {
    return caught;
  }
}

it("SHOULD map each fixed income code to its error with the dates of `details` (fix 18)", () => {
  const first = "2026-01-15";
  const maturity = "2026-02-15";

  expect(
    thrown(
      refusal(422, "CONTRIBUTION_AFTER_MATURITY", "x", {
        maturityDate: maturity,
      }),
    ),
  ).toMatchObject({
    maturityDate: maturity,
    name: "FixedIncomeContributionAfterMaturity",
  });
  expect(
    thrown(
      refusal(422, "ADJUSTMENT_OUT_OF_RANGE", "x", {
        firstContribution: null,
        maturityDate: maturity,
      }),
    ),
  ).toMatchObject({ firstContribution: null, maturityDate: maturity });
  expect(
    thrown(
      refusal(422, "REDEMPTION_BEFORE_FIRST_CONTRIBUTION", "x", {
        firstContribution: first,
      }),
    ),
  ).toMatchObject({ firstContribution: first });
  expect(
    thrown(
      refusal(422, "MATURITY_BEFORE_FIRST_CONTRIBUTION", "x", {
        firstContribution: first,
      }),
    ),
  ).toBeInstanceOf(FixedIncomeMaturityBeforeFirst);
  expect(
    thrown(
      refusal(422, "GRACE_DATE_OUT_OF_RANGE", "x", {
        firstContribution: first,
        maturityDate: maturity,
      }),
    ),
  ).toMatchObject({ firstContribution: first, maturityDate: maturity });
  expect(
    thrown(
      refusal(422, "FIRST_RATE_AFTER_FIRST_CONTRIBUTION", "x", {
        firstContribution: first,
      }),
    ),
  ).toBeInstanceOf(FixedIncomeFirstRateAfterFirst);
  expect(thrown(refusal(422, "RATE_REQUIRED", "x"))).toBeInstanceOf(
    FixedIncomeRateRequired,
  );
  expect(thrown(refusal(422, "NOT_CALCULATED_TITLE", "x"))).toBeInstanceOf(
    FixedIncomeNotCalculated,
  );
  expect(
    thrown(refusal(409, "RATE_EXISTS", "x", { date: first })),
  ).toMatchObject({ date: first, name: "FixedIncomeRateExists" });
});

it.each(["NOT_FIXED_INCOME", "BRL_ONLY", "CONTRIBUTION_REQUIRED"])(
  "SHOULD map the terms code %s to FixedIncomeTermsRefused",
  (code) => {
    expect(thrown(refusal(422, code, "x"))).toMatchObject({
      name: "FixedIncomeTermsRefused",
      reason: code,
    });
  },
);

it("SHOULD map a code without `details` to an error without dates", () => {
  expect(
    thrown(refusal(422, "CONTRIBUTION_AFTER_MATURITY", "x")),
  ).toMatchObject({ maturityDate: null });
  expect(thrown(refusal(409, "RATE_EXISTS", "x"))).toMatchObject({
    date: null,
  });
});

it("SHOULD map REDEMPTION_TOO_LARGE with and without details, before the generic details branches", () => {
  expect(
    thrown(
      refusal(422, "REDEMPTION_TOO_LARGE", "x", {
        availableNet: 1234,
      }),
    ),
  ).toMatchObject({ availableNet: 1234, date: null });
  expect(thrown(refusal(422, "REDEMPTION_TOO_LARGE", "x"))).toBeInstanceOf(
    InvestmentRedemptionTooLarge,
  );
});

it("SHOULD keep a 409 without a code as TickerExists AND RATE_EXISTS as its own error", () => {
  expect(thrown(new ApiBusinessError("Conflict", 409))).toBeInstanceOf(
    TickerExists,
  );
  expect(thrown(refusal(409, "RATE_EXISTS", "x"))).not.toBeInstanceOf(
    TickerExists,
  );
});

it("SHOULD map the old messages (no code) to the same errors without dates (FR 5)", () => {
  const cases: [number, string, new (...args: never[]) => unknown][] = [
    [
      422,
      "A contribution cannot be dated after the maturity",
      FixedIncomeContributionAfterMaturity,
    ],
    [
      422,
      "The adjustment date must be between the first contribution and the maturity",
      FixedIncomeAdjustmentOutOfRange,
    ],
    [
      422,
      "A redemption cannot be dated before the first contribution",
      FixedIncomeRedemptionBeforeFirst,
    ],
    [
      422,
      "The maturity must be after the first contribution",
      FixedIncomeMaturityBeforeFirst,
    ],
    [
      422,
      "The grace period date must be between the first contribution and the maturity",
      FixedIncomeGraceDateOutOfRange,
    ],
    [
      422,
      "The first rate must start on or before the first contribution",
      FixedIncomeFirstRateAfterFirst,
    ],
    [
      422,
      "A calculated title needs at least one rate",
      FixedIncomeRateRequired,
    ],
    [422, "This asset is not a calculated title", FixedIncomeNotCalculated],
    [422, "Only fixed income assets can have terms", FixedIncomeTermsRefused],
    [422, "Calculated titles are in BRL only", FixedIncomeTermsRefused],
    [
      422,
      "Add a contribution before calculating this title",
      FixedIncomeTermsRefused,
    ],
    [
      409,
      "There is already a rate starting on this date",
      FixedIncomeRateExists,
    ],
  ];

  cases.forEach(([status, message, errorClass]) => {
    expect(
      thrown(new ApiBusinessError(message, status, {}, { message })),
    ).toBeInstanceOf(errorClass);
  });
});

it("SHOULD keep a 400 as FieldInvalid AND an unknown 422 as ActionRefused", () => {
  expect(
    thrown(new ApiBusinessError("The grace period date must be", 400)),
  ).toBeInstanceOf(FieldInvalid);
  expect(thrown(new ApiBusinessError("Brand new rule", 422))).toBeInstanceOf(
    ActionRefused,
  );
});
