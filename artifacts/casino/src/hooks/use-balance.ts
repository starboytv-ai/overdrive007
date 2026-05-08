import { useState, useEffect, useCallback } from 'react';

const BALANCE_KEY = 'fakecasino_balance';
const DEFAULT_BALANCE = 100000;

export function useBalance() {
  const [balance, setBalanceState] = useState<number>(() => {
    const stored = localStorage.getItem(BALANCE_KEY);
    if (stored !== null && !isNaN(Number(stored))) {
      return Number(stored);
    }
    return DEFAULT_BALANCE;
  });

  // Sync to local storage and dispatch a custom event
  const setBalance = useCallback((newBalance: number | ((prev: number) => number)) => {
    setBalanceState((prev) => {
      const next = typeof newBalance === 'function' ? newBalance(prev) : newBalance;
      localStorage.setItem(BALANCE_KEY, next.toString());
      setTimeout(() => window.dispatchEvent(new Event('balance_updated')), 0);
      return next;
    });
  }, []);

  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem(BALANCE_KEY);
      if (stored !== null && !isNaN(Number(stored))) {
        setBalanceState(Number(stored));
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('balance_updated', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('balance_updated', handleStorageChange);
    };
  }, []);

  const addBalance = useCallback((amount: number) => {
    setBalance((prev) => prev + amount);
  }, [setBalance]);

  const deductBalance = useCallback((amount: number) => {
    setBalance((prev) => Math.max(0, prev - amount));
  }, [setBalance]);

  const resetBalance = useCallback(() => {
    setBalance(DEFAULT_BALANCE);
  }, [setBalance]);

  return { balance, setBalance, addBalance, deductBalance, resetBalance };
}
