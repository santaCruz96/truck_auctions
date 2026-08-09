import { zodValidator } from "@tanstack/zod-adapter";
import {
  createRoute,
  createRootRoute,
  createRouter,
} from "@tanstack/react-router";

import {
  auctionFiltersSchema,
  parseSearch,
  serializeSearchParams,
} from "@features/auction-filters";
import { RootLayout } from "@app/layouts/RootLayout.component";
import {
  AuctionBetSection,
  AuctionBetsSection,
  AuctionDetailLayout,
  AuctionOverviewSection,
} from "@pages/auction-detail";
import { AuctionListPage } from "@pages/auction-list";

const rootRoute = createRootRoute({
  component: RootLayout,
});

const auctionListRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: zodValidator(auctionFiltersSchema),
  component: AuctionListPage,
});

const auctionDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auctions/$auctionUuid",
  component: AuctionDetailLayout,
});

const auctionDetailIndexRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: "/",
  component: AuctionOverviewSection,
});

const auctionDetailBetRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: "bet",
  component: AuctionBetSection,
});

const auctionDetailBetsRoute = createRoute({
  getParentRoute: () => auctionDetailRoute,
  path: "bets",
  component: AuctionBetsSection,
});

const routeTree = rootRoute.addChildren([
  auctionListRoute,
  auctionDetailRoute.addChildren([
    auctionDetailIndexRoute,
    auctionDetailBetRoute,
    auctionDetailBetsRoute,
  ]),
]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  scrollRestoration: true,
  parseSearch,
  stringifySearch: serializeSearchParams,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
