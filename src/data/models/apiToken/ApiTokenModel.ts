import ApiTokenEntity, {
  ApiTokenScope,
  ApiTokenState,
  CreatedApiTokenEntity,
} from "@domain/entities/apiToken/ApiTokenEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// API shape of `/v1/api-tokens` (spec 165 section 7). The raw token only comes in the create response.
class ApiTokenModel {
  static createdFromJSON(data: Json): CreatedApiTokenEntity {
    return {
      item: ApiTokenModel.fromJSON((data.item ?? {}) as Json),
      token: String(data.token ?? ""),
    };
  }

  static fromJSON(data: Json): ApiTokenEntity {
    return new ApiTokenEntity({
      createdAt: String(data.createdAt ?? ""),
      defaultAccountId: nullableString(data.defaultAccountId),
      defaultCreditCardId: nullableString(data.defaultCreditCardId),
      expiresAt: nullableString(data.expiresAt),
      id: String(data.id ?? ""),
      lastUsedAt: nullableString(data.lastUsedAt),
      name: String(data.name ?? ""),
      owner: data.owner === "FAMILY" ? OwnerType.FAMILY : OwnerType.USER,
      ownerId: String(data.ownerId ?? ""),
      ownerName: nullableString(data.ownerName),
      prefix: String(data.prefix ?? ""),
      scope: data.scope as ApiTokenScope,
      state: data.state as ApiTokenState,
    });
  }

  static listFromJSON(data: Json): ApiTokenEntity[] {
    return Array.isArray(data.items)
      ? (data.items as Json[]).map((item) => ApiTokenModel.fromJSON(item))
      : [];
  }
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default ApiTokenModel;
