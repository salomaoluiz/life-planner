import { FinancingDatasource } from "@data/repositories/repos/financial/financings/financingDatasource";

import api from "./api";

function financialFinancingDatasource(): FinancingDatasource {
  return api;
}

export default financialFinancingDatasource;
