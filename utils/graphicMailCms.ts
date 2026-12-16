import { normalizeContentSelection, PREMIUM_CONTENT_CATEGORIES } from './contentCategories.ts';

export type GraphicMailCmsStatus = 'draft' | 'scheduled' | 'published' | 'archived';
export type PremiumMailCategoryId = (typeof PREMIUM_CONTENT_CATEGORIES)[number]['id'];

export interface GraphicMailCmsMessage {
  id: string;
  subject: string;
  preview: string;
  bodyText: string;
  categoryIds: PremiumMailCategoryId[];
  sourceName: string;
  sourceUrl: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  status: GraphicMailCmsStatus;
  createdAt: string;
  updatedAt: string;
}

export interface GraphicMailCmsPayload {
  subject?: unknown;
  preview?: unknown;
  bodyText?: unknown;
  categoryIds?: unknown;
  sourceName?: unknown;
  sourceUrl?: unknown;
  scheduledAt?: unknown;
  status?: unknown;
}

const VALID_STATUSES = new Set<GraphicMailCmsStatus>(['draft', 'scheduled', 'published', 'archived']);
const PREMIUM_IDS = new Set<string>(PREMIUM_CONTENT_CATEGORIES.map(category => category.id));

function text(value: unknown, limit: number): string {
  return typeof value === 'string'
    ? value.replace(/\r\n/g, '\n').trim().slice(0, limit)
    : '';
}

export function validateGraphicMailCmsPayload(
  input: GraphicMailCmsPayload,
  existing?: GraphicMailCmsMessage,
): { errors: string[]; data?: Omit<GraphicMailCmsMessage, 'id' | 'createdAt' | 'updatedAt'> } {
  const errors: string[] = [];
  const subject = text(input.subject ?? existing?.subject, 200);
  const bodyText = text(input.bodyText ?? existing?.bodyText, 30000);
  const previewInput = text(input.preview ?? existing?.preview, 400);
  const preview = previewInput || bodyText.replace(/\s+/g, ' ').slice(0, 220);
  const rawCategories = input.categoryIds ?? existing?.categoryIds ?? [];
  const categoryIds = normalizeContentSelection(rawCategories)
    .filter((id): id is PremiumMailCategoryId => PREMIUM_IDS.has(id));
  const sourceName = text(input.sourceName ?? existing?.sourceName, 160);
  const rawUrl = text(input.sourceUrl ?? existing?.sourceUrl, 1000);
  const statusValue = input.status ?? existing?.status ?? 'draft';
  const status = typeof statusValue === 'string' && VALID_STATUSES.has(statusValue as GraphicMailCmsStatus)
    ? statusValue as GraphicMailCmsStatus
    : 'draft';
  const rawScheduledAt = input.scheduledAt ?? existing?.scheduledAt ?? null;
  const parsedScheduledAt = typeof rawScheduledAt === 'string' && rawScheduledAt.trim()
    ? new Date(rawScheduledAt)
    : null;
  const scheduledAt = parsedScheduledAt && !Number.isNaN(parsedScheduledAt.getTime())
    ? parsedScheduledAt.toISOString()
    : null;

  if (!subject) errors.push('Add a subject line.');
  if (!bodyText) errors.push('Add the full notice details.');
  if (!categoryIds.length) errors.push('Select at least one premium category.');
  if (statusValue !== undefined && !VALID_STATUSES.has(statusValue as GraphicMailCmsStatus)) {
    errors.push('Choose a valid content status.');
  }
  if (rawScheduledAt && !scheduledAt) errors.push('Enter a valid scheduled date and time.');
  if (status === 'scheduled' && !scheduledAt) errors.push('Choose a date and time to schedule this notice.');
  if (status === 'scheduled' && scheduledAt && new Date(scheduledAt).getTime() <= Date.now()) {
    errors.push('The scheduled time must be in the future.');
  }

  let sourceUrl = '';
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') sourceUrl = parsed.href;
      else errors.push('Source link must use HTTP or HTTPS.');
    } catch {
      errors.push('Enter a valid source link.');
    }
  }

  if (errors.length) return { errors };
  const existingPublishedAt = existing?.publishedAt || null;
  const publishedAt = status === 'published' ? existingPublishedAt || new Date().toISOString() : null;
  return {
    errors,
    data: {
      subject,
      preview,
      bodyText,
      categoryIds,
      sourceName,
      sourceUrl,
      scheduledAt: status === 'scheduled' ? scheduledAt : null,
      publishedAt,
      status,
    },
  };
}
