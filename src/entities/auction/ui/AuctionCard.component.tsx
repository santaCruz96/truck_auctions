import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useCallback } from "react";

import { getAuction } from "@entities/auction/api/auctions-api";
import { auctionKeys } from "@entities/auction/api/query-keys";
import { formatMoney } from "@shared/lib/format";

import { getBidMeasurementLabel } from "../model/enum-meta";
import type { AuctionCardVm, PrimaryAction } from "../model/mappers";
import { AuctionStatusBadge } from "./AuctionStatusBadge.component";
import { AuctionTypeBadge } from "./AuctionTypeBadge.component";
import { CargoSummary } from "./CargoSummary.component";
import { RouteLine } from "./RouteLine.component";
import { TradingStatusBadge } from "./TradingStatusBadge.component";

const PRIMARY_ACTION_LABEL: Record<PrimaryAction, string> = {
  "set-bet": "Сделать ставку",
  "change-bet": "Изменить ставку",
  "view-bets": "Смотреть ставки",
  disabled: "Ставки закрыты",
};

interface AuctionCardProps {
  vm: AuctionCardVm;
}

export function AuctionCard({ vm }: AuctionCardProps) {
  const queryClient = useQueryClient();

  const handleIntent = useCallback(() => {
    void queryClient.prefetchQuery({
      queryKey: auctionKeys.detail(vm.auctionUuid),
      queryFn: () => getAuction(vm.auctionUuid),
      staleTime: 30_000,
    });
  }, [queryClient, vm.auctionUuid]);

  const measurement = getBidMeasurementLabel(vm.bidMeasurement);
  const priceSuffix = measurement ? ` / ${measurement}` : "";
  const toBet = `/auctions/${vm.auctionUuid}/bet`;
  const toBets = `/auctions/${vm.auctionUuid}/bets`;

  return (
    <article className="card auction-card" onMouseEnter={handleIntent} onFocus={handleIntent}>
      <div className="auction-card__header">
        <div>
          <Link
            className="auction-card__title"
            to="/auctions/$auctionUuid"
            params={{ auctionUuid: vm.auctionUuid }}
          >
            Заявка №{vm.cargoNum}
          </Link>
          <div className="auction-card__num">{vm.auctionUuid}</div>
        </div>
      </div>

      <div className="auction-card__badges">
        <AuctionTypeBadge type={vm.aucType} />
        <AuctionStatusBadge status={vm.auctionStatus} />
        {vm.userStatus !== "NotParticipating" ? (
          <TradingStatusBadge status={vm.userStatus} />
        ) : null}
      </div>

      <RouteLine
        loadCity={vm.loadCity}
        loadDate={vm.loadDate}
        unloadCity={vm.unloadCity}
        unloadDate={vm.unloadDate}
      />

      <CargoSummary
        name={vm.cargoName}
        weight={vm.cargoWeight}
        volume={vm.cargoVolume}
        bodyType={vm.bodyType}
        truckCount={vm.truckCount}
      />

      <div className="auction-card__footer">
        <div>
          <div className="price">
            {formatMoney(vm.currentPrice)}
            <span className="price price--sm price--muted">{priceSuffix}</span>
          </div>
          <div className="text-sm text-muted">
            {vm.hasMyBet && vm.myLastBet !== null
              ? `Моя ставка: ${formatMoney(vm.myLastBet)}`
              : "Ставок нет"}
          </div>
        </div>

        {vm.primaryAction === "disabled" ? (
          <button type="button" className="btn btn--secondary" disabled>
            {PRIMARY_ACTION_LABEL.disabled}
          </button>
        ) : vm.primaryAction === "view-bets" ? (
          <Link className="btn btn--secondary" to={toBets}>
            {PRIMARY_ACTION_LABEL["view-bets"]}
          </Link>
        ) : (
          <Link className="btn btn--primary" to={toBet}>
            {PRIMARY_ACTION_LABEL[vm.primaryAction]}
          </Link>
        )}
      </div>
    </article>
  );
}
