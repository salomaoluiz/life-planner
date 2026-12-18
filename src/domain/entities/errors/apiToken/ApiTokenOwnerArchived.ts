import BusinessError from "@domain/entities/errors/common/BusinessError";

// An API token can't target an archived family (422 OWNER_ARCHIVED, spec 165 FR 22).
class ApiTokenOwnerArchived extends BusinessError {
  constructor() {
    super();
    this.name = "ApiTokenOwnerArchived";
  }
}

export default ApiTokenOwnerArchived;
