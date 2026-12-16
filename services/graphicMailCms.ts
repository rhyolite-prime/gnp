import type {
  GraphicMailCmsMessage,
  GraphicMailCmsPayload,
  GraphicMailCmsStatus,
  PremiumMailCategoryId,
} from '~/utils/graphicMailCms';

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  result: T;
}

export interface GraphicMailCmsListResult {
  items: GraphicMailCmsMessage[];
  stats: { total: number; draft: number; scheduled: number; published: number; archived: number };
}

export interface PremiumContentAssetUpload {
  assetUrl: string;
  assetName: string;
  assetMimeType: string;
  assetSize: number;
  contentType: 'pdf' | 'image';
}

export async function uploadPremiumContentAsset(file: File): Promise<PremiumContentAssetUpload> {
  const formData = new FormData();
  formData.append('file', file, file.name);
  const response = await $fetch<ApiEnvelope<PremiumContentAssetUpload>>('/api/v1/cms/premium-content/assets', {
    method: 'POST',
    body: formData,
  });
  return response.result;
}

export async function fetchGraphicMailCms(params: {
  q?: string;
  status?: string;
  categoryId?: string;
} = {}): Promise<GraphicMailCmsListResult> {
  const response = await $fetch<ApiEnvelope<GraphicMailCmsListResult>>('/api/v1/cms/premium-content', { query: params });
  return response.result;
}

export async function createGraphicMailCmsMessage(payload: GraphicMailCmsPayload): Promise<GraphicMailCmsMessage> {
  const response = await $fetch<ApiEnvelope<GraphicMailCmsMessage>>('/api/v1/cms/premium-content', {
    method: 'POST',
    body: payload,
  });
  return response.result;
}

export async function updateGraphicMailCmsMessage(id: string, payload: GraphicMailCmsPayload): Promise<GraphicMailCmsMessage> {
  const response = await $fetch<ApiEnvelope<GraphicMailCmsMessage>>(`/api/v1/cms/premium-content/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: payload,
  });
  return response.result;
}

export async function setGraphicMailCmsMessageStatus(
  id: string,
  status: GraphicMailCmsStatus,
  scheduledAt?: string | null,
): Promise<GraphicMailCmsMessage> {
  const response = await $fetch<ApiEnvelope<GraphicMailCmsMessage>>(`/api/v1/cms/premium-content/${encodeURIComponent(id)}/status`, {
    method: 'POST',
    body: { status, scheduledAt },
  });
  return response.result;
}

export async function deleteGraphicMailCmsMessage(id: string): Promise<void> {
  await $fetch<ApiEnvelope<{ id: string; deleted: boolean }>>(`/api/v1/cms/premium-content/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchPublishedPremiumContentReaderItem(id: string): Promise<GraphicMailCmsMessage> {
  const response = await $fetch<ApiEnvelope<GraphicMailCmsMessage>>(`/api/v1/cms/premium-content/reader/${encodeURIComponent(id)}`);
  return response.result;
}

export async function fetchPublishedGraphicMailFeed(categoryIds: PremiumMailCategoryId[]): Promise<GraphicMailCmsMessage[]> {
  if (!categoryIds.length) return [];
  const response = await $fetch<ApiEnvelope<GraphicMailCmsMessage[]>>('/api/v1/cms/premium-content/feed', {
    query: { categoryIds: categoryIds.join(',') },
  });
  return response.result || [];
}
