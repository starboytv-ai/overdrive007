import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const DEFAULT_BALANCE = 100000;

export function balanceKey(username: string) {
  return `fakecasino_balance_${username}`;
}

interface BalanceContextValue {
  balance: number;
  setBalance: (v: number | ((prev: number) => number)) => void;
  addBalance: (amount: number) => void;
  deductBalance: (amount: number) => void;
  resetBalance: () => void;
}

const BalanceContext = createContext<BalanceContextValue | null>(null);

export function BalanceProvider({ username, children }: { username: string; children: React.ReactNode }) {
  const key = balanceKey(username);

  const [balance, setBalanceState] = useState<number>(() => {
    const stored = localStorage.getItem(key);
    if (stored !== null && !isNaN(Number(stored))) return Number(stored);
    return DEFAULT_BALANCE;
  });

  const setBalance = useCallback((newBalance: number | ((prev: number) => number)) => {
    setBalanceState((prev) => {
      const next = typeof newBalance === "function" ? newBalance(prev) : newBalance;
      localStorage.setItem(key, next.toString());
      setTimeout(() => window.dispatchEvent(new CustomEvent("balance_updated", { detail: { username } })), 0);
      return next;
    });
  }, [key, username]);

  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem(key);
      if (stored !== null && !isNaN(Number(stored))) setBalanceState(Number(stored));
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("balance_updated", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("balance_updated", handleStorageChange);
    };
  }, [key]);

  const addBalance = useCallback((amount: number) => setBalance((p) => p + amount), [setBalance]);
  const deductBalance = useCallback((amount: number) => setBalance((p) => Math.max(0, p - amount)), [setBalance]);
  const resetBalance = useCallback(() => setBalance(DEFAULT_BALANCE), [setBalance]);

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
