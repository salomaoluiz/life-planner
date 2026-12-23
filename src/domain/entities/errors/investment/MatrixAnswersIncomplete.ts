import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 170 FR 10: saving a review with a blank question answers 422 `MATRIX_ANSWERS_INCOMPLETE` with the question ids
// that still have no answer (ordered by group, then question).
class MatrixAnswersIncomplete extends BusinessError {
  readonly missing: string[];

  constructor(missing: string[]) {
    super();
    this.missing = missing;
    this.name = "MatrixAnswersIncomplete";
  }
}

export default MatrixAnswersIncomplete;
