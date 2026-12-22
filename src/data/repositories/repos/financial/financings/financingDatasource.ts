import { FinancialFinancingRepository } from "@domain/repositories/financial";

// The API datasource has the shape of the repository: the repository only adds the cache rules.
export type FinancingDatasource = FinancialFinancingRepository;
