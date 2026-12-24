"use client";

import { useLowPower } from "@/lib/hooks";

export function FuzzyText({ children, className = "" }: { children: string; className?: string }) {
  const lowPower = useLowPower();
  return <span className={`fuzzy-text ${lowPower ? "fuzzy-static" : ""} ${className}`}>{children}</span>;
}
