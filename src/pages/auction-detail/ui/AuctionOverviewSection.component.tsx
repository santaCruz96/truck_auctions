import { useParams } from "@tanstack/react-router";
import type { ReactNode } from "react";

import {
  getAuctionStatusLabel,
  mapAuctionShowToDetailVm,
  useAuction,
} from "@entities/auction";
import { cn } from "@shared/lib/cn";
import { formatDate, formatMoney, formatNumber } from "@shared/lib/format";
import { KeyValue } from "@shared/ui/key-value";

import styles from "./auction-detail.module.css";

const PAYMENT_DELAY_LABELS: Record<string, string> = {
  CalendarDays: "календарных дней",
  WorkDays: "рабочих дней",
  Unknown: "",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="card section">
      <div className="section__header">
        <h3 className="section__title">{title}</h3>
      </div>
      <div className="section__body">{children}</div>
    </div>
  );
}

export function AuctionOverviewSection() {
  const { auctionUuid } = useParams({ from: "/auctions/$auctionUuid" });
  const { data } = useAuction(auctionUuid);

  if (!data) return null;

  const detail = mapAuctionShowToDetailVm(data, auctionUuid);
  const { trading, payment, organizer, contacts, routes, cargo } = data;
  const { price } = trading;

  const loadingPoint = routes.find((point) => point.op_type === "Loading");
  const routeCargo = loadingPoint?.cargo;
  const delayLabel =
    payment.delay !== null && payment.delay !== undefined && payment.delay > 0
      ? `${payment.delay} ${PAYMENT_DELAY_LABELS[payment.delay_type ?? "Unknown"] ?? ""}`.trim()
      : null;
  const prepay =
    payment.prepay !== null &&
    payment.prepay !== undefined &&
    Number(payment.prepay) > 0
      ? `${payment.prepay}%`
      : null;

  return (
    <div className={styles.grid}>
      <div>
        <Section title="Маршрут">
          <div className="route-line">
            {routes.map((point, index) => {
              const isUnload = point.op_type === "Unloading";
              const isLast = index === routes.length - 1;
              return (
                <div className="route-line__item" key={point.row_num ?? index}>
                  <div className="route-line__rail">
                    <span
                      className={cn(
                        "route-line__dot",
                        isUnload && "route-line__dot--unload",
                      )}
                    />
                    {!isLast ? <span className="route-line__line" /> : null}
                  </div>
                  <div>
                    <div className="route-line__city">
                      {point.location?.city_name ?? "—"}
                    </div>
                    <div className="route-line__date">
                      {formatDate(point.start_date, { withTime: true })}
                    </div>
                    {!detail.hidePoints ? (
                      <div className="route-line__address">
                        {point.location?.loading_address ?? ""}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </Section>

        <div className="mt-16">
          <Section title="Груз">
            <dl>
              <KeyValue label="Наименование">
                {routeCargo?.name ?? "—"}
              </KeyValue>
              <KeyValue label="Вес">
                {routeCargo?.weight
                  ? `${formatNumber(Number(routeCargo.weight))} т`
                  : "—"}
              </KeyValue>
              <KeyValue label="Объём">
                {routeCargo?.volume
                  ? `${formatNumber(Number(routeCargo.volume))} м³`
                  : "—"}
              </KeyValue>
              <KeyValue label="Тип кузова">{cargo.body_type ?? "—"}</KeyValue>
              <KeyValue label="Транспорт">
                {cargo.truck_count
                  ? `${cargo.truck_count} ${cargo.truck_count > 1 ? "ТС" : "ТС"}`
                  : "—"}
              </KeyValue>
              {cargo.temp_from !== null &&
              cargo.temp_from !== undefined &&
              cargo.temp_to !== null &&
              cargo.temp_to !== undefined ? (
                <KeyValue label="Температура">
                  {`${cargo.temp_from}…${cargo.temp_to} °C`}
                </KeyValue>
              ) : null}
              {cargo.distance ? (
                <KeyValue label="Расстояние">
                  {formatNumber(cargo.distance)} км
                </KeyValue>
              ) : null}
            </dl>
          </Section>
        </div>
      </div>

      <div>
        <Section title="Торги">
          <dl>
            <KeyValue label="Статус">
              {getAuctionStatusLabel(trading.status ?? "Unknown")}
            </KeyValue>
            <KeyValue label="Текущая цена">
              {formatMoney(price?.current)}
            </KeyValue>
            {price?.start !== null && price?.start !== undefined ? (
              <KeyValue label="Начальная цена">
                {formatMoney(price.start)}
              </KeyValue>
            ) : null}
            {price?.available !== null && price?.available !== undefined ? (
              <KeyValue label="Доступная цена">
                {formatMoney(price.available)}
              </KeyValue>
            ) : null}
            {price?.min !== null && price?.min !== undefined ? (
              <KeyValue label="Минимум">{formatMoney(price.min)}</KeyValue>
            ) : null}
            {price?.max !== null && price?.max !== undefined ? (
              <KeyValue label="Максимум">{formatMoney(price.max)}</KeyValue>
            ) : null}
            {price?.step !== null && price?.step !== undefined ? (
              <KeyValue label="Шаг ставки">
                {formatMoney(price.step)}
              </KeyValue>
            ) : null}
            {price?.price_per_km !== null &&
            price?.price_per_km !== undefined ? (
              <KeyValue label="Цена за км">
                {formatMoney(price.price_per_km)}
              </KeyValue>
            ) : null}
            <KeyValue label="Окончание торгов">
              {formatDate(trading.stop_time, { withTime: true })}
            </KeyValue>
          </dl>
        </Section>

        <div className="mt-16">
          <Section title="Оплата">
            <dl>
              <KeyValue label="Форма">{payment.form ?? "—"}</KeyValue>
              <KeyValue label="Условия">
                {payment.condition ?? "—"}
              </KeyValue>
              <KeyValue label="Отсрочка">{delayLabel ?? "—"}</KeyValue>
              <KeyValue label="Предоплата">{prepay ?? "—"}</KeyValue>
            </dl>
          </Section>
        </div>

        <div className="mt-16">
          <Section title="Организатор">
            <dl>
              <KeyValue label="Организация">
                {organizer.organization_name ?? "—"}
              </KeyValue>
              <KeyValue label="ИНН">
                {organizer.organization_inn ?? "—"}
              </KeyValue>
              <KeyValue label="КПП">
                {organizer.organization_kpp ?? "—"}
              </KeyValue>
            </dl>
            {contacts.length > 0 ? (
              <div className={styles.contacts}>
                {contacts.map((contact, index) => (
                  <div className={styles.contact} key={contact.uid ?? index}>
                    <span className={styles.contactName}>
                      {contact.name ?? "—"}
                    </span>
                    <span className={styles.contactPhone}>
                      {contact.phone ?? contact.email ?? ""}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </Section>
        </div>
      </div>
    </div>
  );
}
