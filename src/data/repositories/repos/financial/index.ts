import { Datasources } from "@data/datasource";

import accountRepository from "./accounts/accountRepositoryImpl";
import cardCreditRepository from "./cardCredits/cardCreditRepositoryImpl";
import categoryRepository from "./categories/categoryRepositoryImpl";
import creditCardRepository from "./creditCards/creditCardRepositoryImpl";
import dashboardRepository from "./dashboard/dashboardRepositoryImpl";
import descriptionDictionaryRepository from "./descriptionDictionary/descriptionDictionaryRepositoryImpl";
import financingRepository from "./financings/financingRepositoryImpl";
import goalRepository from "./goals/goalRepositoryImpl";
import inboxRepository from "./inbox/inboxRepositoryImpl";
import installmentPlanRepository from "./installmentPlans/installmentPlanRepositoryImpl";
import recurrenceRepository from "./recurrences/recurrenceRepositoryImpl";
import splitRepository from "./splits/splitRepositoryImpl";
import tagRepository from "./tags/tagRepositoryImpl";
import transactionRepository from "./transactions/transactionRepositoryImpl";
import transferRepository from "./transfers/transferRepositoryImpl";
import upcomingRepository from "./upcoming/upcomingRepositoryImpl";

export function financialRepository(datasources: Datasources) {
  return {
    account: accountRepository(datasources),
    cardCredit: cardCreditRepository(datasources),
    category: categoryRepository(datasources),
    creditCard: creditCardRepository(datasources),
    dashboard: dashboardRepository(datasources),
    descriptionDictionary: descriptionDictionaryRepository(datasources),
    financing: financingRepository(datasources),
    goal: goalRepository(datasources),
    inbox: inboxRepository(datasources),
    installmentPlan: installmentPlanRepository(datasources),
    recurrence: recurrenceRepository(datasources),
    split: splitRepository(datasources),
    tag: tagRepository(datasources),
    transaction: transactionRepository(datasources),
    transfer: transferRepository(datasources),
    upcoming: upcomingRepository(datasources),
  };
}
