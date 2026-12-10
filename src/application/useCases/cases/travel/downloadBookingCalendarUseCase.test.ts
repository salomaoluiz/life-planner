import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import downloadBookingCalendarUseCase from "./downloadBookingCalendarUseCase";

const downloadBookingCalendar = jest.fn();
const useCase = downloadBookingCalendarUseCase({
  travelRepository: { downloadBookingCalendar },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  downloadBookingCalendar.mockResolvedValue("result");

  expect(await useCase.execute({ tripId: "t" } as never)).toBe("result");
  expect(downloadBookingCalendar).toHaveBeenCalledWith({ tripId: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  downloadBookingCalendar.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.downloadBookingCalendarUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  downloadBookingCalendar.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
