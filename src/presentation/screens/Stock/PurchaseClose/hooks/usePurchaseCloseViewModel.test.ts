import { act, renderHook } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";

import { useCases } from "@application/useCases";
import { ApiBusinessError, GenericError } from "@domain/entities/errors";
import { PurchaseRowStates } from "@domain/entities/stock/PurchaseEntity";
import { StockUnits } from "@domain/entities/stock/StockEntity";
import { invalidateFetcherData, useQuery } from "@infrastructure/fetcher";
import useOwners from "@presentation/hooks/useOwners";

import usePurchaseCloseViewModel from "./usePurchaseCloseViewModel";

jest.mock("expo-router", () => ({
  router: { back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: jest.fn(),
}));
jest.mock("@infrastructure/fetcher");
jest.mock("@presentation/hooks/useOwners");
jest.mock("@presentation/i18n", () => ({
  useTranslationLocale: () => ({ getLocale: () => ({ languageTag: "en-US" }) }),
}));
jest.mock("@infrastructure/uuid", () => ({ uuidv4: () => "close-key" }));
jest.mock("@infrastructure/sse", () => ({ subscribeToEvents: jest.fn() }));
jest.mock("@infrastructure/deviceId", () => ({
  getDeviceId: () => "device-a",
}));
jest.mock("@application/useCases", () => ({
  useCases: {
    clearClosingDraftUseCase: { execute: jest.fn(), uniqueName: "clear_draft" },
    closePurchaseUseCase: { execute: jest.fn(), uniqueName: "close" },
    closingLockUseCase: { execute: jest.fn(), uniqueName: "lock" },
    getClosePreviewUseCase: { execute: jest.fn(), uniqueName: "preview" },
    getFinancialAccountsUseCase: { execute: jest.fn(), uniqueName: "accounts" },
    getFinancialCategoriesUseCase: {
      execute: jest.fn(),
      uniqueName: "categories",
    },
    getFinancialCreditCardsUseCase: { execute: jest.fn(), uniqueName: "cards" },
    getPurchaseUseCase: { execute: jest.fn(), uniqueName: "purchase" },
    getShoppingListUseCase: { execute: jest.fn(), uniqueName: "detail" },
    getStockItemUseCase: { execute: jest.fn(), uniqueName: "get_item" },
    saveClosingDraftUseCase: { execute: jest.fn(), uniqueName: "save_draft" },
    upsertPurchaseRowUseCase: { execute: jest.fn(), uniqueName: "upsert_row" },
  },
}));

const queries: Record<string, Record<string, unknown>> = {};

function row(id: string, extra: Record<string, unknown> = {}) {
  return {
    checkedAt: "2026-11-18T10:00:00.000Z",
    description: id,
    id,
    quantity: 2,
    state: PurchaseRowStates.IN_CART,
    unit: StockUnits.UNIT,
    unknownPrice: false,
    ...extra,
  };
}

function setup() {
  jest.mocked(useLocalSearchParams).mockReturnValue({ id: "p1" });
  jest.mocked(useOwners).mockReturnValue({ data: [{ id: "u" }] } as never);
  jest.mocked(useQuery).mockImplementation(((props: {
    cacheKey: string[];
  }) => ({
    data: undefined,
    isFetching: false,
    refetch: jest.fn().mockResolvedValue(undefined),
    ...queries[props.cacheKey[0]],
  })) as never);

  return renderHook(() => usePurchaseCloseViewModel());
}

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(queries).forEach((key) => delete queries[key]);
  queries.purchase = {
    data: {
      purchase: { currency: "BRL", id: "p1", listId: "l1", marketId: "m1" },
      rows: [
        row("r1", {
          checkedAt: "2026-11-18T10:05:00.000Z",
          lineTotalCents: 600,
        }),
        row("r2"),
        row("gone", { state: PurchaseRowStates.NOT_FOUND }),
      ],
    },
  };
  queries.preview = {
    data: {
      expirations: [{ rowId: "r1", suggestedDate: "2026-12-10" }],
      financeParts: [{ categoryId: "cat", kind: "CATEGORY", valueCents: 1000 }],
      missingPrices: ["r2"],
      needsDefaultFinanceCategory: true,
      newItems: [
        {
          description: "Candle",
          rowId: "r2",
          suggestion: { description: "Vela", itemId: "vela" },
        },
      ],
      unitConflicts: [],
      unknownWeight: [],
    },
  };
  queries.detail = { data: { list: { id: "l1", ownerId: "u" } } };
  queries.accounts = {
    data: [
      {
        currency: "BRL",
        id: "a1",
        name: "Checking",
        ownerId: "u",
        status: "ACTIVE",
      },
      {
        currency: "USD",
        id: "a2",
        name: "Dollar",
        ownerId: "u",
        status: "ACTIVE",
      },
      {
        currency: "BRL",
        id: "a3",
        name: "Old",
        ownerId: "u",
        status: "ARCHIVED",
      },
    ],
  };
  queries.cards = {
    data: [
      {
        currency: "BRL",
        id: "c1",
        ownerId: "u",
        status: "ACTIVE",
        title: "Visa",
      },
    ],
  };
  queries.categories = {
    data: [
      { id: "cat", name: "Food", status: "ACTIVE", type: "EXPENSE" },
      { id: "inc", name: "Salary", status: "ACTIVE", type: "INCOME" },
    ],
  };
  jest
    .mocked(useCases.closingLockUseCase.execute)
    .mockResolvedValue(undefined as never);
  jest
    .mocked(useCases.closePurchaseUseCase.execute)
    .mockResolvedValue({} as never);
});

