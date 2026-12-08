import { GenericError } from "@domain/entities/errors";
import Repositories from "@domain/repositories";

import deleteItineraryItemUseCase from "./deleteItineraryItemUseCase";

const deleteItineraryItem = jest.fn();
const useCase = deleteItineraryItemUseCase({
  travelRepository: { deleteItineraryItem },
} as unknown as Repositories);

beforeEach(() => jest.clearAllMocks());

it("SHOULD return what the repository returns", async () => {
  deleteItineraryItem.mockResolvedValue("result");

  expect(await useCase.execute({ id: "x" } as never)).toBe("result");
  expect(deleteItineraryItem).toHaveBeenCalledWith({ id: "x" });
});

it("SHOULD add the use case to a domain error AND rethrow it", async () => {
  const error = new GenericError();
  deleteItineraryItem.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
  expect(error.context).toMatchObject({
    useCase: "travel.deleteItineraryItemUseCase",
  });
});

it("SHOULD rethrow an unknown error untouched", async () => {
  const error = new Error("x");
  deleteItineraryItem.mockRejectedValue(error);

  await expect(useCase.execute({} as never)).rejects.toBe(error);
});

it("SHOULD expose the unique name", () => {
  expect(useCase.uniqueName).toBe("travel.delete_itinerary_item_use_case");
});
