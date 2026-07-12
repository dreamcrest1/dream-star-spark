import { useEffect, useState, useCallback } from 'react';

/**
 * Client-side discount state. Backed by localStorage and kept in sync across
 * tabs (native `storage` event) and within the same tab (custom event).
 *
 * IMPORTANT: this is a UI convenience only. The server (`paypur-init`) is
 * the source of truth — it re-reads the discount from the `leads` table
 * keyed by phone number and re-computes the charged amount. Never trust
 * the client-side discount alone.
 */

export const DISCOUNT_KEY = 'dss_discount';
export const DISCOUNT_SEEN_KEY = 'dss_discount_seen';
export const DISCOUNT_EVENT = 'dss:discount-changed';

export interface Discount {
  code: string;
  phone: string;
  pct: number; // 0-100
}

const read = (): Discount | null => {
  try {
    const raw = localStorage.getItem(DISCOUNT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.code === 'string' &&
      typeof parsed.phone === 'string' &&
      typeof parsed.pct === 'number' &&
      parsed.pct > 0 &&
      parsed.pct <= 100
    ) {
      return parsed as Discount;
    }
    return null;
  } catch {
    return null;
  }
};

export const grantDiscount = (d: Discount) => {
  try {
    localStorage.setItem(DISCOUNT_KEY, JSON.stringify(d));
    localStorage.setItem(DISCOUNT_SEEN_KEY, '1');
    window.dispatchEvent(new CustomEvent(DISCOUNT_EVENT));
  } catch { /* ignore */ }
};

export const clearDiscount = () => {
  try {
    localStorage.removeItem(DISCOUNT_KEY);
    window.dispatchEvent(new CustomEvent(DISCOUNT_EVENT));
  } catch { /* ignore */ }
};

export function useDiscount() {
  const [discount, setDiscount] = useState<Discount | null>(() => read());

  useEffect(() => {
    const refresh = () => setDiscount(read());
    const onStorage = (e: StorageEvent) => {
      if (e.key === DISCOUNT_KEY || e.key === null) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener(DISCOUNT_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(DISCOUNT_EVENT, refresh);
    };
  }, []);

  const applyTo = useCallback(
    (amount: number) => {
      if (!discount || !(amount > 0)) return amount;
      const off = amount * (discount.pct / 100);
      // Round to 2 decimals, floor to keep discount attractive.
      return Math.max(0, Math.round((amount - off) * 100) / 100);
    },
    [discount],
  );

  const clear = useCallback(() => {
    clearDiscount();
    setDiscount(null);
  }, []);

  return { discount, applyTo, clear };
}
