import BusinessError from "@domain/entities/errors/common/BusinessError";

// The item was already recorded or discarded (409 INBOX_ITEM_NOT_OPEN, spec 165 FR 6/7/8).
class InboxItemNotOpen extends BusinessError {
  constructor() {
    super();
    this.name = "InboxItemNotOpen";
  }
}

export default InboxItemNotOpen;