describe("steps", () => {
  it("SHOULD list the four steps WHEN there are new items AND expirations", () => {
    const { result } = setup();

    expect(result.current.steps).toEqual([
      "prices",
      "newItems",
      "expirations",
      "payment",
    ]);
    expect(result.current.step).toBe("prices");
    expect(result.current.rows.map((entry) => entry.id)).toEqual(["r1", "r2"]);
    expect(result.current.accountOptions.map((account) => account.id)).toEqual([
      "a1",
    ]);
    expect(result.current.cardOptions).toHaveLength(1);
    expect(
      result.current.expenseCategories.map((category) => category.id),
    ).toEqual(["cat"]);
  });

  it("SHOULD list the cart rows, the new items AND the expirations newest first (spec 135)", () => {
    queries.purchase = {
      data: {
        purchase: { currency: "BRL", id: "p1", listId: "l1", marketId: "m1" },
        rows: [
          row("r1", { checkedAt: "2026-11-18T10:00:00.000Z" }),
          row("r2", { checkedAt: "2026-11-18T10:05:00.000Z" }),
        ],
      },
    };
    queries.preview = {
      data: {
        expirations: [
          { rowId: "r1", suggestedDate: "2026-12-10" },
          { rowId: "r2", suggestedDate: "2026-12-11" },
        ],
        financeParts: [],
        missingPrices: [],
        needsDefaultFinanceCategory: false,
        newItems: [
          { description: "A", rowId: "r1" },
          { description: "B", rowId: "r2" },
        ],
        unknownWeight: [],
      },
    };

    const { result } = setup();

    expect(result.current.rows.map((entry) => entry.id)).toEqual(["r2", "r1"]);
    expect(result.current.newItems.map((entry) => entry.rowId)).toEqual([
      "r2",
      "r1",
    ]);
    expect(result.current.expirations.map((entry) => entry.rowId)).toEqual([
      "r2",
      "r1",
    ]);
  });

  it("SHOULD hold the lock while open AND release it on leave", async () => {
    const { unmount } = setup();

    await act(async () => undefined);
    expect(useCases.closingLockUseCase.execute).toHaveBeenCalledWith({
      id: "p1",
      takeOver: false,
    });

    unmount();
    await act(async () => undefined);
    expect(useCases.closingLockUseCase.execute).toHaveBeenCalledWith({
      id: "p1",
      release: true,
    });
  });

  it("SHOULD turn read-only WHEN another member holds the lock", async () => {
    jest.mocked(useCases.closingLockUseCase.execute).mockRejectedValueOnce(
      Object.assign(new GenericError(), {
        context: {
          error: new ApiBusinessError(
            "x",
            409,
            {},
            { by: { id: "other", name: "Ana" }, code: "PURCHASE_CLOSING" },
          ),
        },
      }),
    );

    const { result } = setup();

    await act(async () => undefined);

    expect(result.current.readOnly).toBe(true);
    expect(result.current.lost).toEqual({ kind: "OTHER_USER", name: "Ana" });
  });

  it("SHOULD refuse to continue WHEN the receipt leaves a row unpriced AND go on once priced", () => {
    const { result } = setup();

    act(() => result.current.onReceiptChange(1000));
    act(() => result.current.onContinue());
    // r2 has no price and is not "unknown": the single row receives the rest, so it can continue.
    expect(result.current.step).toBe("newItems");

    act(() => result.current.onBackStep());
    expect(result.current.step).toBe("prices");
    act(() => result.current.onReceiptChange(500));
    act(() => result.current.onContinue());
    expect(result.current.errorKey).toBe("stock.close.errorPrice");
  });

  it("SHOULD go back out of the wizard from the first step", () => {
    const { result } = setup();

    act(() => result.current.onBackStep());

    expect(router.back).toHaveBeenCalled();
  });

  it("SHOULD require the weight of kg/L rows", () => {
    queries.preview = {
      data: { ...(queries.preview.data as object), unknownWeight: ["r2"] },
    };

    const { result } = setup();

    act(() => result.current.onReceiptChange(1000));
    act(() => result.current.onContinue());
    expect(result.current.errorKey).toBe("stock.close.errorWeight");

    act(() => result.current.onWeightChange("r2", "0,82"));
    act(() => result.current.onContinue());
    expect(result.current.errorKey).toBeUndefined();
  });
});

