import type { ReactNode } from "react";

interface KeyValueProps {
  label: string;
  children?: ReactNode;
  value?: ReactNode;
}

export function KeyValue({ label, children, value }: KeyValueProps) {
  return (
    <div className="kv">
      <dt className="kv__label">{label}</dt>
      <dd className="kv__value">{children ?? value ?? "—"}</dd>
    </div>
  );
}
