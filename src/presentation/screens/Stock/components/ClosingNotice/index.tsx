import { View } from "react-native";

import {
  BottomSheet,
  Button,
  FormColumns,
  StatusBanner,
  Text,
} from "@components";
import {
  ClosingDraftEntity,
  ClosingDraftStep,
  ClosingDraftSummaryEntity,
  ClosingInfoEntity,
} from "@domain/entities/stock/PurchaseEntity";
import { useTranslation, useTranslationLocale } from "@presentation/i18n";
import useCurrentUserId from "@screens/Stock/hooks/useCurrentUserId";
import {
  closingNoticeOf,
  ClosingNoticeState,
} from "@screens/Stock/models/closingNotice";

import { useClosingNotice } from "./hooks";
import testIds from "./testIds";

export interface ClosingNoticeProps {
  closing?: ClosingInfoEntity;
  closingDraft?: ClosingDraftSummaryEntity;
  purchaseId: string;
  // The rows in the cart, for "Itens com preço N de M" of the take-over summary.
  rowCount?: number;
  testID?: string;
}

const STEP_KEYS = {
  EXPIRATIONS: "stock.close.step.expirations",
  NEW_ITEMS: "stock.close.step.newItems",
  PAYMENT: "stock.close.step.payment",
  PRICES: "stock.close.step.prices",
} as const satisfies Record<ClosingDraftStep, string>;

// Spec 138 FR 17: the closing state of a purchase (draft, own lock on another device, another member's lock) with
// its action, shared by the purchase screen, the list detail and the Home. "Assumir" asks first (FR 13).
function ClosingNotice(props: ClosingNoticeProps) {
  const userId = useCurrentUserId();
  const notice = closingNoticeOf({
    closing: props.closing,
    closingDraft: props.closingDraft,
    userId,
  });

  // Nothing to show: no query, no sheet.
  return notice ? <ClosingNoticeBody {...props} notice={notice} /> : null;
}

function ClosingNoticeBody(
  props: ClosingNoticeProps & { notice: ClosingNoticeState },
) {
  const { notice } = props;
  const { t } = useTranslation();
  const { getLocale } = useTranslationLocale();
  const flow = useClosingNotice(props.purchaseId);
  const testID = props.testID ?? testIds.banner;

  const values = { count: notice.count, name: notice.name, step: notice.step };
  const message =
    notice.kind === "OTHER"
      ? t("stock.purchase.closingByOther", values)
      : `${t("stock.purchase.closingDraft", values)}${
          notice.kind === "MINE"
            ? ` ${t("stock.purchase.closingOtherDevice")}`
            : ""
        }`;
  const draft: ClosingDraftEntity | undefined = flow.draft;
  const priced = Object.values(draft?.rows ?? {}).filter(
    (row) => row.unitPriceCents !== undefined,
  ).length;
  const summary: Array<{ label: string; value: string }> = [
    {
      label: t("stock.close.draftStep"),
      value: t("stock.close.draftStepValue", {
        count: notice.count,
        name: draft ? t(STEP_KEYS[draft.step]) : "",
        step: notice.step,
      }),
    },
    {
      label: t("stock.close.draftReceipt"),
      value:
        draft?.receiptTotalCents === undefined
          ? t("stock.close.draftNotChosen")
          : (draft.receiptTotalCents / 100).toLocaleString(
              getLocale().languageTag,
              { currency: "BRL", style: "currency" },
            ),
    },
    {
      label: t("stock.close.draftPriced"),
      value: t("stock.close.draftPricedValue", {
        priced,
        total: props.rowCount ?? priced,
      }),
    },
    {
      label: t("stock.close.draftPayment"),
      value:
        draft?.payment?.accountId || draft?.payment?.creditCardId
          ? "✓"
          : t("stock.close.draftNotChosen"),
    },
  ];

  if (flow.draftUpdatedAt) {
    summary.push({
      label: t("stock.close.draftSaved"),
      value: t("stock.close.draftSavedValue", {
        name: flow.draftUpdatedBy?.name ?? "",
        when: new Date(flow.draftUpdatedAt).toLocaleTimeString(
          getLocale().languageTag,
          { hour: "2-digit", minute: "2-digit" },
        ),
      }),
    });
  }

  return (
    <View>
      <StatusBanner
        actionLabel={
          notice.kind === "OTHER"
            ? t("stock.purchase.takeOver")
            : t("stock.purchase.continueClosing")
        }
        icon={notice.kind === "OTHER" ? "account" : "clipboard-check-outline"}
        message={message}
        onAction={
          notice.kind === "OTHER" ? flow.startTakeOver : flow.openWizard
        }
        testID={testID}
        tone={notice.kind === "OTHER" ? "warning" : "info"}
      />
      <BottomSheet
        closeLabel={t("common.actions.close")}
        footer={
          <Button.Primary
            label={t("stock.close.takeOverConfirm")}
            onPress={flow.confirmTakeOver}
            testID={testIds.sheetConfirm}
          />
        }
        footerSecondary={
          <Button.Secondary
            label={t("common.actions.cancel")}
            onPress={flow.cancel}
          />
        }
        onClose={flow.cancel}
        presentation="inline"
        size="form"
        testID={testIds.sheet}
        title={t("stock.close.takeOverTitle", { name: notice.name ?? "" })}
        visible={flow.confirming}
      >
        <FormColumns
          left={
            <View>
              <Text.BodyStrong
                value={t("stock.purchase.closingByOther", values)}
              />
              <Text.Body
                value={t("stock.close.takeOverBody", {
                  count: notice.count,
                  step: notice.step,
                })}
              />
              {flow.failed ? (
                <Text.Caption value={t("stock.purchase.errorSave")} />
              ) : null}
            </View>
          }
          right={
            <View>
              <Text.Caption value={t("stock.close.draftTitle")} />
              {summary.map((row) => (
                <View key={row.label}>
                  <Text.Caption value={row.label} />
                  <Text.BodyStrong value={row.value} />
                </View>
              ))}
            </View>
          }
        />
      </BottomSheet>
    </View>
  );
}

export default ClosingNotice;
