import { useNavigate, useParams } from "@tanstack/react-router";

import { useAuction, useAuctionBets } from "@entities/auction";
import { countParticipants, mapBetsToVm } from "@entities/bet";
import { formatDate, formatMoney } from "@shared/lib/format";
import { Badge } from "@shared/ui/badge";
import { EmptyState } from "@shared/ui/empty-state";
import { Skeleton } from "@shared/ui/skeleton";

import styles from "./auction-detail.module.css";

function BetsSkeleton() {
  return (
    <div className="card section">
      <div className="section__body">
        <Skeleton style={{ height: 40, width: "100%" }} />
        <Skeleton style={{ height: 40, width: "100%", marginTop: 8 }} />
        <Skeleton style={{ height: 40, width: "100%", marginTop: 8 }} />
      </div>
    </div>
  );
}

export function AuctionBetsSection() {
  const { auctionUuid } = useParams({ from: "/auctions/$auctionUuid" });
  const navigate = useNavigate();

  const { data: auction } = useAuction(auctionUuid);
  const { data, isPending, isError, error } = useAuctionBets(auctionUuid, true);

  if (isPending) {
    return <BetsSkeleton />;
  }

  if (isError) {
    return (
      <EmptyState
        title="Не удалось загрузить ставки"
        description={error instanceof Error ? error.message : undefined}
      />
    );
  }

  if (auction?.trading.hide_bets_history) {
    return (
      <EmptyState
        title="История ставок скрыта"
        description="Организатор закрыл просмотр ставок по этой заявке."
      />
    );
  }

  const bets = mapBetsToVm(data?.bets ?? []);
  const hidePlaces = auction?.trading.hide_places ?? false;
  const participants = countParticipants(data?.bets ?? []);

  if (bets.length === 0) {
    return (
      <EmptyState
        title="Ставок пока нет"
        description="Станьте первым участником торгов."
        action={
          auction?.trading.can_set_bet ? (
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                void navigate({
                  to: `/auctions/${auctionUuid}/bet`,
                });
              }}
            >
              Сделать ставку
            </button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div>
      <div className={styles.betsMeta}>
        <span>
          Всего ставок: <b>{bets.length}</b>
        </span>
        <span>
          Участников: <b>{participants}</b>
        </span>
      </div>

      <div className="card section">
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                {!hidePlaces ? <th>Место</th> : null}
                <th>Перевозчик</th>
                <th>Контакт</th>
                <th>Цена с НДС</th>
                <th>Без НДС</th>
                <th>Дата</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {bets.map((bet) => (
                <tr key={bet.id}>
                  {!hidePlaces ? (
                    <td>
                      {bet.place !== null ? (
                        <span className="text-mono">{bet.place}</span>
                      ) : (
                        "—"
                      )}
                    </td>
                  ) : null}
                  <td>
                    <div className={styles.betRow}>
                      <span className={styles.betRowName}>
                        {bet.carrierName}
                      </span>
                      {bet.carrierInn ? (
                        <span className={styles.betRowHint}>
                          ИНН {bet.carrierInn}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td>
                    <div className={styles.betRow}>
                      <span>{bet.contactName || "—"}</span>
                      {bet.contactPhone ? (
                        <span className={styles.betRowHint}>
                          {bet.contactPhone}
                        </span>
                      ) : null}
                    </div>
                  </td>
                  <td>
                    <div className={styles.betPrice}>
                      {formatMoney(bet.priceWithVat)}
                    </div>
                  </td>
                  <td>
                    <div className={styles.betPriceVat}>
                      {formatMoney(bet.priceNoVat)}
                    </div>
                  </td>
                  <td className="text-secondary">
                    {formatDate(bet.createdAt, { withTime: true })}
                  </td>
                  <td>
                    <div className={styles.betStatus}>
                      {bet.isWin ? (
                        <Badge tone="success">Победитель</Badge>
                      ) : null}
                      {bet.isMine ? <Badge tone="accent">Вы</Badge> : null}
                      {bet.isCounter ? (
                        <Badge tone="warning">Встречная</Badge>
                      ) : null}
                      {bet.isRejected || bet.cancelReason ? (
                        <Badge tone="danger">
                          {bet.cancelReason || "Отклонена"}
                        </Badge>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