describe("closing", () => {
  function toPayment(result: {
    current: ReturnType<typeof usePurchaseCloseViewModel>;
  }) {
    act(() => result.current.onReceiptChange(1000));
    act(() => result.current.onMatch("r2", "vela"));
    act(() => result.current.onExpirationToggle("r1"));
    act(() => result.current.onContinue());
    act(() => result.current.onContinue());
    act(() => result.current.onContinue());
  }

  it("SHOULD post ONE close with the matches, the accepted expirations AND the source", async () => {
    const { result } = setup();

    toPayment(result);
    expect(result.current.step).toBe("payment");

    act(() => result.current.onSourceChange({ id: "a1", type: "ACCOUNT" }));
    act(() => result.current.onDefaultCategoryChange("cat"));
    act(() => result.current.onDateChange("2026-11-18"));
    await act(async () => result.current.onFinish());

    expect(useCases.closePurchaseUseCase.execute).toHaveBeenCalledWith(
      expect.objectContaining({
        accountId: "a1",
        clientId: "close-key",
        creditCardId: undefined,
        date: "2026-11-18",
        defaultFinanceCategoryId: "cat",
        id: "p1",
        receiptTotalCents: 1000,
        rows: [
          expect.objectContaining({
            expirationDate: "2026-12-10",
            rowId: "r1",
          }),
          expect.objectContaining({ itemId: "vela", rowId: "r2" }),
        ],
      }),
    );
    expect(invalidateFetcherData).toHaveBeenCalled();
    expect(router.replace).toHaveBeenCalledWith("/stock/list/l1");
  });

  it("SHOULD ask the default finance category on the payment step", async () => {
    const { result } = setup();

    toPayment(result);
    act(() => result.current.onSourceChange({ id: "c1", type: "CARD" }));
    await act(async () => result.current.onFinish());

    expect(result.current.errorKey).toBe("stock.close.errorDefault");
    expect(useCases.closePurchaseUseCase.execute).not.toHaveBeenCalled();
  });

  it("SHOULD send typed prices, the weight AND the unknown flag", async () => {
    const { result } = setup();

    toPayment(result);
    act(() => result.current.onPriceChange("r2", 250));
    act(() => result.current.onWeightChange("r2", "1,5"));
    act(() => result.current.onUnknownToggle("r1"));
    act(() => result.current.onSourceChange({ id: "a1", type: "ACCOUNT" }));
    act(() => result.current.onDefaultCategoryChange("cat"));
    await act(async () => result.current.onFinish());

    const rows = jest.mocked(useCases.closePurchaseUseCase.execute).mock
      .calls[0][0].rows;

    expect(rows[0]).toMatchObject({ rowId: "r1", unknownPrice: true });
    expect(rows[1]).toMatchObject({
      quantity: 1.5,
      rowId: "r2",
      unitPriceCents: 250,
    });
  });

  it("SHOULD map the closing codes of the API to messages AND lock on PURCHASE_CLOSING", async () => {
    const { result } = setup();

    toPayment(result);
    act(() => result.current.onSourceChange({ id: "a1", type: "ACCOUNT" }));
    act(() => result.current.onDefaultCategoryChange("cat"));

    function failWith(code?: string) {
      jest.mocked(useCases.closePurchaseUseCase.execute).mockRejectedValueOnce(
        Object.assign(new GenericError(), {
          context: {
            error: new ApiBusinessError("x", 422, {}, code ? { code } : {}),
          },
        }),
      );
    }

    failWith("PURCHASE_TOTAL_BELOW_ITEMS");
    await act(async () => result.current.onFinish());
    expect(result.current.errorKey).toBe("stock.close.errorPrice");

    failWith("PURCHASE_WEIGHT_REQUIRED");
    await act(async () => result.current.onFinish());
    expect(result.current.errorKey).toBe("stock.close.errorWeight");

    failWith("PURCHASE_CLOSING");
    await act(async () => result.current.onFinish());
    expect(result.current.readOnly).toBe(true);
    expect(result.current.errorKey).toBe("stock.purchase.errorSave");

    jest
      .mocked(useCases.closePurchaseUseCase.execute)
      .mockRejectedValueOnce(new Error("boom"));
    await act(async () => result.current.onFinish());
    expect(result.current.errorKey).toBe("stock.purchase.errorSave");
  });
});

