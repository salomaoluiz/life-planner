import ApiTokenEntity, {
  CreatedApiTokenEntity,
} from "@domain/entities/apiToken/ApiTokenEntity";
import {
  CreateApiTokenRepositoryParams,
  UpdateApiTokenRepositoryParams,
} from "@domain/repositories/apiToken";

export interface ApiTokenDatasource {
  createApiToken(
    params: CreateApiTokenRepositoryParams,
  ): Promise<CreatedApiTokenEntity>;
  getApiTokens(): Promise<ApiTokenEntity[]>;
  revokeApiToken(id: string): Promise<void>;
  updateApiToken(
    params: UpdateApiTokenRepositoryParams,
  ): Promise<ApiTokenEntity>;
}
