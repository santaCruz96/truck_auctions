import { http, HttpResponse } from "msw";

import type {
  AuctionListRequest,
  BetListResponse,
  ValidationProblem,
} from "@shared/api/types";

import { auctionsDb, toAuctionListItem } from "./db/store";
import { validateBet } from "./lib/bet-engine";
import { problemDetail, validationProblem } from "./lib/errors";
import { filterAuctions } from "./lib/filter-auctions";

const problemJsonHeaders = {
  "Content-Type": "application/problem+json",
};

export const handlers = [
  http.post("/api/v1/auctions/list", async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as AuctionListRequest;
    const { items, meta } = filterAuctions(
      auctionsDb.list().map(toAuctionListItem),
      body,
    );
    return HttpResponse.json({ data: items, meta });
  }),

  http.get("/api/v1/auctions/:auctionUuid", ({ params }) => {
    const auctionUuid = String(params.auctionUuid);
    const record = auctionsDb.find(auctionUuid);
    if (!record) {
      return HttpResponse.json(
        problemDetail("resource_not_found", "Не найдено", "Заявка не найдена"),
        { status: 404, headers: problemJsonHeaders },
      );
    }
    return HttpResponse.json(record.show);
  }),

  http.get("/api/v1/auctions/:auctionUuid/bets", ({ params, request }) => {
    const auctionUuid = String(params.auctionUuid);
    const record = auctionsDb.find(auctionUuid);
    if (!record) {
      return HttpResponse.json(
        problemDetail("resource_not_found", "Не найдено", "Заявка не найдена"),
        { status: 404, headers: problemJsonHeaders },
      );
    }

    const url = new URL(request.url);
    const all = url.searchParams.get("all") === "true";
    const bets = all
      ? record.bets
      : record.bets.filter(
          (bet) =>
            !(bet.is_rejected || (bet.cancel_reason ?? "").trim().length > 0),
        );

    const body: BetListResponse = { bets };
    return HttpResponse.json(body);
  }),

  http.post("/api/v1/auctions/:auctionUuid/bets", async ({ params, request }) => {
    const auctionUuid = String(params.auctionUuid);
    const record = auctionsDb.find(auctionUuid);
    if (!record) {
      return HttpResponse.json(
        problemDetail("resource_not_found", "Не найдено", "Заявка не найдена"),
        { status: 404, headers: problemJsonHeaders },
      );
    }

    const body = (await request.json().catch(() => ({}))) as { price?: unknown };
    const errors = validateBet(record.show, body.price);
    if (errors.length > 0) {
      const problem: ValidationProblem = validationProblem(errors);
      return HttpResponse.json(problem, {
        status: 422,
        headers: problemJsonHeaders,
      });
    }

    auctionsDb.addBet(auctionUuid, body.price as number);
    return new HttpResponse(null, {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }),
];
