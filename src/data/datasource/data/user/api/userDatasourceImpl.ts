import { UserDatasource } from "@data/repositories/repos/user/userDatasource";

import deleteAccount from "./deleteAccount";
import getUser from "./getUser";
import getUserById from "./getUserById";
import updateLanguage from "./updateLanguage";

function userDatasourceImpl(): UserDatasource {
  return {
    deleteAccount,
    getUser,
    getUserById,
    updateLanguage,
  };
}

export default userDatasourceImpl;
