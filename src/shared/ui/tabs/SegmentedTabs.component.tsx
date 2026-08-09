import { cn } from "@shared/lib/cn";

export interface TabItem {
  key: string;
  label: string;
  count?: number;
  disabled?: boolean;
}

interface SegmentedTabsProps {
  items: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

export function SegmentedTabs({ items, activeKey, onChange, className }: SegmentedTabsProps) {
  return (
    <div className={cn("tabs", className)} role="tablist">
      {items.map((item) => {
        const active = item.key === activeKey;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={item.disabled}
            className={cn("tabs__item", active && "tabs__item--active")}
            onClick={() => onChange(item.key)}
          >
            {item.label}
            {item.count !== undefined ? (
              <span className="tabs__count">{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
