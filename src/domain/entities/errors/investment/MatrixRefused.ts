import BusinessError from "@domain/entities/errors/common/BusinessError";

// Spec 142: a matrix rule answers 409/422 with a `MATRIX_*` code (name in use, limits, group or question not allowed).
class MatrixRefused extends BusinessError {
  readonly matrixCode: string;

  constructor(code: string) {
    super();
    this.matrixCode = code;
    this.name = "MatrixRefused";
  }
}

export default MatrixRefused;
