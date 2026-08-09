import type {
  AuctionShowOrganizer,
  AuctionShowResponse,
  AuctionShowTrading,
  AuctionStatus,
  AuctionType,
  BetItem,
  Contact,
  RoutePoint,
  TradingStatus,
} from "@shared/api/types";
import type { City } from "@entities/city/model/dictionary";

import type { AuctionRecord } from "./types";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function toNaiveIso(date: Date): string {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  );
}

export function hoursFromNow(hours: number): string {
  return toNaiveIso(new Date(Date.now() + hours * 3600 * 1000));
}

export function daysFromNow(days: number, hour = 9): string {
  const date = new Date(Date.now() + days * 24 * 3600 * 1000);
  date.setHours(hour, 0, 0, 0);
  return toNaiveIso(date);
}

const CITIES_GC_ID: Record<string, number> = {
  "Москва": 100,
  "Санкт-Петербург": 110,
  "Пермь": 59,
  "Екатеринбург": 120,
  "Новосибирск": 130,
  "Казань": 140,
  "Нижний Новгород": 150,
  "Самара": 160,
  "Уфа": 170,
  "Ростов-на-Дону": 180,
  "Краснодар": 190,
  "Челябинск": 200,
  "Владивосток": 210,
  "Хабаровск": 220,
  "Воронеж": 230,
};

const CITY_COORDS: Record<string, { lat: number; lon: number }> = {
  "Москва": { lat: 55.7558, lon: 37.6173 },
  "Санкт-Петербург": { lat: 59.9343, lon: 30.3351 },
  "Пермь": { lat: 58.01, lon: 56.2383 },
  "Екатеринбург": { lat: 56.8389, lon: 60.6057 },
  "Новосибирск": { lat: 55.0084, lon: 82.9357 },
  "Казань": { lat: 55.7963, lon: 49.1088 },
  "Нижний Новгород": { lat: 56.2965, lon: 43.9361 },
  "Самара": { lat: 53.1959, lon: 50.1002 },
  "Уфа": { lat: 54.7348, lon: 55.9579 },
  "Ростов-на-Дону": { lat: 47.2357, lon: 39.7015 },
  "Краснодар": { lat: 45.0355, lon: 38.9753 },
  "Челябинск": { lat: 55.1644, lon: 61.4368 },
  "Владивосток": { lat: 43.1155, lon: 131.8855 },
  "Хабаровск": { lat: 48.4802, lon: 135.0719 },
  "Воронеж": { lat: 51.6608, lon: 39.2003 },
};

const DEFAULT_ORGANIZER: AuctionShowOrganizer = {
  subscriber_id: 98,
  subscriber_code: "12345",
  infobase_code: "RU_Cargo_01",
  organization_name: "ЛИМ",
  organization_inn: "7703769184",
  organization_kpp: "770301001",
  organization_id: 340,
};

export interface RouteInput {
  city: City;
  address: string;
  date: string;
  cargoName?: string;
  weight?: string;
  volume?: string;
}

function makeRoutePoint(rowNum: number, route: RouteInput, opType: "Loading" | "Unloading"): RoutePoint {
  const coords = CITY_COORDS[route.city.name] ?? { lat: 55, lon: 40 };
  return {
    row_num: rowNum,
    op_type: opType,
    start_date: route.date,
    end_date: route.date,
    comment: null,
    contractor: "",
    contractor_inn: "",
    location: {
      city_name: route.city.name,
      city_full_name: `${route.city.name}, Россия`,
      city_gc_id: CITIES_GC_ID[route.city.name] ?? 1,
      loading_address: route.address,
      lon: coords.lon,
      lat: coords.lat,
    },
    cargo: {
      name: route.cargoName ?? "Мороженое",
      package_name: "",
      weight: route.weight ?? "1.000",
      volume: route.volume ?? "1.000",
      length: "0",
      width: "0",
      height: "0",
      oversized: false,
      package_amount: null,
    },
    contact: { name: "", phone: "" },
  };
}

