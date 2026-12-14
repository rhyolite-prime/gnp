import { createError, defineEventHandler, readBody } from 'h3';
import {
  CONTENT_ALERT_CHANNELS,
  CONTENT_ALERT_PRICE_GHS,
  PREMIUM_CONTENT_CATEGORIES,
  normalizeContentSelection,
} from '~/utils/contentCategories';

type ContentAlertRequest = {
  reference: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  categoryIds: string[];
  channels: string[];
  amountGhs: number;
  status: 'pending_payment';
  createdAt: string;
};

type ContentAlertsStore = {
  requests: Map<string, ContentAlertRequest>;
};

function getStore(): ContentAlertsStore {
  const g = globalThis as typeof globalThis & { __gnpContentAlertsStore?: ContentAlertsStore };
  if (!g.__gnpContentAlertsStore) {
    g.__gnpContentAlertsStore = { requests: new Map<string, ContentAlertRequest>() };
  }
  return g.__gnpContentAlertsStore;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function normalizePhone(phone: string) {
  return phone.replace(/[\s().-]/g, '');
}

export default defineEventHandler(async (event) => {
  const body = await readBody<any>(event).catch(() => ({}));

  const fullName = typeof body?.fullName === 'string' ? body.fullName.trim().replace(/\s+/g, ' ') : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phoneNumber = typeof body?.phoneNumber === 'string' ? normalizePhone(body.phoneNumber.trim()) : '';
  const categoryIds = normalizeContentSelection(body?.categoryIds).filter((id) =>
    PREMIUM_CONTENT_CATEGORIES.some((c) => c.id === id)
  );
  const allowedChannels = new Set<string>(CONTENT_ALERT_CHANNELS.map((c) => c.id));
  const rawChannels: unknown[] = Array.isArray(body?.channels) ? body.channels : [];
  const channels: string[] = [...new Set(rawChannels.filter((c): c is string => typeof c === 'string' && allowedChannels.has(c)))];

  if (fullName.length < 2 || fullName.length > 120) {
    throw createError({ statusCode: 400, statusMessage: 'Enter your full name (2–120 characters).' });
  }
  if (!isValidEmail(email) || email.length > 254) {
    throw createError({ statusCode: 400, statusMessage: 'Enter a valid email address.' });
  }
  if (!/^\+?[0-9]{7,15}$/.test(phoneNumber)) {
    throw createError({ statusCode: 400, statusMessage: 'Enter a valid phone number.' });
  }
  if (!categoryIds.length) {
    throw createError({ statusCode: 400, statusMessage: 'Select at least one premium content category.' });
  }
  if (!channels.length) {
    throw createError({ statusCode: 400, statusMessage: 'Select at least one notification channel.' });
  }

  const amountGhs = categoryIds.length * CONTENT_ALERT_PRICE_GHS;
  const reference = `CA-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

  const record: ContentAlertRequest = {
    reference,
    fullName,
    email,
    phoneNumber,
    categoryIds,
    channels,
    amountGhs,
    status: 'pending_payment',
    createdAt: new Date().toISOString(),
  };

  const store = getStore();
  store.requests.set(reference, record);

  return {
    success: true,
    message: 'Content alert subscription request received.',
    unAuthorizedRequest: false,
    error: null,
    result: {
      reference,
      amountGhs,
      status: record.status,
      categoryIds,
      channels,
    },
  };
});
