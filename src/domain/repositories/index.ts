import { CacheRepository } from "@domain/repositories/cache";

import { ActivityRepository } from "./activity";
import { ApiTokenRepository } from "./apiToken";
import { LoginRepository } from "./auth";
import { ConfigsRepository } from "./configs";
import { FamilyRepository } from "./family";
import { FamilyMemberRepository } from "./familyMember";
import {
  FinancialAccountRepository,
  FinancialCardCreditRepository,
  FinancialCategoryRepository,
  FinancialCreditCardRepository,
  FinancialDashboardRepository,
  FinancialDescriptionDictionaryRepository,
  FinancialFinancingRepository,
  FinancialGoalRepository,
  FinancialInboxRepository,
  FinancialInstallmentPlanRepository,
  FinancialRecurrenceRepository,
  FinancialSplitRepository,
  FinancialTagRepository,
  FinancialTransactionRepository,
  FinancialTransferRepository,
  FinancialUpcomingRepository,
} from "./financial";
import { InvestmentRepository } from "./investment";
import { NotificationRepository } from "./notification";
import { RoutineRepository } from "./routine";
import { StockRepository } from "./stock";
import { TravelRepository } from "./travel";
import { UserRepository } from "./user";
import { VersionRepository } from "./version";

interface Repositories {
  activityRepository: ActivityRepository;
  apiTokenRepository: ApiTokenRepository;
  cacheRepository: CacheRepository;
  configsRepository: ConfigsRepository;
  familyMemberRepository: FamilyMemberRepository;
  familyRepository: FamilyRepository;
  financialRepository: {
    account: FinancialAccountRepository;
    cardCredit: FinancialCardCreditRepository;
    category: FinancialCategoryRepository;
    creditCard: FinancialCreditCardRepository;
    dashboard: FinancialDashboardRepository;
    descriptionDictionary: FinancialDescriptionDictionaryRepository;
    financing: FinancialFinancingRepository;
    goal: FinancialGoalRepository;
    inbox: FinancialInboxRepository;
    installmentPlan: FinancialInstallmentPlanRepository;
    recurrence: FinancialRecurrenceRepository;
    split: FinancialSplitRepository;
    tag: FinancialTagRepository;
    transaction: FinancialTransactionRepository;
    transfer: FinancialTransferRepository;
    upcoming: FinancialUpcomingRepository;
  };
  investmentRepository: InvestmentRepository;
  loginRepository: LoginRepository;
  notificationRepository: NotificationRepository;
  routineRepository: RoutineRepository;
  stockRepository: StockRepository;
  travelRepository: TravelRepository;
  userRepository: UserRepository;
  versionRepository: VersionRepository;
}

export default Repositories;
