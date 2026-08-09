import { formatDate } from "@shared/lib/format";

interface RouteLineProps {
  loadCity: string;
  loadDate: string;
  unloadCity: string;
  unloadDate: string;
}

export function RouteLine({ loadCity, loadDate, unloadCity, unloadDate }: RouteLineProps) {
  return (
    <div className="auction-card__route">
      <div className="auction-card__route-point">
        <div className="auction-card__route-city">{loadCity}</div>
        <div className="auction-card__route-date">
          {loadDate ? formatDate(loadDate, { withTime: true }) : "—"}
        </div>
      </div>
      <span className="auction-card__route-arrow" aria-hidden="true">
        →
      </span>
      <div className="auction-card__route-point">
        <div className="auction-card__route-city">{unloadCity}</div>
        <div className="auction-card__route-date">
          {unloadDate ? formatDate(unloadDate, { withTime: true }) : "—"}
        </div>
      </div>
    </div>
  );
}
