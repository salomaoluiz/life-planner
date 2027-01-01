import { mocks, setup, spies } from "./mocks/userRepositoryImpl.mocks";

it("SHOULD call getUser correctly", async () => {
  const { getUser } = setup();

  await getUser();

  expect(spies.getUser).toHaveBeenCalledTimes(1);
  expect(spies.getUser).toHaveBeenCalledWith(mocks.datasources);
});

it("SHOULD call getUserById correctly", async () => {
  const { getUserById } = setup();

  const userId = "bb3443d4-a9bd-401e-9732-d6bf0dca7e83";

  const user = await getUserById(userId);

  expect(spies.getUserById).toHaveBeenCalledTimes(1);
  expect(spies.getUserById).toHaveBeenCalledWith(userId, mocks.datasources);
  expect(user).toEqual("getUserById response");
});

it("SHOULD call deleteAccount correctly", async () => {
  const { deleteAccount } = setup();

  await deleteAccount("test@example.com");

  expect(spies.deleteAccount).toHaveBeenCalledTimes(1);
  expect(spies.deleteAccount).toHaveBeenCalledWith(
    "test@example.com",
    mocks.datasources,
  );
});

it("SHOULD call getOwners correctly", async () => {
  const { getOwners } = setup();

  const owners = await getOwners();

  expect(spies.getOwners).toHaveBeenCalledTimes(1);
  expect(spies.getOwners).toHaveBeenCalledWith(mocks.datasources);
  expect(owners).toEqual("getOwners response");
});

it("SHOULD call updateLanguage correctly", async () => {
  const { updateLanguage } = setup();

  const result = await updateLanguage("pt-BR");

  expect(spies.updateLanguage).toHaveBeenCalledTimes(1);
  expect(spies.updateLanguage).toHaveBeenCalledWith("pt-BR", mocks.datasources);
  expect(result).toEqual("updateLanguage response");
});
