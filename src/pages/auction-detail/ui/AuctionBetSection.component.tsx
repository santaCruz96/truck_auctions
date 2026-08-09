import { useNavigate, useParams } from "@tanstack/react-router";

import { useAuction } from "@entities/auction";
import { BetForm } from "@features/set-bet";

export function AuctionBetSection() {
  const { auctionUuid } = useParams({ from: "/auctions/$auctionUuid" });
  const navigate = useNavigate();

  const { data } = useAuction(auctionUuid);

  if (!data) return null;

  return (
    <BetForm
      auctionUuid={auctionUuid}
      auction={data}
      onSuccess={() => {
        void navigate({ to: `/auctions/${auctionUuid}/bets` });
      }}
    />
  );
}
