import { normalizeContentSelection, PREMIUM_CONTENT_CATEGORIES } from './contentCategories.ts';

export type GraphicMailCmsStatus = 'draft' | 'scheduled' | 'published' | 'archived';
export type GraphicMailContentType = 'text' | 'pdf' | 'image' | 'newspaper';
export type PremiumMailCategoryId = (typeof PREMIUM_CONTENT_CATEGORIES)[number]['id'];
export const GRAPHIC_MAIL_MAX_ASSET_BYTES = 20 * 1024 * 1024;

export interface GraphicMailCmsMessage {
  id: string;
  subject: string;
  preview: string;
  bodyText: string;
  contentType: GraphicMailContentType;
  assetUrl: string;
  assetName: string;
  assetMimeType: string;
  assetSize: number;
  editionId: string;
  editionUniqueId: string;
  editionTitle: string;
  publicationName: string;
  publicationDate: string;
  pageNumbers: number[];
  notes: string;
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
  contentType?: unknown;
  assetUrl?: unknown;
  assetName?: unknown;
  assetMimeType?: unknown;
  assetSize?: unknown;
  editionId?: unknown;
  editionUniqueId?: unknown;
  editionTitle?: unknown;
  publicationName?: unknown;
  publicationDate?: unknown;
  pageNumbers?: unknown;
  notes?: unknown;
  categoryIds?: unknown;
  sourceName?: unknown;
  sourceUrl?: unknown;
  scheduledAt?: unknown;
  status?: unknown;
}

const VALID_STATUSES = new Set<GraphicMailCmsStatus>(['draft', 'scheduled', 'published', 'archived']);
const VALID_CONTENT_TYPES = new Set<GraphicMailContentType>(['text', 'pdf', 'image', 'newspaper']);
const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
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
  const rawContentType = input.contentType ?? existing?.contentType ?? 'text';
  const contentType = typeof rawContentType === 'string' && VALID_CONTENT_TYPES.has(rawContentType as GraphicMailContentType)
    ? rawContentType as GraphicMailContentType
    : 'text';
  const previewInput = text(input.preview ?? existing?.preview, 400);
  const preview = previewInput || text(input.notes ?? existing?.notes, 8000).replace(/\s+/g, ' ').slice(0, 220) || bodyText.replace(/\s+/g, ' ').slice(0, 220) || subject;
  const rawCategories = input.categoryIds ?? existing?.categoryIds ?? [];
  const categoryIds = normalizeContentSelection(rawCategories)
    .filter((id): id is PremiumMailCategoryId => PREMIUM_IDS.has(id));
  const sourceName = text(input.sourceName ?? existing?.sourceName, 160);
  const rawUrl = text(input.sourceUrl ?? existing?.sourceUrl, 1000);
  const assetUrl = text(input.assetUrl ?? existing?.assetUrl, 500);
  const assetName = text(input.assetName ?? existing?.assetName, 255);
  const assetMimeType = text(input.assetMimeType ?? existing?.assetMimeType, 100).toLowerCase();
  const assetSizeRaw = input.assetSize ?? existing?.assetSize ?? 0;
  const assetSize = Number.isFinite(Number(assetSizeRaw)) ? Math.max(0, Math.floor(Number(assetSizeRaw))) : 0;
  const editionId = text(input.editionId ?? existing?.editionId, 160);
  const editionUniqueId = text(input.editionUniqueId ?? existing?.editionUniqueId, 160);
  const editionTitle = text(input.editionTitle ?? existing?.editionTitle, 240);
  const publicationName = text(input.publicationName ?? existing?.publicationName, 160);
  const publicationDate = text(input.publicationDate ?? existing?.publicationDate, 40);
  const notes = text(input.notes ?? existing?.notes, 8000);
  const rawPageNumbers = input.pageNumbers ?? existing?.pageNumbers ?? [];
  const pageNumbers = Array.isArray(rawPageNumbers)
    ? [...new Set(rawPageNumbers.map(Number).filter(value => Number.isInteger(value) && value > 0 && value <= 1000))].sort((a, b) => a - b)
    : [];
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
  if (!bodyText && contentType === 'text') errors.push('Add the full notice details.');
  if (!categoryIds.length) errors.push('Select at least one premium category.');
  if (statusValue !== undefined && !VALID_STATUSES.has(statusValue as GraphicMailCmsStatus)) {
    errors.push('Choose a valid content status.');
  }
  if (rawContentType !== undefined && !VALID_CONTENT_TYPES.has(rawContentType as GraphicMailContentType)) {
    errors.push('Choose a valid content type.');
  }
  if (contentType === 'pdf' || contentType === 'image') {
    if (!assetUrl.startsWith('/api/v1/cms/premium-content/assets/')) errors.push('Upload a PDF or image for this content type.');
    if (!assetName || !assetSize) errors.push('Uploaded asset details are missing. Please upload the file again.');
    if (assetSize > GRAPHIC_MAIL_MAX_ASSET_BYTES) errors.push('The uploaded file exceeds the 20 MB limit.');
    if (contentType === 'pdf' && assetMimeType !== 'application/pdf') errors.push('Upload a PDF document.');
    if (contentType === 'image' && !IMAGE_MIME_TYPES.has(assetMimeType)) errors.push('Upload a JPEG, PNG, or WebP image.');
  }
  if (contentType === 'newspaper') {
    if (!editionId || !editionUniqueId) errors.push('Select a newspaper edition.');
    if (!editionTitle || !publicationName) errors.push('The selected newspaper edition is missing publication details.');
    if (!pageNumbers.length) errors.push('Select at least one page in the newspaper edition.');
    if (Array.isArray(rawPageNumbers) && rawPageNumbers.length !== pageNumbers.length) errors.push('Enter valid, unique page numbers from 1 to 1000.');
    if (pageNumbers.length > 200) errors.push('Select no more than 200 pages for one premium content item.');
    if (!notes) errors.push('Add notes to guide the reader.');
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
      bodyText: contentType === 'newspaper' ? '' : bodyText,
      contentType,
      assetUrl: contentType === 'pdf' || contentType === 'image' ? assetUrl : '',
      assetName: contentType === 'pdf' || contentType === 'image' ? assetName : '',
      assetMimeType: contentType === 'pdf' || contentType === 'image' ? assetMimeType : '',
      assetSize: contentType === 'pdf' || contentType === 'image' ? assetSize : 0,
      editionId: contentType === 'newspaper' ? editionId : '',
      editionUniqueId: contentType === 'newspaper' ? editionUniqueId : '',
      editionTitle: contentType === 'newspaper' ? editionTitle : '',
      publicationName: contentType === 'newspaper' ? publicationName : '',
      publicationDate: contentType === 'newspaper' ? publicationDate : '',
      pageNumbers: contentType === 'newspaper' ? pageNumbers : [],
      notes: contentType === 'newspaper' ? notes : '',
      categoryIds,
      sourceName: contentType === 'newspaper' ? publicationName : sourceName,
      sourceUrl: contentType === 'newspaper' ? '' : sourceUrl,
      scheduledAt: status === 'scheduled' ? scheduledAt : null,
      publishedAt,
      status,
    },
  };
}
