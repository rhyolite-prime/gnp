import { randomUUID } from 'node:crypto';
import {
  validateGraphicMailCmsPayload,
  type GraphicMailCmsMessage,
  type GraphicMailCmsPayload,
  type GraphicMailCmsStatus,
  type PremiumMailCategoryId,
} from '../../utils/graphicMailCms.ts';

interface GraphicMailCmsState {
  messages: GraphicMailCmsMessage[];
}

function getState(): GraphicMailCmsState {
  const globalState = globalThis as typeof globalThis & { __gnpGraphicMailCms?: GraphicMailCmsState };
  if (!globalState.__gnpGraphicMailCms) globalState.__gnpGraphicMailCms = { messages: [] };
  return globalState.__gnpGraphicMailCms;
}

function promoteDueMessages() {
  const now = Date.now();
  for (const message of getState().messages) {
    if (message.status === 'scheduled' && message.scheduledAt && new Date(message.scheduledAt).getTime() <= now) {
      message.status = 'published';
      message.publishedAt = message.scheduledAt;
      message.scheduledAt = null;
      message.updatedAt = new Date().toISOString();
    }
  }
}

function copyMessage(message: GraphicMailCmsMessage): GraphicMailCmsMessage {
  return { ...message, categoryIds: [...message.categoryIds], pageNumbers: [...(message.pageNumbers || [])] };
}

export function listGraphicMailCms(options: {
  q?: string;
  status?: string;
  categoryId?: string;
} = {}) {
  promoteDueMessages();
  const state = getState();
  const q = options.q?.trim().toLowerCase() || '';
  const filtered = state.messages.filter(message => {
    if (options.status && options.status !== 'all' && message.status !== options.status) return false;
    if (options.categoryId && options.categoryId !== 'all' && !message.categoryIds.includes(options.categoryId as PremiumMailCategoryId)) return false;
    if (q && !`${message.subject} ${message.preview} ${message.bodyText} ${message.sourceName}`.toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => {
    const aTime = new Date(a.updatedAt).getTime();
    const bTime = new Date(b.updatedAt).getTime();
    return bTime - aTime;
  });

  return {
    items: filtered.map(copyMessage),
    stats: {
      total: state.messages.length,
      draft: state.messages.filter(message => message.status === 'draft').length,
      scheduled: state.messages.filter(message => message.status === 'scheduled').length,
      published: state.messages.filter(message => message.status === 'published').length,
      archived: state.messages.filter(message => message.status === 'archived').length,
    },
  };
}

export function listPublishedGraphicMailMessages(categoryIds: string[] = []) {
  promoteDueMessages();
  const wanted = new Set(categoryIds);
  if (!wanted.size) return [];
  return getState().messages
    .filter(message => message.status === 'published' && message.categoryIds.some(categoryId => wanted.has(categoryId)))
    .sort((a, b) => new Date(b.publishedAt || b.updatedAt).getTime() - new Date(a.publishedAt || a.updatedAt).getTime())
    .map(copyMessage);
}

export function getPublishedGraphicMailMessage(id: string): GraphicMailCmsMessage | null {
  promoteDueMessages();
  const message = getState().messages.find(item => item.id === id && item.status === 'published');
  return message ? copyMessage(message) : null;
}

export function createGraphicMailCmsMessage(input: GraphicMailCmsPayload): GraphicMailCmsMessage {
  const { errors, data } = validateGraphicMailCmsPayload(input);
  if (errors.length || !data) throw new Error(errors.join(' '));
  const now = new Date().toISOString();
  const message: GraphicMailCmsMessage = {
    id: randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };
  getState().messages.unshift(message);
  promoteDueMessages();
  return copyMessage(message);
}

export function updateGraphicMailCmsMessage(id: string, input: GraphicMailCmsPayload): GraphicMailCmsMessage {
  const messages = getState().messages;
  const index = messages.findIndex(message => message.id === id);
  if (index < 0) throw new Error('Graphic Mail content not found.');
  const current = messages[index]!;
  const { errors, data } = validateGraphicMailCmsPayload(input, current);
  if (errors.length || !data) throw new Error(errors.join(' '));
  const updated: GraphicMailCmsMessage = { ...current, ...data, updatedAt: new Date().toISOString() };
  messages[index] = updated;
  promoteDueMessages();
  return copyMessage(updated);
}

export function setGraphicMailCmsStatus(
  id: string,
  status: GraphicMailCmsStatus,
  scheduledAt?: string | null,
): GraphicMailCmsMessage {
  const messages = getState().messages;
  const current = messages.find(message => message.id === id);
  if (!current) throw new Error('Graphic Mail content not found.');
  const patch = validateGraphicMailCmsPayload({
    subject: current.subject,
    preview: current.preview,
    bodyText: current.bodyText,
    categoryIds: current.categoryIds,
    sourceName: current.sourceName,
    sourceUrl: current.sourceUrl,
    scheduledAt: scheduledAt === undefined ? current.scheduledAt : scheduledAt,
    status,
  }, current);
  if (patch.errors.length || !patch.data) throw new Error(patch.errors.join(' '));
  const index = messages.findIndex(message => message.id === id);
  const updated = { ...current, ...patch.data, updatedAt: new Date().toISOString() };
  messages[index] = updated;
  promoteDueMessages();
  return copyMessage(updated);
}

export function deleteGraphicMailCmsMessage(id: string): boolean {
  const state = getState();
  const index = state.messages.findIndex(message => message.id === id);
  if (index < 0) return false;
  state.messages.splice(index, 1);
  return true;
}

export function resetGraphicMailCmsStore() {
  getState().messages = [];
}
