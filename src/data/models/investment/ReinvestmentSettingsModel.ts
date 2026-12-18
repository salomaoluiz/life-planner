import InvestmentReinvestmentSettingsEntity from "@domain/entities/investment/InvestmentReinvestmentSettingsEntity";
import { OwnerType } from "@domain/entities/user/OwnerEntity";

type Json = Record<string, unknown>;

// API shape of `/v1/investments/reinvestment-settings` (spec 165 section 7).
class ReinvestmentSettingsModel {
  static fromJSON(data: Json): InvestmentReinvestmentSettingsEntity {
    const preview = (data.preview ?? {}) as Json;

    return new InvestmentReinvestmentSettingsEntity({
      accountId: nullableString(data.accountId),
      categoryId: nullableString(data.categoryId),
      enabled: data.enabled === true,
      owner: data.owner as OwnerType,
      ownerId: String(data.ownerId ?? ""),
      preview: {
        amountCents: Number(preview.amountCents ?? 0),
        missingFxCount: Number(preview.missingFxCount ?? 0),
        month: String(preview.month ?? ""),
        receivedCents: Number(preview.receivedCents ?? 0),
      },
    });
  }
}

function nullableString(value: unknown): null | string {
  return typeof value === "string" ? value : null;
}

export default ReinvestmentSettingsModel;
