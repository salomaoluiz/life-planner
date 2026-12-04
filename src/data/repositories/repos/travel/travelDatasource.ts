import { TravelRepository } from "@domain/repositories/travel";

// Same operations as the repository (the API is the only source, nothing is cached).
export type TravelDatasource = TravelRepository;
