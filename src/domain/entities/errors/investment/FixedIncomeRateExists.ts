import BusinessError from "@domain/entities/errors/common/BusinessError";

// Fix 18: a rate already starts on this date (409 RATE_EXISTS).
class FixedIncomeRateExists extends BusinessError {
  date: null | string;

  constructor(date?: null | string) {
    super();
    this.name = "FixedIncomeRateExists";
    this.date = date ?? null;
  }
}

export default FixedIncomeRateExists;
