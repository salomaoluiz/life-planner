import {
  GoalDetailEntity,
  GoalDetailResponseEntity,
  GoalListEntity,
  GoalPreviewEntity,
  GoalSourceKind,
  GoalSourceMode,
} from "@domain/entities/financial/GoalEntity";

// Spec 168 §7: savings goals. Never cached on the device (React Query holds the responses).
export type FinancialGoalRepository = {
  create(params: CreateGoalRepositoryParams): Promise<GoalDetailEntity>;
  delete(params: { id: string }): Promise<void>;
  get(params: { id: string }): Promise<GoalDetailResponseEntity>;
  list(params: {
    ownerIds: string[];
    status: "ACTIVE" | "ARCHIVED";
  }): Promise<GoalListEntity>;
  // Same body as create (+ `goalId` when editing): the plan preview of the form.
  preview(
    params: CreateGoalRepositoryParams & { goalId?: string },
  ): Promise<GoalPreviewEntity>;
  update(params: UpdateGoalRepositoryParams): Promise<GoalDetailEntity>;
};

interface CreateGoalRepositoryParams extends GoalFormParams {
  owner: "FAMILY" | "USER";
  ownerId: string;
}

// Spec 168 FR 1: the form of a goal (create, preview and edit send the same fields).
interface GoalFormParams {
  deadlineMonth: string;
  icon?: null | string;
  itemDay?: number;
  name: string;
  notes?: null | string;
  originAccountId?: null | string;
  // 1..10; the order is the position.
  sources: GoalSourceParams[];
  target: number;
  // The color of the goal; the API calls it `color`, the datasource maps it.
  tint?: null | string;
}

interface GoalSourceParams {
  accountId?: string;
  assetId?: string;
  // Positive cents; null clears the cap on an edit.
  cap?: null | number;
  kind: GoalSourceKind;
  // Accounts only.
  mode?: GoalSourceMode;
}

interface UpdateGoalRepositoryParams extends Partial<GoalFormParams> {
  archived?: boolean;
  id: string;
}

export type {
  CreateGoalRepositoryParams,
  GoalFormParams,
  GoalSourceParams,
  UpdateGoalRepositoryParams,
};
