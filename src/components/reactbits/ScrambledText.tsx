"use client";

import { useLowPower } from "@/lib/hooks";
export function ScrambledText({ children }: { children: string }) {
  const lowPower = useLowPower();
  return <span className={lowPower ? "" : "scrambled-text"}>{children}</span>;
}
