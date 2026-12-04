import { Datasources } from "@data/datasource";

import travelRepositoryImpl from "./travelRepositoryImpl";

const methods = [
  "createTrip",
  "deleteTrip",
  "getGuestSuggestions",
  "getTrip",
  "getTripExpenses",
  "getTripLinkCandidates",
  "getTrips",
  "linkTripRows",
  "unlinkTripRow",
  "updateTrip",
] as const;
const travelDatasource = Object.fromEntries(
  methods.map((method) => [method, jest.fn().mockResolvedValue(method)]),
) as Record<(typeof methods)[number], jest.Mock>;
const repository = travelRepositoryImpl({
  travelDatasource,
} as unknown as Datasources);

beforeEach(() => jest.clearAllMocks());

it.each(methods)("SHOULD forward %s to the datasource", async (method) => {
  const params = { id: "x" } as never;

  expect(await repository[method](params)).toBe(method);
  expect(travelDatasource[method]).toHaveBeenCalledWith(params);
});
