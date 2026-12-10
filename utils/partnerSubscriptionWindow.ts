import dayjs from 'dayjs';
import type { CommercialPartner, PartnerSubscriptionGrantMode } from '~/models';

/**
 * Helpers for the "Add Subscriber" flow on the partner dashboard.
 *
 * A partner admin can grant a new subscriber either:
 *  1. the partner account's **full** subscription window (start → end), or
 *  2. a **custom duration** that must fall *inside* that window.
 *
 * Everything here is pure so the modal can preview the exact dates before saving.
 */

export type PartnerSubscriptionDurationUnit = 'days' | 'weeks' | 'months';

export const PARTNER_DURATION_UNITS: { value: PartnerSubscriptionDurationUnit; label: string }[] = [
  { value: 'days', label: 'Days' },
  { value: 'weeks', label: 'Weeks' },
  { value: 'months', label: 'Months' },
];

export interface PartnerSubscriptionWindow {
  /** `YYYY-MM-DD` — start of the partner account's own subscription */
  startDate: string | null;
  /** `YYYY-MM-DD` — expiry of the partner account's own subscription */
  endDate: string | null;
  billingCycle: string | null;
  planName: string | null;
  /**
   * True when the API did not return explicit subscription dates and the window had to be
   * derived from the partner's billing cycle + account creation date.
   */
  isEstimated: boolean;
}

export interface SubscriberGrantPreview {
  mode: PartnerSubscriptionGrantMode;
  /** First day the subscriber can sign in — never earlier than today. */
  startDate: string | null;
  endDate: string | null;
  /**
   * For `full` mode, the partner's own subscription start date that the subscriber inherits from.
   * `null` for custom durations (those always start today).
   */
  inheritedFrom: string | null;
  durationInDays: number;
  /** Percentage of the partner's *remaining* subscription time the grant covers (0 - 100). */
  shareOfPartnerPeriod: number;
  /** Partner subscription days still remaining from today (0 when expired). */
  partnerDaysRemaining: number;
  /** True when the partner account itself has no active period left. */
  partnerExpired: boolean;
  isWithinPartnerPeriod: boolean;
  errors: string[];
  isValid: boolean;
}

const ISO = 'YYYY-MM-DD';

const toIso = (value?: string | null): string | null => {
  if (!value) return null;
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed.format(ISO) : null;
};

const cycleToMonths = (cycle?: string | null): { months?: number; days?: number } => {
  const normalized = (cycle || '').toLowerCase().trim();

  if (!normalized) return {};
  if (normalized.includes('week')) return { days: 7 };
  if (normalized.includes('day')) return { days: 1 };
  if (normalized.includes('month') && normalized.includes('3')) return { months: 3 };
  if (normalized.includes('month') && normalized.includes('6')) return { months: 6 };
  if (normalized.includes('month')) return { months: 1 };
  if (normalized.includes('quarter')) return { months: 3 };
  if (normalized.includes('half')) return { months: 6 };
  if (normalized.includes('year') || normalized.includes('annual')) return { months: 12 };

  return {};
};

const addCycle = (date: dayjs.Dayjs, cycle?: string | null): dayjs.Dayjs => {
  const { months, days } = cycleToMonths(cycle);
  if (months) return date.add(months, 'month');
  if (days) return date.add(days, 'day');
  // Default to an annual partner subscription when the cycle is unknown.
  return date.add(12, 'month');
};

/**
 * Resolves the partner account's own subscription window.
 * Uses explicit dates from the API when present, otherwise derives an estimated window
 * from the partner's billing cycle and account start date.
 */
export const resolvePartnerSubscriptionWindow = (
  partner: Partial<CommercialPartner> | null | undefined
): PartnerSubscriptionWindow => {
  const apiStart = toIso(partner?.subscriptionStartDate);
  const apiEnd = toIso(partner?.subscriptionEndDate);

  if (apiStart && apiEnd) {
    return {
      startDate: apiStart,
      endDate: apiEnd,
      billingCycle: partner?.defaultBillingCycle || null,
      planName: partner?.defaultSubscriptionPlanName || null,
      isEstimated: false,
    };
  }

  const anchor = dayjs(apiStart || partner?.createdAt || new Date());
  const start = anchor.isValid() ? anchor.format(ISO) : null;
  const end = apiEnd || (anchor.isValid() ? addCycle(anchor, partner?.defaultBillingCycle).format(ISO) : null);

  return {
    startDate: apiStart || start,
    endDate: end,
    billingCycle: partner?.defaultBillingCycle || null,
    planName: partner?.defaultSubscriptionPlanName || null,
    isEstimated: Boolean(start && end),
  };
};

