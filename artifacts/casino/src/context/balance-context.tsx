import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { apiGetBalance, apiSetBalance } from "@/lib/api";

const DEFAULT_BALANCE = 100000;
const SYNC_DEBOUNCE_MS = 1500;

interface BalanceContextValue {
  balance: number;
  setBalance: (v: number | ((prev: number) => number)) => void;
  addBalance: (amount: number) => void;
  deductBalance: (amount: number) => void;
  resetBalance: () => void;
}

const BalanceContext = createContext<BalanceContextValue | null>(null);

export function BalanceProvider({ username, initialBalance, children }: { username: string; initialBalance: number; children: React.ReactNode }) {
  const [balance, setBalanceState] = useState<number>(initialBalance ?? DEFAULT_BALANCE);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestBalanceRef = useRef<number>(balance);

  useEffect(() => {
    latestBalanceRef.current = balance;
  }, [balance]);

  useEffect(() => {
    apiGetBalance().then((b) => setBalanceState(b)).catch(() => {});
  }, [username]);

  function scheduleSync(newBalance: number) {
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      apiSetBalance(newBalance).catch(() => {});
    }, SYNC_DEBOUNCE_MS);
  }

  const setBalance = useCallback((newBalance: number | ((prev: number) => number)) => {
    setBalanceState((prev) => {
      const next = typeof newBalance === "function" ? newBalance(prev) : newBalance;
      scheduleSync(next);
      return next;
    });
  }, []);

  const addBalance = useCallback((amount: number) => setBalance((p) => p + amount), [setBalance]);
  const deductBalance = useCallback((amount: number) => setBalance((p) => Math.max(0, p - amount)), [setBalance]);
  const resetBalance = useCallback(() => setBalance(DEFAULT_BALANCE), [setBalance]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) {
        clearTimeout(syncTimerRef.current);
        apiSetBalance(latestBalanceRef.current).catch(() => {});
      }
    };
  }, []);

  return (
    <BalanceContext.Provider value={{ balance, setBalance, addBalance, deductBalance, resetBalance }}>
      {children}
    </BalanceContext.Provider>
  );
}

export function useBalanceContext() {
  const ctx = useContext(BalanceContext);
  if (!ctx) throw new Error("useBalanceContext must be used inside BalanceProvider");
  return ctx;
}
