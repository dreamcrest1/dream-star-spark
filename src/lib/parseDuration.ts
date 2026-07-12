// Runtime duration/plan-type parser mirroring the offline script used to
// generate src/data/products.ts. Used to enrich products loaded from the DB
// (which stores only the raw fields) and to compute expiry dates.

export type PlanType = 'subscription' | 'one-time-tool' | 'license-key';
export type DurationUnit = 'days' | 'months' | 'years';

export interface PlanMeta {
  durationValue: number | null;
  durationUnit: DurationUnit | null;
  planType: PlanType;
}

export function parsePlan(name: string, category?: string): PlanMeta {
  const n = (name || '').toLowerCase();

  if (/\b(lifetime|life\s*time|license|licence|life-time)\b/.test(n)) {
    return { durationValue: 99, durationUnit: 'years', planType: 'license-key' };
  }

  const yr = n.match(/(\d+)\s*(?:yr|year)s?\b/);
  if (yr) return { durationValue: Number(yr[1]), durationUnit: 'years', planType: 'subscription' };

  const mo = n.match(/(\d+)\s*(?:mo|month)s?\b/);
  if (mo) return { durationValue: Number(mo[1]), durationUnit: 'months', planType: 'subscription' };

  const dy = n.match(/(\d+)\s*days?\b/);
  if (dy) return { durationValue: Number(dy[1]), durationUnit: 'days', planType: 'subscription' };

  if (/\bunlimited\b/.test(n)) return { durationValue: 99, durationUnit: 'years', planType: 'license-key' };
  if (/\ball access pass\b/.test(n)) return { durationValue: 1, durationUnit: 'years', planType: 'subscription' };

  const c = (category || '').toLowerCase();
  if (/(ott|streaming)/.test(c)) return { durationValue: 1, durationUnit: 'months', planType: 'subscription' };
  if (/(ai tools|writing tools|seo|cloud services|lead generation|video editing)/.test(c)) {
    return { durationValue: 1, durationUnit: 'years', planType: 'subscription' };
  }

  return { durationValue: null, durationUnit: null, planType: 'one-time-tool' };
}

/** Compute an ISO expiry timestamp for a plan starting at `from`. */
export function computeExpiry(from: Date, value: number | null, unit: DurationUnit | null): string | null {
  if (!value || !unit) return null;
  const d = new Date(from);
  if (unit === 'days') d.setDate(d.getDate() + value);
  else if (unit === 'months') d.setMonth(d.getMonth() + value);
  else if (unit === 'years') d.setFullYear(d.getFullYear() + value);
  return d.toISOString();
}

/** Bucket for /my-orders and admin widget. */
export function subscriptionStatus(expiresAtIso: string | null): 'active' | 'expiring' | 'expired' | 'unknown' {
  if (!expiresAtIso) return 'unknown';
  const now = Date.now();
  const exp = new Date(expiresAtIso).getTime();
  if (Number.isNaN(exp)) return 'unknown';
  if (exp < now) return 'expired';
  const daysLeft = (exp - now) / (1000 * 60 * 60 * 24);
  if (daysLeft <= 7) return 'expiring';
  return 'active';
}

export function humanDuration(value: number | null, unit: DurationUnit | null): string {
  if (!value || !unit) return 'One-time';
  if (value >= 99) return 'Lifetime';
  return `${value} ${unit}${value === 1 ? unit === 'days' ? '' : '' : ''}`.replace(/s$/, value === 1 ? '' : 's');
}
