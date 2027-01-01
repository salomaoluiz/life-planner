import { Datasources } from "@data/datasource";
import { Language } from "@domain/entities/configs/languages";
import UserProfileEntity from "@domain/entities/user/UserProfileEntity";
import cache, { CacheStringKeys } from "@infrastructure/cache";

async function updateLanguage(language: Language, datasources: Datasources) {
  const userModel = await datasources.userDatasource.updateLanguage(language);

  // The cached profile carries the language: keep it in step with the server.
  cache.set<Record<string, unknown>>(
    CacheStringKeys.CACHE_USER_DATA,
    userModel.toJSON(),
  );

  return new UserProfileEntity({
    email: userModel.email,
    id: userModel.id,
    language: userModel.language,
    name: userModel.name,
    photoUrl: userModel.avatarURL,
  });
}

export default updateLanguage;
