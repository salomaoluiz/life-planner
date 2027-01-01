import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 188 FR 10: `409 EXPENSE_ROW_PAID { rowId }`, the undo of a DONE mark was refused because its expense is already paid
// (the mark stays). The screen says so and offers to open the expense.
class RoutineExpenseRowPaid extends BusinessError {
  readonly rowId: string;

  constructor(rowId: string) {
    super();
    this.rowId = rowId;
    this.name = "RoutineExpenseRowPaid";
  }
}

export default RoutineExpenseRowPaid;
