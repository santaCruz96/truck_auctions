import { useEffect, useRef, useState } from "react";

import { cn } from "@shared/lib/cn";

interface DebouncedInputProps {
  value: string;
  onCommit: (value: string) => void;
  type?: "text" | "number";
  placeholder?: string;
  delay?: number;
  className?: string;
  id?: string;
  invalid?: boolean;
  list?: string;
}

export function DebouncedInput({
  value,
  onCommit,
  type = "text",
  placeholder,
  delay = 400,
  className,
  id,
  invalid,
  list,
}: DebouncedInputProps) {
  const [local, setLocal] = useState(value);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleChange = (next: string) => {
    setLocal(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onCommit(next), delay);
  };

  return (
    <input
      id={id}
      type={type}
      list={list}
      className={cn("input", invalid && "input--invalid", className)}
      value={local}
      placeholder={placeholder}
      onChange={(event) => handleChange(event.target.value)}
    />
  );
}
