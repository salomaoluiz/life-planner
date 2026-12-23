import * as activityUseCases from "./activity";
import * as apiTokenUseCases from "./apiToken";
import * as authUseCases from "./auth";
import * as configsUseCases from "./configs";
import * as familyUseCases from "./family";
import * as familyMemberUseCases from "./familyMember";
import * as financialUseCases from "./financial";
import * as homeUseCases from "./home";
import * as investmentUseCases from "./investment";
import * as notificationUseCases from "./notification";
import * as routineUseCases from "./routine";
import * as stockUseCases from "./stock";
import * as travelUseCases from "./travel";
import * as userUseCases from "./user";
import * as versionUseCases from "./version";

const listUseCases = {
  ...activityUseCases,
  ...apiTokenUseCases,
  ...authUseCases,
  ...homeUseCases,
  ...configsUseCases,
  ...userUseCases,
  ...familyUseCases,
  ...familyMemberUseCases,
  ...routineUseCases,
  ...stockUseCases,
  ...travelUseCases,
  ...financialUseCases,
  ...investmentUseCases,
  ...notificationUseCases,
  ...versionUseCases,
};

export { listUseCases };
