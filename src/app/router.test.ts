import { createMemoryHistory } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { router } from "./router";

const AUCTION_UUID = "3a05d045-0e67-4f85-b20a-de81d18bba7a";

async function matchedRouteIds(path: string): Promise<string[]> {
  router.update({
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await router.navigate({ to: path });
  return router.state.matches.map((match) => match.routeId);
}

describe("роутер", () => {
  it("разрешает корневой маршрут (список)", async () => {
    const ids = await matchedRouteIds("/");
    expect(ids).toContain("/");
  });

  it("разрешает маршрут детальной страницы", async () => {
    const ids = await matchedRouteIds(`/auctions/${AUCTION_UUID}`);
    expect(ids).toContain("/auctions/$auctionUuid");
    expect(ids).toContain("/auctions/$auctionUuid/");
  });

  it("разрешает маршрут ставки", async () => {
    const ids = await matchedRouteIds(`/auctions/${AUCTION_UUID}/bet`);
    expect(ids).toContain("/auctions/$auctionUuid/bet");
  });

  it("разрешает маршрут списка ставок", async () => {
    const ids = await matchedRouteIds(`/auctions/${AUCTION_UUID}/bets`);
    expect(ids).toContain("/auctions/$auctionUuid/bets");
  });

  it("извлекает auctionUuid из пути", async () => {
    await matchedRouteIds(`/auctions/${AUCTION_UUID}/bets`);
    const detailMatch = router.state.matches.find(
      (match) => match.routeId === "/auctions/$auctionUuid",
    );
    expect(detailMatch?.params.auctionUuid).toBe(AUCTION_UUID);
  });
});
