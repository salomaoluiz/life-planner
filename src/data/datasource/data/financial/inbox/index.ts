import { FinancialInboxDatasource } from "@data/repositories/repos/financial/inbox/inboxDatasource";

import api from "./api";

function financialInboxDatasource(): FinancialInboxDatasource {
  return api;
}

export default financialInboxDatasource;
