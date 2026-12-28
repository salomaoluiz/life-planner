import { Datasources } from "@data/datasource";

import { listDatasources } from "./index";

const useCases: Datasources = {
  activityDatasource: expect.any(Function),
  apiTokenDatasource: expect.any(Function),
  familyDatasource: expect.any(Function),
  familyMemberDatasource: expect.any(Function),
  financialAccountDatasource: expect.any(Function),
  financialCardCreditDatasource: expect.any(Function),
  financialCategoryDatasource: expect.any(Function),
  financialCreditCardDatasource: expect.any(Function),
  financialDashboardDatasource: expect.any(Function),
  financialDescriptionDictionaryDatasource: expect.any(Function),
  financialFinancingDatasource: expect.any(Function),
  financialGoalDatasource: expect.any(Function),
  financialInboxDatasource: expect.any(Function),
  financialInstallmentPlanDatasource: expect.any(Function),
  financialRecurrenceDatasource: expect.any(Function),
  financialSplitDatasource: expect.any(Function),
  financialTagDatasource: expect.any(Function),
  financialTransactionDatasource: expect.any(Function),
  financialTransferDatasource: expect.any(Function),
  financialUpcomingDatasource: expect.any(Function),
  investmentDatasource: expect.any(Function),
  loginDatasource: expect.any(Function),
  notificationDatasource: expect.any(Function),
  routineDatasource: expect.any(Function),
  stockDatasource: expect.any(Function),
  travelDatasource: expect.any(Function),
  userDatasource: expect.any(Function),
  versionDatasource: expect.any(Function),
};

it("SHOULD return a list of use cases", () => {
  expect(listDatasources).toEqual(useCases);
});