export const durationInDays = (
  value: number | string | null | undefined,
  unit: PartnerSubscriptionDurationUnit
): number => {
  const amount = Number(value);
  if (!amount || Number.isNaN(amount) || amount <= 0) return 0;

  switch (unit) {
    case 'weeks':
      return Math.round(amount * 7);
    case 'months':
      return Math.round(amount * 30);
    case 'days':
    default:
      return Math.round(amount);
  }
};

export const formatPartnerDate = (date?: string | null, fallback = '—'): string => {
  if (!date) return fallback;
  const parsed = dayjs(date);
  return parsed.isValid() ? parsed.format('DD MMM YYYY') : fallback;
};

export const partnerWindowDurationInDays = (window: PartnerSubscriptionWindow): number => {
  if (!window.startDate || !window.endDate) return 0;
  const diff = dayjs(window.endDate).diff(dayjs(window.startDate), 'day');
  return diff > 0 ? diff : 0;
};

export const remainingPartnerDays = (window: PartnerSubscriptionWindow): number => {
  if (!window.endDate) return 0;
  const diff = dayjs(window.endDate).diff(dayjs().startOf('day'), 'day');
  return diff > 0 ? diff : 0;
};

interface BuildGrantPreviewArgs {
  mode: PartnerSubscriptionGrantMode;
  partnerWindow: PartnerSubscriptionWindow;
  durationValue?: number | string | null;
  durationUnit?: PartnerSubscriptionDurationUnit;
}

/**
 * Builds the preview (and validation result) for the grant the partner admin is about to save.
 */
export const buildSubscriberGrantPreview = ({
  mode,
  partnerWindow,
  durationValue,
  durationUnit = 'days',
}: BuildGrantPreviewArgs): SubscriberGrantPreview => {
  const errors: string[] = [];
  const daysRemaining = remainingPartnerDays(partnerWindow);
  const partnerExpired = !partnerWindow.endDate || daysRemaining <= 0;

  const empty: SubscriberGrantPreview = {
    mode,
    startDate: null,
    endDate: null,
    inheritedFrom: null,
    durationInDays: 0,
    shareOfPartnerPeriod: 0,
    partnerDaysRemaining: daysRemaining,
    partnerExpired,
    isWithinPartnerPeriod: false,
    errors,
    isValid: false,
  };

  if (!partnerWindow.startDate || !partnerWindow.endDate) {
    errors.push('Your partner subscription dates are unavailable, so a subscriber window cannot be calculated.');
    return empty;
  }

  if (partnerExpired) {
    errors.push(`Your partner subscription expired on ${formatPartnerDate(partnerWindow.endDate)}. Renew it before adding subscribers with subscription access.`);
    return empty;
  }

  // Access never starts before the partner's own subscription begins, and never in the past.
  const today = dayjs().startOf('day');
  const partnerStart = dayjs(partnerWindow.startDate).startOf('day');
  const partnerEnd = dayjs(partnerWindow.endDate).startOf('day');
  const grantStart = today.isAfter(partnerStart) ? today : partnerStart;

  if (mode === 'full') {
    // Inherit the partner account's own window: it runs from the partner's subscription start
    // through to its expiry, but access for a brand-new subscriber can only begin today.
    const startDate = grantStart.format(ISO);
    const endDate = partnerEnd.format(ISO);
    const days = Math.max(partnerEnd.diff(grantStart, 'day'), 0);

    return {
      ...empty,
      startDate,
      endDate,
      inheritedFrom: partnerStart.format(ISO),
      durationInDays: days,
      shareOfPartnerPeriod: 100,
      isWithinPartnerPeriod: days > 0,
      isValid: days > 0,
      errors: days > 0 ? [] : ['Your partner subscription period has no time left, so it cannot be inherited.'],
    };
  }

  // ── Custom duration mode ────────────────────────────────────────────────────
  const requestedDays = durationInDays(durationValue, durationUnit);
  const availableDays = partnerEnd.diff(grantStart, 'day');

  if (!requestedDays) {
    errors.push('Enter how long this subscriber should have access.');
  } else if (requestedDays > availableDays) {
    errors.push(
      `That duration (${requestedDays} day${requestedDays === 1 ? '' : 's'}) exceeds the ${availableDays} day${availableDays === 1 ? '' : 's'} left on your partner subscription.`
    );
  }

  const hasError = errors.length > 0;
  const grantedDays = hasError ? 0 : requestedDays;
  const startDate = grantStart.format(ISO);
  const endDate = grantedDays > 0 ? grantStart.add(grantedDays, 'day').format(ISO) : null;

  return {
    ...empty,
    startDate,
    endDate,
    durationInDays: grantedDays,
    shareOfPartnerPeriod: availableDays > 0 ? Math.min(Math.round((grantedDays / availableDays) * 100), 100) : 0,
    isWithinPartnerPeriod: Boolean(endDate) && !dayjs(endDate).isAfter(partnerEnd),
    isValid: !hasError && Boolean(endDate),
    errors,
  };
};