interface BetSeed {
  price: number;
  organizationName?: string;
  organizationInn?: string;
  organizationId?: number;
  subscriberId?: number;
  contactName?: string;
  contactPhone?: string;
  isMine?: boolean;
  isRejected?: boolean;
  cancelReason?: string;
  isCounter?: boolean;
  isWin?: boolean;
  createdAtOffsetHours?: number;
}

function makeBet(seed: BetSeed): Partial<BetItem> {
  const isMine = seed.isMine ?? false;
  const organizationId = seed.organizationId ?? (isMine ? 14 : 500 + (seed.price % 97));
  const organizationName =
    seed.organizationName ?? (isMine ? "ООО Перевозчик" : "ООО Логистика");
  const organizationInn =
    seed.organizationInn ?? (isMine ? "9616244307" : "7701112223");
  const contactName = seed.contactName ?? (isMine ? "Иванов Иван" : "Петров Пётр");
  const contactPhone = seed.contactPhone ?? (isMine ? "+79001234567" : "+79112223344");
  return {
    subscriber_id: seed.subscriberId ?? (isMine ? 13 : 88),
    contact_name: contactName,
    contact_phone: contactPhone,
    price_with_vat: seed.price,
    price_no_vat: Math.round((seed.price / 1.2) * 100) / 100,
    organization_id: organizationId,
    organization_inn: organizationInn,
    organization_name: organizationName,
    transporter_comment: null,
    is_rejected: seed.isRejected ?? false,
    is_counter: seed.isCounter ?? false,
    place: null,
    is_win: seed.isWin ?? false,
    run_number: 0,
    cancel_reason: seed.cancelReason ?? "",
    price_info: {
      price_with_vat: seed.price,
      price_no_vat: Math.round((seed.price / 1.2) * 100) / 100,
      payment_type: "Безналичная с НДС",
      vat_rate: "20",
    },
    created_at: seed.createdAtOffsetHours
      ? hoursFromNow(-seed.createdAtOffsetHours)
      : hoursFromNow(-1),
  };
}

export interface AuctionSeed {
  auctionUuid: string;
  id: number;
  cargoNum: string;
  aucType: AuctionType;
  status: AuctionStatus;
  statusMobile?: TradingStatus;
  load: RouteInput;
  unload: RouteInput;
  distance?: number;
  cargoName?: string;
  weight?: string;
  volume?: string;
  bodyType?: string;
  truckCount?: number;
  tempFrom?: number | null;
  tempTo?: number | null;
  price?: Partial<AuctionShowResponse["trading"]["price"]>;
  canSetBet?: boolean;
  isBidder?: boolean;
  isAvailable?: boolean;
  isAccredited?: boolean;
  hasMyBet?: boolean;
  myBet?: number | null;
  hideBetsHistory?: boolean;
  hidePoints?: boolean;
  noViewCargoPrice?: boolean;
  hidePlaces?: boolean;
  allowCounterBets?: boolean;
  organizer?: Partial<AuctionShowOrganizer>;
  contacts?: Contact[];
  bets?: BetSeed[];
  startTime?: string;
  stopTime?: string;
}

function defaultPriceFor(aucType: AuctionType) {
  switch (aucType) {
    case "Up":
      return { start: 10000, current: 10000, min: 10000, max: 15000, step: 500 };
    case "FixPrice":
      return { start: 25000, current: 25000, min: 25000, max: 25000, step: null };
    case "Request":
      return { start: 28000, current: 28000, min: 20000, max: 35000, step: null };
    default:
      return {
        start: 30000,
        current: 30000,
        min: 20000,
        max: 30000,
        step: 500,
      };
  }
}

