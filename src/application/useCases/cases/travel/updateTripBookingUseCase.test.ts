import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import updateTripBookingUseCase from "./updateTripBookingUseCase";

const updateTripBooking = jest.fn();
const useCase = updateTripBookingUseCase({
  travelRepository: { updateTripBooking },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  updateTripBooking.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(updateTripBooking).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  updateTripBooking.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.updateTripBookingUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  updateTripBooking.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.update_trip_booking_use_case");
});
