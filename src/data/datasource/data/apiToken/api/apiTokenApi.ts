import ApiTokenModel from "@data/models/apiToken/ApiTokenModel";
import { ApiTokenDatasource } from "@data/repositories/repos/apiToken/apiTokenDatasource";
import {
  ApiBusinessError,
  ApiTokenLimit,
  ApiTokenOwnerArchived,
} from "@domain/entities/errors";
import {
  CreateApiTokenRepositoryParams,
  UpdateApiTokenRepositoryParams,
} from "@domain/repositories/apiToken";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financial/financialApiError";

type Json = Record<string, unknown>;

const BASE = "/v1/api-tokens";

function handleApiTokenApiError(
  error: unknown,
  context: Record<string, unknown>,
  fields?: Record<string, unknown>,
): never {
  if (error instanceof ApiBusinessError && error.statusCode === 422) {
    const code = error.body?.code;

    if (code === "TOKEN_LIMIT") {
      throw new ApiTokenLimit();
    }
    if (code === "OWNER_ARCHIVED") {
      throw new ApiTokenOwnerArchived();
    }
  }

  return handleFinancialApiError(error, context, { fields });
}

// Spec 165 FR 18-23: the raw token only appears in the create response and is never logged or stored here.
export const apiTokenApi: ApiTokenDatasource = {
  async createApiToken(params: CreateApiTokenRepositoryParams) {
    const body = {
      defaultAccountId: params.defaultAccountId ?? undefined,
      defaultCreditCardId: params.defaultCreditCardId ?? undefined,
      expiresIn: params.expiresIn,
      name: params.name,
      ownerId: params.ownerId,
      scope: params.scope,
    };

    try {
      const data = await api.post<Json>(BASE, body);

      return ApiTokenModel.createdFromJSON(data);
    } catch (error) {
      return handleApiTokenApiError(
        error,
        { datasource: "ApiTokenDatasource - createApiToken" },
        body,
      );
    }
  },
  async getApiTokens() {
    try {
      const data = await api.get<Json>(BASE);

      return ApiTokenModel.listFromJSON(data);
    } catch (error) {
      return handleApiTokenApiError(error, {
        datasource: "ApiTokenDatasource - getApiTokens",
      });
    }
  },
  async revokeApiToken(id: string) {
    try {
      await api.delete(`${BASE}/${id}`);
    } catch (error) {
      return handleApiTokenApiError(error, {
        datasource: "ApiTokenDatasource - revokeApiToken",
        id,
      });
    }
  },
  async updateApiToken(params: UpdateApiTokenRepositoryParams) {
    const { id, ...body } = params;

    try {
      const data = await api.patch<Json>(`${BASE}/${id}`, body);

      return ApiTokenModel.fromJSON(data);
    } catch (error) {
      return handleApiTokenApiError(
        error,
        { datasource: "ApiTokenDatasource - updateApiToken", id },
        body,
      );
    }
  },
};
