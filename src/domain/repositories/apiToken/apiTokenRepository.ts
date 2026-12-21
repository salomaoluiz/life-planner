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
  // Spec 166 FR 12: renames and/or sets (or clears with null) the default destination.
  updateApiToken(
    params: UpdateApiTokenRepositoryParams,
  ): Promise<ApiTokenEntity>;
};

interface CreateApiTokenRepositoryParams {
  defaultAccountId?: null | string;
  defaultCreditCardId?: null | string;
  expiresIn: ApiTokenExpiryIn;
  name: string;
  ownerId: string;
  scope: ApiTokenScope;
}

interface UpdateApiTokenRepositoryParams {
  defaultAccountId?: null | string;
  defaultCreditCardId?: null | string;
  id: string;
  name?: string;
}

export type { CreateApiTokenRepositoryParams, UpdateApiTokenRepositoryParams };
