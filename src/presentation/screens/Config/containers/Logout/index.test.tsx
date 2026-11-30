import { router } from "expo-router";

import { fireEvent, render, screen } from "@tests";

import { clearDescriptionDictionary } from "@application/descriptionDictionary";
import { useCases } from "@application/useCases";
import { clearSessionExpiredNotice } from "@infrastructure/api";
import { resetFetcherData, useMutation } from "@infrastructure/fetcher";
import UseMutationFixture from "@infrastructure/fetcher/mocks/useMutation.fixture";
import unregisterThisDevice from "@screens/Notifications/hooks/unregisterThisDevice";

import Logout from "./";

jest.mock("expo-router", () => ({ router: { replace: jest.fn() } }));
jest.mock("@infrastructure/fetcher");
jest.mock("@screens/Notifications/hooks/unregisterThisDevice", () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue(undefined),
}));
jest.mock("@infrastructure/api");
jest.mock("@application/descriptionDictionary", () => ({
  clearDescriptionDictionary: jest.fn(),
}));
jest.mock("@application/useCases", () => ({
  useCases: { logoutUseCase: { execute: jest.fn() } },
}));

const mutation = new UseMutationFixture<void, void>();

beforeEach(() => {
  jest.clearAllMocks();
});

function button() {
  return screen.UNSAFE_getAllByProps({ label: "configurations.logout" })[0];
}

function setup(props?: {
  isFetching?: boolean;
  status?: "error" | "idle" | "success";
}) {
  const built = mutation
    .reset()
    .withIsFetching(!!props?.isFetching)
    .withStatus(props?.status ?? "idle")
    .build();
  jest.mocked(useMutation).mockReturnValue(built as never);

  render(<Logout />);

  return { mutate: built.mutate };
}

it("SHOULD configure the logout mutation with the use case", () => {
  setup();

  expect(useMutation).toHaveBeenCalledWith({
    cacheKey: [],
    fetch: expect.any(Function),
  });
});

it("SHOULD remove this device from the notifications BEFORE logging out (spec 124)", async () => {
  setup();
  const { fetch } = jest.mocked(useMutation).mock.calls[0][0];

  await fetch(undefined as never);

  expect(unregisterThisDevice).toHaveBeenCalledTimes(1);
  expect(useCases.logoutUseCase.execute).toHaveBeenCalledTimes(1);
  expect(
    jest.mocked(unregisterThisDevice).mock.invocationCallOrder[0],
  ).toBeLessThan(
    jest.mocked(useCases.logoutUseCase.execute).mock.invocationCallOrder[0],
  );
});

it("SHOULD delete the description dictionary AFTER logging out (spec 129)", async () => {
  setup();
  const { fetch } = jest.mocked(useMutation).mock.calls[0][0];

  await fetch(undefined as never);

  expect(clearDescriptionDictionary).toHaveBeenCalledTimes(1);
  expect(
    jest.mocked(useCases.logoutUseCase.execute).mock.invocationCallOrder[0],
  ).toBeLessThan(
    jest.mocked(clearDescriptionDictionary).mock.invocationCallOrder[0],
  );
});

it("SHOULD render an enabled logout button", () => {
  setup();

  expect(button().props.disabled).toBe(false);
  expect(button().props.icon).toBe("logout");
});

it("SHOULD disable the button WHEN the logout is in progress", () => {
  setup({ isFetching: true });

  expect(button().props.disabled).toBe(true);
});

it("SHOULD log out WHEN the button is pressed", () => {
  const { mutate } = setup();

  fireEvent.press(button());

  expect(mutate).toHaveBeenCalledTimes(1);
});

it("SHOULD go to the login screen, reset cached queries and drop any session notice WHEN the logout succeeded", () => {
  const order: string[] = [];
  jest.mocked(router.replace).mockImplementation(() => {
    order.push("replace");
  });
  jest.mocked(resetFetcherData).mockImplementation(async () => {
    order.push("reset");
  });

  setup({ status: "success" });

  expect(router.replace).toHaveBeenCalledWith("/login");
  expect(resetFetcherData).toHaveBeenCalledTimes(1);
  expect(clearSessionExpiredNotice).toHaveBeenCalledTimes(1);
  expect(order).toEqual(["replace", "reset"]);
});

it.each(["idle", "error"] as const)(
  "SHOULD NOT navigate WHEN the logout status is %s",
  (status) => {
    setup({ status });

    expect(router.replace).not.toHaveBeenCalled();
    expect(resetFetcherData).not.toHaveBeenCalled();
  },
);
