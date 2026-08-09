import { formatNumber } from "@shared/lib/format";

interface CargoSummaryProps {
  name: string;
  weight: number | null;
  volume: number | null;
  bodyType: string;
  truckCount: number | null;
}

export function CargoSummary({ name, weight, volume, bodyType, truckCount }: CargoSummaryProps) {
  const parts: string[] = [];
  if (weight !== null) parts.push(`${formatNumber(weight)} т`);
  if (volume !== null) parts.push(`${formatNumber(volume)} м³`);
  if (bodyType) parts.push(bodyType);
  if (truckCount !== null && truckCount > 1) parts.push(`${truckCount} ТС`);

  return (
    <div className="auction-card__cargo">
      <span className="text-bold">{name}</span>
      {parts.map((part) => (
        <span key={part}>{part}</span>
      ))}
    </div>
  );
}
