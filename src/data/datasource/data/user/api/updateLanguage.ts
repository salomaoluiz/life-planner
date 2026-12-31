import UserModel from "@data/models/user/UserModel";
import { UserDatasource } from "@data/repositories/repos/user/userDatasource";
import { BusinessError, GenericError } from "@domain/entities/errors";
import { api } from "@infrastructure/api";

export type Response = ReturnType<UserDatasource["updateLanguage"]>;

// Fix 14: PATCH /v1/user/me takes exactly `{ language }` and answers like GET /v1/user/me.
async function updateLanguage(
  ...[language]: Parameters<UserDatasource["updateLanguage"]>
): Response {
  try {
    const data = await api.patch<Record<string, unknown>>("/v1/user/me", {
      language,
    });

    return UserModel.fromJSON(data);
  } catch (error) {
    if (error instanceof BusinessError) {
      throw error;
    }

    const genericError = new GenericError();
    genericError.addContext({
      datasource: "UserDatasource - updateLanguage",
      error,
    });
    throw genericError;
  }
}

export default updateLanguage;
