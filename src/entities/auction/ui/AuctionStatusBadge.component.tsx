import type { AuctionStatus } from "@shared/api";
import type { BadgeTone } from "@shared/ui/badge";
import { Badge } from "@shared/ui/badge";

import { getAuctionStatusLabel } from "../model/enum-meta";

const STATUS_TONES: Record<AuctionStatus, BadgeTone> = {
  Planning: "neutral",
  Auction: "accent",
  DeterminateWinner: "warning",
  WaitDeal: "warning",
  InProgress: "info",
  Finished: "success",
  Stopped: "warning",
  Canceled: "danger",
  Unknown: "neutral",
};

interface AuctionStatusBadgeProps {
  status: AuctionStatus;
}

export function AuctionStatusBadge({ status }: AuctionStatusBadgeProps) {
  return (
    <Badge tone={STATUS_TONES[status] ?? "neutral"} dot={status === "Auction"}>
      {getAuctionStatusLabel(status)}
    </Badge>
  );
}
