import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteTripBookingUseCase from "./deleteTripBookingUseCase";

const deleteTripBooking = jest.fn();
const useCase = deleteTripBookingUseCase({
  travelRepository: { deleteTripBooking },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteTripBooking.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deleteTripBooking).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteTripBooking.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteTripBookingUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteTripBooking.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_trip_booking_use_case");
});
