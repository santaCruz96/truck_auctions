import type { CSSProperties } from "react";

import { cn } from "@shared/lib/cn";

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return <span className={cn("skeleton", className)} style={style} aria-hidden="true" />;
}