describe("unit conflicts (spec 137)", () => {
  const conflict = {
    description: "Cheese",
    itemId: "i1",
    itemQuantity: 2,
    itemUnit: StockUnits.UNIT,
    rowId: "r1",
    rowUnit: StockUnits.KILOGRAM,
  };

  it("SHOULD expose the conflicts of the preview", () => {
    queries.preview = {
      data: { ...(queries.preview.data as object), unitConflicts: [conflict] },
    };
    const { result } = setup();

    expect(result.current.unitConflicts).toEqual([conflict]);
  });

  it("SHOULD put the row back to the item unit AND read the preview again", async () => {
    const refetch = jest.fn().mockResolvedValue(undefined);

    queries.preview = {
      data: { ...(queries.preview.data as object), unitConflicts: [conflict] },
      refetch,
    };
    queries.purchase = { ...queries.purchase, refetch };
    jest
      .mocked(useCases.upsertPurchaseRowUseCase.execute)
      .mockResolvedValue({} as never);
    const { result } = setup();

    await act(async () => result.current.onUseUnit("r1", StockUnits.UNIT));

    expect(useCases.upsertPurchaseRowUseCase.execute).toHaveBeenCalledWith({
      clientId: "close-key",
      purchaseId: "p1",
      rowId: "r1",
      state: PurchaseRowStates.IN_CART,
      unit: StockUnits.UNIT,
    });
    expect(refetch).toHaveBeenCalledTimes(2);
  });

  it("SHOULD show an error WHEN the row can't go back AND go to step 1 on 409 UNIT_CONFLICT", async () => {
    const refetch = jest.fn().mockResolvedValue(undefined);

    queries.preview = { ...queries.preview, refetch };
    queries.purchase = { ...queries.purchase, refetch };
    jest
      .mocked(useCases.upsertPurchaseRowUseCase.execute)
      .mockRejectedValue(new Error("422"));
    const { result } = setup();

    await act(async () => result.current.onUseUnit("r1", StockUnits.UNIT));
    expect(result.current.errorKey).toBe("stock.purchase.errorSave");

    jest.mocked(useCases.closePurchaseUseCase.execute).mockRejectedValueOnce(
      Object.assign(new GenericError(), {
        context: {
          error: new ApiBusinessError("x", 409, {}, { code: "UNIT_CONFLICT" }),
        },
      }),
    );
    act(() => result.current.onSourceChange({ id: "a1", type: "ACCOUNT" }));
    await act(async () => result.current.onFinish());

    expect(result.current.stepIndex).toBe(0);
    expect(refetch).toHaveBeenCalled();
  });
});

