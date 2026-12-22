import GoalModel from "@data/models/financial/GoalModel";
import { GoalDatasource } from "@data/repositories/repos/financial/goals/goalDatasource";
import { GoalRefused } from "@domain/entities/errors";
import { GoalRefusedCode } from "@domain/entities/errors/financial/GoalRefused";
import { api as http } from "@infrastructure/api";

import handleFinancialApiError from "../financialApiError";
import toOwnerQuery from "../ownerQuery";

type Json = Record<string, unknown>;

// The API names the 422 code in its message (spec 168 section 7).
const CODES: GoalRefusedCode[] = [
  "GOAL_NAME_TAKEN",
  "GOAL_SOURCE_INVALID",
  "GOAL_ORIGIN_IS_SOURCE",
  "GOAL_ORIGIN_INVALID",
  "GOAL_DEADLINE_INVALID",
  "GOAL_SOURCES_REQUIRED",
];

function fail(name: string, params: object, error: unknown): never {
  return handleFinancialApiError(
    error,
    { datasource: `FinancialGoalDatasource - ${name}`, ...params },
    { unprocessable: (message) => refused(message) },
  );
}

function refused(message: string): GoalRefused | undefined {
  const code = CODES.find((item) => message.includes(item));

  return code ? new GoalRefused(code) : undefined;
}

// Screens never name a key `color`, so the form carries `tint` and the body is mapped here.
function toBody<T extends { tint?: null | string }>(params: T) {
  const { tint, ...rest } = params;

  return { ...rest, color: tint };
}

const goalApi: GoalDatasource = {
  create: async (params) => {
    try {
      return GoalModel.detailFromJSON(
        await http.post<Json>("/v1/finance/goals", toBody(params)),
      );
    } catch (error) {
      return fail("create", {}, error);
    }
  },
  delete: async ({ id }) => {
    try {
      await http.delete(`/v1/finance/goals/${id}`);
    } catch (error) {
      return fail("delete", { id }, error);
    }
  },
  get: async ({ id }) => {
    try {
      return GoalModel.detailResponseFromJSON(
        await http.get<Json>(`/v1/finance/goals/${id}`),
      );
    } catch (error) {
      return fail("get", { id }, error);
    }
  },
  list: async ({ ownerIds, status }) => {
    // Without an explicit owner filter the API would return every readable owner (archived families included).
    if (ownerIds.length === 0) {
      return {
        items: [],
        totals: {
          cameInThisMonth: 0,
          leftThisMonth: 0,
          neededThisMonth: 0,
          openItems: 0,
          saved: 0,
          target: 0,
        },
        tripGoals: [],
      };
    }

    try {
      const query = toOwnerQuery(ownerIds);

      return GoalModel.listFromJSON(
        await http.get<Json>(
          `/v1/finance/goals${query}${query ? "&" : "?"}status=${status}`,
        ),
      );
    } catch (error) {
      return fail("list", { ownerIds }, error);
    }
  },
  preview: async (params) => {
    try {
      return GoalModel.previewFromJSON(
        await http.post<Json>("/v1/finance/goals/preview", toBody(params)),
      );
    } catch (error) {
      return fail("preview", {}, error);
    }
  },
  update: async ({ id, ...rest }) => {
    const body = toBody(rest);

    try {
      return GoalModel.detailFromJSON(
        await http.patch<Json>(`/v1/finance/goals/${id}`, body),
      );
    } catch (error) {
      return fail("update", { id }, error);
    }
  },
};

export default goalApi;
