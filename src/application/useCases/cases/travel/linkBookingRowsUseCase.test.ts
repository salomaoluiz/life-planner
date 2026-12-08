import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import linkBookingRowsUseCase from "./linkBookingRowsUseCase";

const linkBookingRows = jest.fn();
const useCase = linkBookingRowsUseCase({
  travelRepository: { linkBookingRows },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  linkBookingRows.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(linkBookingRows).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  linkBookingRows.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.linkBookingRowsUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  linkBookingRows.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.link_booking_rows_use_case");
});