describe("resume (spec 138)", () => {
  const draft = {
    payment: { accountId: "a1", date: "2026-12-01" },
    receiptTotalCents: 5000,
    rows: { r1: { unitPriceCents: 250 } },
    step: "PAYMENT" as const,
    version: 1 as const,
  };

  it("SHOULD restore the typed state AND the step from the saved draft", async () => {
    queries.preview.data = {
      ...(queries.preview.data as Record<string, unknown>),
      draft,
    };

    const { result } = setup();

    await act(async () => undefined);

    expect(result.current.receiptTotalCents).toBe(5000);
    expect(result.current.edits.r1?.priceCents).toBe(250);
    expect(result.current.source).toEqual({ id: "a1", type: "ACCOUNT" });
    expect(result.current.step).toBe("payment");
  });

  it("SHOULD save the draft after typing (debounced) AND at once on a step change", async () => {
    jest.useFakeTimers();

    try {
      const { result } = setup();

      await act(async () => undefined);
      expect(useCases.saveClosingDraftUseCase.execute).not.toHaveBeenCalled();

      act(() => result.current.onReceiptChange(1234));
      await act(async () => {
        jest.advanceTimersByTime(999);
      });
      expect(useCases.saveClosingDraftUseCase.execute).not.toHaveBeenCalled();
      await act(async () => {
        jest.advanceTimersByTime(1);
      });
      expect(useCases.saveClosingDraftUseCase.execute).toHaveBeenCalledWith({
        draft: expect.objectContaining({
          receiptTotalCents: 1234,
          step: "PRICES",
        }),
        id: "p1",
      });
      expect(result.current.draftStatus).toBe("SAVED");

      act(() => result.current.onContinue());
      await act(async () => {
        jest.advanceTimersByTime(0);
      });
      expect(useCases.saveClosingDraftUseCase.execute).toHaveBeenLastCalledWith(
        {
          draft: expect.objectContaining({ step: "NEW_ITEMS" }),
          id: "p1",
        },
      );
    } finally {
      jest.useRealTimers();
    }
  });

  it("SHOULD show 'not saved' WHEN the save fails AND turn read-only on a 409", async () => {
    jest.useFakeTimers();

    try {
      const { result } = setup();

      await act(async () => undefined);
      jest
        .mocked(useCases.saveClosingDraftUseCase.execute)
        .mockRejectedValueOnce(new Error("offline"));
      act(() => result.current.onReceiptChange(10));
      await act(async () => {
        jest.advanceTimersByTime(1000);
      });
      expect(result.current.draftStatus).toBe("ERROR");

      jest
        .mocked(useCases.saveClosingDraftUseCase.execute)
        .mockRejectedValueOnce(
          Object.assign(new GenericError(), {
            context: {
              error: new ApiBusinessError(
                "x",
                409,
                {},
                { by: { id: "o", name: "Bia" }, code: "PURCHASE_CLOSING" },
              ),
            },
          }),
        );
      await act(async () => result.current.onRetrySave());
      expect(result.current.lost).toEqual({ kind: "OTHER_USER", name: "Bia" });
    } finally {
      jest.useRealTimers();
    }
  });

  it("SHOULD renew the lock every minute (heartbeat)", async () => {
    jest.useFakeTimers();

    try {
      setup();
      await act(async () => undefined);
      jest.mocked(useCases.closingLockUseCase.execute).mockClear();
      await act(async () => {
        jest.advanceTimersByTime(60_000);
      });
      expect(useCases.closingLockUseCase.execute).toHaveBeenCalledWith({
        id: "p1",
        takeOver: false,
      });
    } finally {
      jest.useRealTimers();
    }
  });

  it("SHOULD take the lock back WITH takeOver AND restart by deleting the draft", async () => {
    const { result } = setup();

    await act(async () => undefined);
    await act(async () => result.current.onRetake(true));
    expect(useCases.closingLockUseCase.execute).toHaveBeenLastCalledWith({
      id: "p1",
      takeOver: true,
    });

    act(() => result.current.onReceiptChange(900));
    await act(async () => result.current.onRestart());
    expect(useCases.clearClosingDraftUseCase.execute).toHaveBeenCalledWith(
      "p1",
    );
    expect(result.current.receiptTotalCents).toBe(0);
    expect(result.current.stepIndex).toBe(0);

    jest
      .mocked(useCases.clearClosingDraftUseCase.execute)
      .mockRejectedValueOnce(new Error("x"));
    await act(async () => result.current.onRestart());
    expect(result.current.errorKey).toBe("stock.purchase.errorSave");
  });

  it("SHOULD open the dialogs AND go back to the purchase", async () => {
    const { result } = setup();

    await act(async () => undefined);
    act(() => result.current.onRestartAsk());
    expect(result.current.confirmRestart).toBe(true);
    act(() => result.current.onRestartCancel());
    expect(result.current.confirmRestart).toBe(false);
    act(() => result.current.onTakeBackAsk());
    expect(result.current.confirmTakeBack).toBe(true);
    act(() => result.current.onTakeBackCancel());
    act(() => result.current.onToPurchase());
    expect(router.replace).toHaveBeenCalledWith("/stock/purchases/p1");
  });
});

describe("leaving the wizard (spec 138)", () => {
  it("SHOULD flush an unsaved edit BEFORE releasing the lock", async () => {
    jest.useFakeTimers();

    try {
      const { result, unmount } = setup();

      await act(async () => undefined);
      act(() => result.current.onReceiptChange(777));
      // Inside the debounce window: nothing saved yet.
      expect(useCases.saveClosingDraftUseCase.execute).not.toHaveBeenCalled();

      unmount();
      await act(async () => undefined);

      expect(useCases.saveClosingDraftUseCase.execute).toHaveBeenCalledWith({
        draft: expect.objectContaining({ receiptTotalCents: 777 }),
        id: "p1",
      });
      const lock = jest.mocked(useCases.closingLockUseCase.execute).mock;
      const releaseAt = lock.calls.findIndex(
        (call) => (call[0] as { release?: boolean }).release,
      );

      expect(releaseAt).toBeGreaterThanOrEqual(0);
      expect(
        jest.mocked(useCases.saveClosingDraftUseCase.execute).mock
          .invocationCallOrder[0],
      ).toBeLessThan(lock.invocationCallOrder[releaseAt]);
    } finally {
      jest.useRealTimers();
    }
  });
});
