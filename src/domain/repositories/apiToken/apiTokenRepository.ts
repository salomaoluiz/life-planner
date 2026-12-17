import ApiTokenEntity, {
  ApiTokenExpiryIn,
  ApiTokenScope,
  CreatedApiTokenEntity,
} from "@domain/entities/apiToken/ApiTokenEntity";

// Spec 165 FR 18-23: scoped API tokens (JWT routes; the token value only comes back on create).
export type ApiTokenRepository = {
  createApiToken(
    params: CreateApiTokenRepositoryParams,
  ): Promise<CreatedApiTokenEntity>;
  getApiTokens(): Promise<ApiTokenEntity[]>;
  revokeApiToken(id: string): Promise<void>;
};

interface CreateApiTokenRepositoryParams {
  expiresIn: ApiTokenExpiryIn;
  name: string;
  ownerId: string;
  scope: ApiTokenScope;
}

export type { CreateApiTokenRepositoryParams };
