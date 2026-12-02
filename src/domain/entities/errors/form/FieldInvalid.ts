import { BusinessError } from "@domain/entities/errors/common";

class FieldInvalid extends BusinessError {
  // The names of the refused fields, for the message the user sees (fix-6).
  fields: string[];

  constructor(fields: Record<string, unknown>) {
    super();
    const fieldKey = Object.keys(fields);
    this.fields = fieldKey;
    this.message = `The field ${fieldKey.join(",")} are invalid`;
    this.name = "FieldInvalid";
  }
}

export default FieldInvalid;
