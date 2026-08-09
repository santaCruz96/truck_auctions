import type { TradingStatus } from "@shared/api";
import type { BadgeTone } from "@shared/ui/badge";
import { Badge } from "@shared/ui/badge";

import { getTradingStatusLabel } from "../model/enum-meta";

const STATUS_TONES: Record<TradingStatus, BadgeTone> = {
  NotParticipating: "neutral",
  Leading: "success",
  Losing: "danger",
  OnPending: "warning",
  Confirmed: "success",
  ChoosingWinner: "warning",
  Winner: "success",
  Accepted: "success",
  Unknown: "neutral",
};

interface TradingStatusBadgeProps {
  status: TradingStatus;
}

export function TradingStatusBadge({ status }: TradingStatusBadgeProps) {
  return (
    <Badge tone={STATUS_TONES[status] ?? "neutral"}>
      {getTradingStatusLabel(status)}
    </Badge>
  );
}
