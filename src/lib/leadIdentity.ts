/**
 * Soft lead identity — a lightweight "remember this visitor" convenience layer.
 * This is NOT authentication: there is no OTP, password, or session tied to
 * the phone number. It exists purely to (a) prefill the checkout phone field
 * for returning visitors and (b) record marketing leads in the `leads` table.
 *
 * The real logged-in identity (Supabase Auth via `AuthContext`) takes
 * priority anywhere both exist.
 */
import { supabase } from '@/integrations/supabase/client';
import { getVisitorId } from '@/lib/trackClick';

export const LEAD_PHONE_KEY = 'dss_lead_phone';
export const LEAD_NAME_KEY = 'dss_lead_name';
export const LEAD_POPUP_SHOWN_KEY = 'dss_lead_popup_shown';
export const LEAD_POPUP_DISMISSED_AT_KEY = 'dss_lead_popup_dismissed_at';

/** 10-digit Indian mobile: starts 6-9, followed by 9 digits. */
export const isValidIndianPhone = (raw: string) => /^[6-9]\d{9}$/.test(raw);

export function readLeadIdentity(): { phone: string | null; name: string | null } {
  try {
    return {
      phone: localStorage.getItem(LEAD_PHONE_KEY),
      name: localStorage.getItem(LEAD_NAME_KEY),
    };
  } catch {
    return { phone: null, name: null };
  }
}

export function saveLeadIdentityLocal(phone: string, name?: string | null) {
  try {
    localStorage.setItem(LEAD_PHONE_KEY, phone);
    if (name) localStorage.setItem(LEAD_NAME_KEY, name);
    localStorage.setItem(LEAD_POPUP_SHOWN_KEY, '1');
  } catch {
    /* ignore */
  }
}

export function markPopupDismissed() {
  try {
    localStorage.setItem(LEAD_POPUP_DISMISSED_AT_KEY, String(Date.now()));
  } catch {
    /* ignore */
  }
}

/**
 * Decide whether the popup should be eligible to show for this visitor.
 * Suppressed permanently after a successful submit, and for 14 days after
 * an X-button dismiss.
 */
export function isPopupEligible(): boolean {
  try {
    if (localStorage.getItem(LEAD_PHONE_KEY)) return false;
    if (localStorage.getItem(LEAD_POPUP_SHOWN_KEY) === '1') return false;
    const dismissed = localStorage.getItem(LEAD_POPUP_DISMISSED_AT_KEY);
    if (dismissed) {
      const ms = Date.now() - Number(dismissed);
      const FOURTEEN_DAYS = 14 * 24 * 60 * 60 * 1000;
      if (Number.isFinite(ms) && ms < FOURTEEN_DAYS) return false;
    }
    return true;
  } catch {
    return true;
  }
}

/**
 * Upsert this phone into `leads`. Keyed by phone (unique). On conflict we
 * refresh `last_seen_at`, `visitor_id`, and `source_path` so we can see
 * where a returning lead re-engaged from.
 */
export async function upsertLead(input: {
  phone: string;
  name?: string | null;
  sourcePath?: string;
}) {
  const visitor_id = getVisitorId();
  const now = new Date().toISOString();
  return supabase.from('leads').upsert(
    {
      phone: input.phone,
      name: input.name || null,
      visitor_id,
      source_path: input.sourcePath || window.location.pathname,
      last_seen_at: now,
    },
    { onConflict: 'phone' },
  );
}
