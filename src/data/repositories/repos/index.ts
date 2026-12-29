import * as activity from "./activity";
import * as apiToken from "./apiToken";
import * as auth from "./auth";
import * as cache from "./cache";
import * as configs from "./configs";
import * as family from "./family";
import * as familyMember from "./familyMember";
import * as financial from "./financial";
import * as investment from "./investment";
import * as notification from "./notification";
import * as routine from "./routine";
import * as stock from "./stock";
import * as travel from "./travel";
import * as user from "./user";
import * as version from "./version";

const listRepositories = {
  ...activity,
  ...apiToken,
  ...auth,
  ...cache,
  ...configs,
  ...family,
  ...familyMember,
  ...financial,
  ...investment,
  ...notification,
  ...routine,
  ...stock,
  ...travel,
  ...user,
  ...version,
};

export { listRepositories };
