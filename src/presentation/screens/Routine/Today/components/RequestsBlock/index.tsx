import { View } from "react-native";

import { PanelCard, RequestCard, ResultCard } from "@components";
import { useTranslation } from "@presentation/i18n";
import routineTestIds from "@screens/Routine/testIds";
import { RequestResult } from "@screens/Routine/Today/hooks/useRequestMutations";
import { RequestCardUI } from "@screens/Routine/Today/models/requestUIModel";

export interface RequestsBlockProps {
  busyId: null | string;
  compact: boolean;
  items: RequestCardUI[];
  onAccept: (card: RequestCardUI) => void;
  onBack: (id: string) => void;
  onRefuse: (card: RequestCardUI) => void;
  onUndo: (id: string) => void;
  results: { id: string; message: string; result: RequestResult }[];
}

const ids = routineTestIds.today;

// Spec 177 FR 20 (artboards "Hoje com pedidos"): the block at the top of Today with the incoming requests and, after a tap,
// the one-line result of each. Hidden when there is nothing to show.
function RequestsBlock(props: RequestsBlockProps) {
  const { t } = useTranslation();
  const count = props.items.length;

  if (count === 0 && props.results.length === 0) {
    return null;
  }

  return (
    <PanelCard
      compact={props.compact}
      icon="swap-horizontal"
      testID={ids.requests}
      title={t("routines.swap.block.title", { count })}
    >
      {props.results.map(({ id, message, result }) => (
        <ResultCard
          actionLabel={
            result.kind === "accepted"
              ? t("routines.swap.undo")
              : t("routines.swap.back")
          }
          actionTestID={ids.requestResultAction(id)}
          key={id}
          message={message}
          onAction={() =>
            result.kind === "accepted" ? props.onUndo(id) : props.onBack(id)
          }
          testID={ids.requestResult(id)}
          tone={result.kind === "accepted" ? "success" : "neutral"}
        />
      ))}
      <View style={{ gap: props.compact ? 10 : 12 }}>
        {props.items.map((card) => (
          <RequestCard
            accept={{
              accessibilityLabel: card.acceptA11y,
              disabled: props.busyId === card.id,
              label: card.acceptLabel,
              onPress: () => props.onAccept(card),
              testID: ids.requestAccept(card.id),
            }}
            avatarName={card.avatarName}
            chips={card.chips}
            compact={props.compact}
            expires={card.expires}
            key={card.id}
            meta={card.meta}
            note={card.note}
            refuse={{
              accessibilityLabel: card.refuseA11y,
              disabled: props.busyId === card.id,
              label: t("routines.swap.refuse"),
              onPress: () => props.onRefuse(card),
              testID: ids.requestRefuse(card.id),
            }}
            testID={ids.request(card.id)}
            title={card.title}
          />
        ))}
      </View>
    </PanelCard>
  );
}

export default RequestsBlock;
