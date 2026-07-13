// Admin auth: real Supabase authentication + `admin` role in `user_roles`.
// The old hardcoded client-side password is removed because it did not create a
// Supabase session, so admin-only RLS (has_role(auth.uid(), 'admin')) blocked
// every admin read/write (Analytics/Orders/Leads empty, edits silently failed).

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Session } from '@supabase/supabase-js';

export interface AdminSessionState {
  loading: boolean;
  session: Session | null;
  isAdmin: boolean;
}

async function checkIsAdmin(userId: string | undefined | null): Promise<boolean> {
  if (!userId) return false;
  const { data, error } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', userId)
    .eq('role', 'admin')
    .maybeSingle();
  if (error) return false;
  return !!data;
}

/**
 * Reactive admin session hook. Subscribes to Supabase auth state changes so
 * sign-in / sign-out from any tab flips the admin gate immediately.
 */
export function useAdminSession(): AdminSessionState & { refresh: () => Promise<void> } {
  const [state, setState] = useState<AdminSessionState>({
    loading: true,
    session: null,
    isAdmin: false,
  });

  const evaluate = useCallback(async (session: Session | null) => {
    const admin = await checkIsAdmin(session?.user?.id);
    setState({ loading: false, session, isAdmin: admin });
  }, []);

  const refresh = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    await evaluate(data.session ?? null);
  }, [evaluate]);

  useEffect(() => {
    let cancelled = false;

    // IMPORTANT: subscribe FIRST, then fetch existing session, so we never
    // race and lose an auth event.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (cancelled) return;
      // Defer the admin check so we don't block the callback.
      setTimeout(() => { if (!cancelled) evaluate(session); }, 0);
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!cancelled) evaluate(data.session ?? null);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [evaluate]);

  return { ...state, refresh };
}

/**
 * Attempt to promote the current user to admin (only succeeds if no admin
 * exists yet). Returns whether the caller is now an admin.
 */
export async function promoteFirstAdmin(): Promise<boolean> {
  const { data, error } = await supabase.rpc('promote_first_admin');
  if (error) return false;
  return !!data;
}

export async function adminSignOut() {
  await supabase.auth.signOut();
}
