import { router } from "expo-router";
import { memo } from "react";

import SplitLine from "@screens/Financial/Transactions/components/SplitLine";
import { fromAccountSplit } from "@screens/Financial/Transactions/models/splitLine";
import SplitUIModel from "@screens/Financial/Transactions/models/SplitUIModel";
import transactionsTestIds from "@screens/Financial/Transactions/testIds";

interface Props {
  expanded: boolean;
  onDelete: (id: string) => void;
  onEdit: (id: string, partId?: string) => void;
  onToggle: (id: string) => void;
  split: SplitUIModel;
}

const IDS = {
  amount: transactionsTestIds.splitAmount,
  chip: transactionsTestIds.splitChip,
  delete: transactionsTestIds.splitDelete,
  edit: transactionsTestIds.splitEdit,
  ofTotal: transactionsTestIds.splitOfTotal,
  others: transactionsTestIds.splitOthers,
  part: transactionsTestIds.splitPart,
  row: transactionsTestIds.splitRow,
  subtitle: transactionsTestIds.splitSubtitle,
  title: transactionsTestIds.splitTitle,
  toggle: transactionsTestIds.splitToggle,
  viewPurchase: transactionsTestIds.splitViewPurchase,
};

function openPurchase(id: string) {
  router.push(`/stock/purchases/${id}` as never);
}

// Spec 119 FR 39-40: one split as ONE line of the day list. Spec 130 FR 7: the same component as the invoice.
function SplitRow(props: Props) {
  return (
    <SplitLine
      expanded={props.expanded}
      ids={IDS}
      onDelete={props.onDelete}
      onEdit={props.onEdit}
      onOpenPurchase={openPurchase}
      onToggle={props.onToggle}
      split={fromAccountSplit(props.split)}
      variant="list"
    />
  );
}

export default memo(SplitRow);
