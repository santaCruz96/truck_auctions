import { Link, Outlet, useNavigate, useParams, useRouterState } from "@tanstack/react-router";

import {
  AuctionStatusBadge,
  AuctionTypeBadge,
  TradingStatusBadge,
  getBidMeasurementLabel,
  mapAuctionShowToDetailVm,
  useAuction,
} from "@entities/auction";
import { formatMoney } from "@shared/lib/format";
import { ErrorState } from "@shared/ui/error-state";
import { Skeleton } from "@shared/ui/skeleton";
import { SegmentedTabs, type TabItem } from "@shared/ui/tabs";

import styles from "./auction-detail.module.css";

function DetailSkeleton() {
  return (
    <section>
      <Skeleton style={{ height: 14, width: 140 }} />
      <div className={styles.titleRow}>
        <Skeleton style={{ height: 26, width: 220 }} />
      </div>
      <Skeleton style={{ height: 36, width: "100%", marginTop: 16 }} />
      <Skeleton style={{ height: 220, width: "100%", marginTop: 20 }} />
    </section>
  );
}

export function AuctionDetailLayout() {
  const { auctionUuid } = useParams({ from: "/auctions/$auctionUuid" });
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const { data, isPending, isError, error, refetch } = useAuction(auctionUuid);

  if (isPending) {
    return <DetailSkeleton />;
  }

  if (isError || !data) {
    return (
      <section>
        <Link to="/" className="btn btn--ghost btn--sm">
          ← К списку заявок
        </Link>
        <div className="mt-16">
          <ErrorState
            title="Не удалось загрузить заявку"
            message={
              error instanceof Error ? error.message : undefined
            }
            onRetry={() => {
              void refetch();
            }}
          />
        </div>
      </section>
    );
  }

  const detail = mapAuctionShowToDetailVm(data, auctionUuid);
  const basePath = `/auctions/${auctionUuid}`;
  const measurement = getBidMeasurementLabel(data.trading.bid_measurement_type);

  const tabs: TabItem[] = [
    { key: basePath, label: "Обзор" },
    {
      key: `${basePath}/bet`,
      label: detail.hasMyBet ? "Изменить ставку" : "Сделать ставку",
      disabled: !detail.canSetBet,
    },
    { key: `${basePath}/bets`, label: "Ставки" },
  ];

  return (
    <section>
      <div className={styles.header}>
        <Link to="/" className={`btn btn--ghost btn--sm ${styles.back}`}>
          ← К списку заявок
        </Link>

        <div className={styles.titleRow}>
          <h1 className={styles.title}>
            Заявка №{data.main.cargo_num ?? auctionUuid}
          </h1>
          <div className={styles.badges}>
            <AuctionTypeBadge type={detail.aucType} />
            <AuctionStatusBadge status={detail.auctionStatus} />
            {detail.userStatus !== "NotParticipating" ? (
              <TradingStatusBadge status={detail.userStatus} />
            ) : null}
          </div>
        </div>

        <div className={styles.priceRow}>
          <span className={styles.priceHero}>
            {formatMoney(data.trading.price?.current)}
          </span>
          {measurement ? (
            <span className={styles.priceHeroHint}>{measurement}</span>
          ) : null}
        </div>
      </div>

      <SegmentedTabs
        items={tabs}
        activeKey={pathname}
        onChange={(key) => {
          void navigate({ to: key });
        }}
        className={styles.tabs}
      />

      <Outlet />
    </section>
  );
}
