import { useEffect, useState } from 'react';
import { readLeadIdentity, LEAD_PHONE_KEY, LEAD_NAME_KEY } from '@/lib/leadIdentity';

/**
 * Read the soft (localStorage) identity for prefilling checkout forms.
 * Stays in sync across tabs via the `storage` event.
 *
 * Not a replacement for `useAuth()` — real Supabase sessions win when both
 * exist. Callers should prefer auth-derived values first.
 */
export function useLeadIdentity() {
  const [identity, setIdentity] = useState(() => readLeadIdentity());

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === LEAD_PHONE_KEY || e.key === LEAD_NAME_KEY) {
        setIdentity(readLeadIdentity());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return identity;
}
