import type { AuctionType } from "@shared/api";
import type { BadgeTone } from "@shared/ui/badge";
import { Badge } from "@shared/ui/badge";

import { getAuctionTypeLabel } from "../model/enum-meta";

const TYPE_TONES: Record<AuctionType, BadgeTone> = {
  Request: "neutral",
  Up: "danger",
  Down: "success",
  FixPrice: "accent",
  Unknown: "neutral",
};

interface AuctionTypeBadgeProps {
  type: AuctionType;
}

export function AuctionTypeBadge({ type }: AuctionTypeBadgeProps) {
  return <Badge tone={TYPE_TONES[type] ?? "neutral"}>{getAuctionTypeLabel(type)}</Badge>;
}
