import DescriptionDictionaryModel from "@data/models/financial/DescriptionDictionaryModel";
import { DescriptionDictionaryDatasource } from "@data/repositories/repos/financial/descriptionDictionary/descriptionDictionaryDatasource";
import { api } from "@infrastructure/api";

import handleFinancialApiError from "../../financialApiError";

export type Params = Parameters<
  DescriptionDictionaryDatasource["getDescriptionDictionary"]
>;
export type Response = ReturnType<
  DescriptionDictionaryDatasource["getDescriptionDictionary"]
>;

async function getDescriptionDictionary(...params: Params): Response {
  try {
    const result = await api.getConditional<Record<string, unknown>>(
      "/v1/finance/transactions/description-dictionary",
      params[0],
    );

    if (result.notModified) {
      return { notModified: true };
    }

    return {
      entity: DescriptionDictionaryModel.fromJSON(result.json ?? {}),
      etag: result.etag,
      notModified: false,
    };
  } catch (error) {
    return handleFinancialApiError(error, {
      datasource: "DescriptionDictionaryDatasource - getDescriptionDictionary",
      ownerIds: [],
    });
  }
}

export default getDescriptionDictionary;
