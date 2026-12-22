import { GoalDatasource } from "@data/repositories/repos/financial/goals/goalDatasource";

import api from "./api";

function financialGoalDatasource(): GoalDatasource {
  return api;
}

export default financialGoalDatasource;
