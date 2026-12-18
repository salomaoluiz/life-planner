import ApiTokenEntity, {
  CreatedApiTokenEntity,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { CreateApiTokenRepositoryParams } from "@domain/repositories/apiToken";

export interface ApiTokenDatasource {
  createApiToken(
    params: CreateApiTokenRepositoryParams,
  ): Promise<CreatedApiTokenEntity>;
  getApiTokens(): Promise<ApiTokenEntity[]>;
  revokeApiToken(id: string): Promise<void>;
}
