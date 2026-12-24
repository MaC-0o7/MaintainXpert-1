"use client";

import { useCallback, useEffect, useState } from "react";
import { canAccess, type ModuleName, type PermissionAction, type Role } from "@/lib/data";

export function usePermission(role: Role | null) {
  return useCallback((module: ModuleName, action: PermissionAction = "view") => role ? canAccess(role, module, action) : false, [role]);
}

export function useLowPower() {
  const [lowPower, setLowPower] = useState(false);
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const connection = device.connection;
    setLowPower(reduced.matches || Boolean(connection?.saveData) || (device.deviceMemory ?? 8) <= 2);
    const update = () => setLowPower(reduced.matches || Boolean(connection?.saveData) || (device.deviceMemory ?? 8) <= 2);
    reduced.addEventListener("change", update);
    return () => reduced.removeEventListener("change", update);
  }, []);
  return lowPower;
}

export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(key);
      if (stored !== null) setValue(JSON.parse(stored) as T);
    } catch { setValue(initial); }
  }, [initial, key]);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ }
    }, 180);
    return () => window.clearTimeout(timer);
  }, [key, value]);
  return [value, setValue] as const;
}
