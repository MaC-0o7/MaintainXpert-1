"use client";

import { useLowPower } from "@/lib/hooks";
import type { ReactNode } from "react";

export function BorderGlow({ children, className = "" }: { children: ReactNode; className?: string }) {
  const lowPower = useLowPower();
  return <div className={`glow-card ${lowPower ? "glow-static" : ""} ${className}`}>{children}</div>;
}
