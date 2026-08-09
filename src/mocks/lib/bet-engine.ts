import type { AuctionShowResponse, AuctionType, BetItem } from "@shared/api/types";
import { CURRENT_USER } from "@shared/config/user";

export interface BetError {
  field: string;
  message: string;
  code: string;
}

const EPSILON = 1e-6;

const BETTABLE_STATUSES = new Set(["Planning", "Auction"]);

export function validateBet(show: AuctionShowResponse, price: unknown): BetError[] {
  const errors: BetError[] = [];

  if (typeof price !== "number" || !Number.isFinite(price)) {
    errors.push({
      field: "price",
      message: "Укажите цену ставки.",
      code: "required",
    });
    return errors;
  }

  if (price <= 0) {
    errors.push({
      field: "price",
      message: "Цена должна быть больше 0.",
      code: "positive",
    });
  }

  if (!show.trading.can_set_bet) {
    errors.push({
      field: "price",
      message: "Аукцион не принимает ставки.",
      code: "bet_not_allowed",
    });
  }

  if (!BETTABLE_STATUSES.has(show.trading.status ?? "Unknown")) {
    errors.push({
      field: "price",
      message: "Торги завершены.",
      code: "bet_closed",
    });
  }

  const settings = show.trading.price;
  const current = settings?.current ?? settings?.start ?? null;
  const { min, max, step, start } = settings ?? {};

  if (show.main.auc_type === "FixPrice") {
    if (start !== null && start !== undefined && Math.abs(price - start) > EPSILON) {
      errors.push({
        field: "price",
        message: `Цена фиксирована и должна быть равна ${start.toLocaleString("ru-RU")}.`,
        code: "fixed_price",
      });
    }
  } else if (show.main.auc_type === "Down") {
    if (current !== null && price >= current) {
      errors.push({
        field: "price",
        message: `Ставка должна быть ниже текущей цены (${current.toLocaleString("ru-RU")}).`,
        code: "below_current",
      });
    }
  } else if (show.main.auc_type === "Up") {
    if (current !== null && price <= current) {
      errors.push({
        field: "price",
        message: `Ставка должна быть выше текущей цены (${current.toLocaleString("ru-RU")}).`,
        code: "above_current",
      });
    }
  }

  if (min !== null && min !== undefined && price < min) {
    errors.push({
      field: "price",
      message: `Минимальная цена — ${min.toLocaleString("ru-RU")}.`,
      code: "min_value",
    });
  }

  if (max !== null && max !== undefined && price > max) {
    errors.push({
      field: "price",
      message: `Максимальная цена — ${max.toLocaleString("ru-RU")}.`,
      code: "max_value",
    });
  }

  if (
    step !== null &&
    step !== undefined &&
    step > 0 &&
    (min !== null || start !== null)
  ) {
    const base = min ?? start ?? 0;
    const remainder = (price - base) % step;
    if (Math.abs(remainder) > EPSILON && Math.abs(remainder - step) > EPSILON) {
      errors.push({
        field: "price",
        message: `Шаг ставки — ${step.toLocaleString("ru-RU")}.`,
        code: "step",
      });
    }
  }

  return errors;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function toNaiveIso(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

export function makeMyBet(auctionId: number, price: number, betId: number): BetItem {
  const priceNoVat = round2(price / 1.2);
  return {
    id: betId,
    created_at: toNaiveIso(new Date()),
    auction_id: auctionId,
    subscriber_id: CURRENT_USER.subscriberId,
    contact_name: CURRENT_USER.contactName,
    contact_phone: CURRENT_USER.contactPhone,
    price_with_vat: price,
    price_no_vat: priceNoVat,
    organization_id: CURRENT_USER.organizationId,
    organization_inn: CURRENT_USER.organizationInn,
    organization_name: CURRENT_USER.organizationName,
    transporter_comment: null,
    is_rejected: false,
    is_counter: false,
    place: 1,
    is_win: false,
    run_number: 0,
    cancel_reason: "",
    price_info: {
      price_with_vat: price,
      price_no_vat: priceNoVat,
      payment_type: "Безналичная с НДС",
      vat_rate: CURRENT_USER.vatRate,
    },
  };
}

export function recomputeBets(bets: BetItem[], aucType: AuctionType): BetItem[] {
  const direction = aucType === "Up" ? -1 : 1;
  const ranked = [...bets].sort((a, b) => {
    const aCancelled = a.is_rejected || (a.cancel_reason ?? "").trim().length > 0;
    const bCancelled = b.is_rejected || (b.cancel_reason ?? "").trim().length > 0;
    if (aCancelled !== bCancelled) return aCancelled ? 1 : -1;
    return ((a.price_with_vat ?? 0) - (b.price_with_vat ?? 0)) * direction;
  });

  let place = 0;
  return ranked.map((bet) => {
    const cancelled = bet.is_rejected || (bet.cancel_reason ?? "").trim().length > 0;
    place += cancelled ? 0 : 1;
    return { ...bet, place: cancelled ? null : place };
  });
}

export interface ApplyBetResult {
  show: AuctionShowResponse;
  bet: BetItem;
  betId: number;
}

export function applyBet(
  record: { show: AuctionShowResponse; bets: BetItem[] },
  price: number,
  nextBetId: () => number,
): ApplyBetResult {
  const { show } = record;
  const aucType = show.main.auc_type ?? "Unknown";
  const betId = nextBetId();

  const bet = makeMyBet(show.main.id ?? 0, price, betId);
  record.bets.push(bet);
  record.bets.splice(
    0,
    record.bets.length,
    ...recomputeBets(record.bets, aucType),
  );

  const { trading } = show;
  const priceNoVat = round2(price / 1.2);

  if (trading.price) {
    trading.price.current = price;
    trading.price.current_no_vat = priceNoVat;
  }

  trading.your = {
    bet: true,
    last_bet: price,
    last_bet_with_vat: price,
    win: aucType === "FixPrice",
  };

  if (aucType === "FixPrice") {
    trading.status_mobile = "Winner";
    trading.can_set_bet = false;
  } else if (aucType === "Request") {
    trading.status_mobile = "OnPending";
  } else {
    trading.status_mobile = "Leading";
  }

  return { show, bet, betId };
}
