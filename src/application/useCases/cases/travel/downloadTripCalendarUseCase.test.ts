import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import downloadTripCalendarUseCase from "./downloadTripCalendarUseCase";

const downloadTripCalendar = jest.fn();
const useCase = downloadTripCalendarUseCase({
  travelRepository: { downloadTripCalendar },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  downloadTripCalendar.mockResolvedValue("result");

  expect(await useCase.execute({ tripId: "t" } as never)).toBe("result");
  expect(downloadTripCalendar).toHaveBeenCalledWith({ tripId: "t" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  downloadTripCalendar.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.downloadTripCalendarUseCase",
  });
});

it("SHOULD rethrow an unknown error as it is", async () => {
  const error = new Error("boom");
  downloadTripCalendar.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});
