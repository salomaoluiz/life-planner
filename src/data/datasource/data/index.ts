import * as activity from "./activity";
import * as apiToken from "./apiToken";
import * as auth from "./auth";
import * as families from "./families";
import * as familyMembers from "./familyMember";
import * as financial from "./financial";
import * as investment from "./investment";
import * as notification from "./notification";
import * as routine from "./routine";
import * as storage from "./storage";
import * as travel from "./travel";
import * as user from "./user";
import * as version from "./version";

const listDatasources = {
  ...activity,
  ...apiToken,
  ...auth,
  ...user,
  ...families,
  ...familyMembers,
  ...financial,
  ...investment,
  ...notification,
  ...routine,
  ...storage,
  ...travel,
  ...version,
};

export { listDatasources };
