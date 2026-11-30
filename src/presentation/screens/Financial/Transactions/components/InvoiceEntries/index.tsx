import { Fragment, ReactNode, useState } from "react";

import { CurrencyCode } from "@domain/entities/financial/Currency";
import SplitLine, {
  SplitLineTestIds,
} from "@screens/Financial/Transactions/components/SplitLine";
import openStockPurchase from "@screens/Financial/Transactions/components/SplitLine/openStockPurchase";
import { InvoicePurchaseUIModel } from "@screens/Financial/Transactions/models/CardInvoiceUIModel";
import { InvoiceEntry } from "@screens/Financial/Transactions/models/invoiceEntries";
import { fromInvoiceSplit } from "@screens/Financial/Transactions/models/splitLine";

interface Props {
  // Parts in two columns on the web/tablet invoice screen.
  columns?: 1 | 2;
  currency: CurrencyCode;
  entries: InvoiceEntry[];
  formatDate: (date: Date) => string;
  ids: SplitLineTestIds;
  onSplitEdit: (splitId: string, partId?: string) => void;
  renderPurchase: (purchase: InvoicePurchaseUIModel) => ReactNode;
}

// Spec 130 FR 8: the purchases of an invoice, a split as ONE collapsed line that expands to its parts. Each split keeps
// its own expanded state while the screen is open (several can be open); nothing is remembered across reloads.
function InvoiceEntries(props: Props) {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

  function toggle(id: string) {
    setExpanded((current) => {
      const next = new Set(current);

      if (!next.delete(id)) {
        next.add(id);
      }

      return next;
    });
  }

  return (
    <>
      {props.entries.map((entry) =>
        entry.kind === "purchase" ? (
          <Fragment key={entry.purchase.id}>
            {props.renderPurchase(entry.purchase)}
          </Fragment>
        ) : (
          <SplitLine
            columns={props.columns}
            expanded={expanded.has(entry.split.id)}
            ids={props.ids}
            key={entry.split.id}
            onEdit={props.onSplitEdit}
            onOpenPurchase={openStockPurchase}
            onToggle={toggle}
            split={fromInvoiceSplit(
              entry.split,
              props.currency,
              props.formatDate(entry.split.date),
            )}
            variant="invoice"
          />
        ),
      )}
    </>
  );
}

export default InvoiceEntries;