export function makeAuction(seed: AuctionSeed): AuctionRecord {
  const priceDefaults = defaultPriceFor(seed.aucType);
  const price = {
    ...priceDefaults,
    ...seed.price,
  };

  const isClosedStatus = !["Planning", "Auction", "DeterminateWinner"].includes(seed.status);
  const canSetBet = seed.canSetBet ?? !isClosedStatus;
  const isBidder = seed.isBidder ?? false;
  const hasMyBet = seed.hasMyBet ?? false;
  const myBet = seed.myBet ?? null;

  const trading: AuctionShowTrading = {
    status: seed.status,
    status_mobile: seed.statusMobile ?? "NotParticipating",
    start_time: seed.startTime ?? (isClosedStatus ? hoursFromNow(-30) : hoursFromNow(-1)),
    stop_time: seed.stopTime ?? (isClosedStatus ? hoursFromNow(-20) : hoursFromNow(2)),
    bid_measurement_type: "PerRoute",
    can_set_bet: canSetBet,
    allow_counter_bets: seed.allowCounterBets ?? true,
    hide_bets_history: seed.hideBetsHistory ?? false,
    hide_places: seed.hidePlaces ?? false,
    no_view_cargo_price: seed.noViewCargoPrice ?? false,
    hide_points_address_and_contacts: seed.hidePoints ?? false,
    is_bidder: isBidder,
    is_favorite: false,
    is_last_bet_with_vat: null,
    red_bet_with_vat: false,
    red_bet_no_vat: false,
    send_deal_before_load: false,
    chat_id: null,
    price,
    your: {
      bet: hasMyBet,
      last_bet: myBet,
      last_bet_with_vat: myBet,
      win: seed.statusMobile === "Winner",
    },
    settings: {
      prolong_after_bet: 10,
      winner_confirm: 1,
      winner_counter_mode: null,
      transmission_time_in: 24,
      coefficient: 10,
    },
  };

  const cargo = {
    price: "0",
    currency: 643,
    is_international: false,
    distance: seed.distance ?? 1500,
    truck_count: seed.truckCount ?? 1,
    body_type: seed.bodyType ?? "тентованный",
    temp_from: seed.tempFrom ?? null,
    temp_to: seed.tempTo ?? null,
    conics: null,
    belts: null,
    adr: null,
    coupling: null,
    air_pass: null,
    low_loader: null,
    additional_load: null,
    containered: false,
    container_type: null,
    container_size: null,
    loading_types: { side: true, top: false, rear: true, full: false },
    docs: { tir: false, cmr: true, t1: false, med: false },
    car: {
      type: "Тягач",
      weight: 20,
      volume: 82,
      width: 2.4,
      length: 13.6,
      height: 2.7,
    },
  };

  const show: AuctionShowResponse = {
    main: {
      id: seed.id,
      cargo_num: seed.cargoNum,
      cargo_date: daysFromNow(-7),
      order_uid: seed.auctionUuid,
      auc_type: seed.aucType,
      created_at: daysFromNow(-7),
    },
    organizer: { ...DEFAULT_ORGANIZER, ...seed.organizer },
    contacts: seed.contacts ?? [],
    cargo,
    trading,
    payment: {
      condition: "По оригиналам накладных (ТН, ТТН, CMR)",
      condition_predefined: "ПоОригиналамНаладных",
      form: "Безналичная с НДС",
      delay: 30,
      delay_type: "CalendarDays",
      currency_code: "643",
      prepay: "0",
    },
    assembly: { num: null, date: null },
    routes: [
      makeRoutePoint(1, seed.load, "Loading"),
      makeRoutePoint(2, seed.unload, "Unloading"),
    ],
    admitted_organizations: [],
    hide_bets_history: seed.hideBetsHistory ?? false,
  };

  const rawBets = (seed.bets ?? []).map((bet) => {
    const partial = makeBet(bet);
    const priceValue = partial.price_with_vat ?? 0;
    const isMine = bet.isMine ?? false;
    return {
      ...partial,
      id: isMine ? seed.id * 10 + 1 : seed.id * 10 + 2,
      auction_id: seed.id,
      place: null,
      created_at:
        partial.created_at ??
        hoursFromNow(-1),
      price_with_vat: priceValue,
    } as BetItem;
  });

  return {
    auctionUuid: seed.auctionUuid,
    show,
    bets: rawBets,
  };
}
