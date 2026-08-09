import { cn } from "@shared/lib/cn";

export interface MultiToggleOption<T extends string = string> {
  value: T;
  label: string;
}

interface MultiToggleProps<T extends string = string> {
  options: MultiToggleOption<T>[];
  value: T[];
  onChange: (next: T[]) => void;
  ariaLabel?: string;
}

export function MultiToggle<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
}: MultiToggleProps<T>) {
  const toggle = (optionValue: T) => {
    const next = value.includes(optionValue)
      ? value.filter((item) => item !== optionValue)
      : [...value, optionValue];
    onChange(next);
  };

  return (
    <div className="chip-group" role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const active = value.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            className={cn("chip", active && "chip--active")}
            aria-pressed={active}
            onClick={() => toggle(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
