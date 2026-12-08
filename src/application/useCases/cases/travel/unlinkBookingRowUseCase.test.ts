import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import unlinkBookingRowUseCase from "./unlinkBookingRowUseCase";

const unlinkBookingRow = jest.fn();
const useCase = unlinkBookingRowUseCase({
  travelRepository: { unlinkBookingRow },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  unlinkBookingRow.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(unlinkBookingRow).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  unlinkBookingRow.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.unlinkBookingRowUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  unlinkBookingRow.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.unlink_booking_row_use_case");
});
