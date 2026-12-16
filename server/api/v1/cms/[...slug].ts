import { defineEventHandler, getQuery, readBody, readMultipartFormData, setResponseHeader, createError } from 'h3';
import {
  listDiscoverCms,
  createDiscoverCmsRecord,
  updateDiscoverCmsRecord,
  patchDiscoverCmsStatus,
  deleteDiscoverCmsRecord,
  reorderDiscoverCmsRecords,
  updateDiscoverCmsSettings,
  listRememberWhenCms,
  createRememberWhenSlideRecord,
  updateRememberWhenSlideRecord,
  patchRememberWhenSlideStatus,
  deleteRememberWhenSlideRecord,
  reorderRememberWhenSlides,
  updateRememberWhenSettings,
} from '~/server/utils/cmsStore';
import {
  buildRememberWhenPrompt,
  generateSimulatedRememberWhen,
} from '~/utils/rememberWhenPrompt';
import {
  createGraphicMailCmsMessage,
  deleteGraphicMailCmsMessage,
  getPublishedGraphicMailMessage,
  listGraphicMailCms,
  listPublishedGraphicMailMessages,
  setGraphicMailCmsStatus,
  updateGraphicMailCmsMessage,
} from '~/server/utils/graphicMailCmsStore';
import { readPremiumContentAsset, storePremiumContentAsset } from '~/server/utils/premiumContentAssetStore';

export default defineEventHandler(async (event) => {
  const slugParam = event.context.params?.slug;
  const route = Array.isArray(slugParam) ? slugParam.join('/') : slugParam || '';
  const method = event.method;
  const query = getQuery(event);

  // ── Premium content assets ─────────────────────────────────────────────────

  if (route === 'premium-content/assets' && method === 'POST') {
    const parts = await readMultipartFormData(event).catch(() => null);
    const file = parts?.find(part => part.name === 'file' && Boolean(part.filename));
    if (!file?.data?.length || !file.filename) {
      throw createError({ statusCode: 400, statusMessage: 'Choose a PDF or image file to upload.' });
    }
    try {
      const asset = await storePremiumContentAsset({
        filename: file.filename,
        mimeType: file.type || '',
        data: file.data,
      });
      return {
        success: true,
        message: 'Premium content file uploaded.',
        unAuthorizedRequest: false,
        error: null,
        result: asset,
      };
    } catch (err: any) {
      throw createError({ statusCode: 400, statusMessage: err?.message || 'Unable to store this file.' });
    }
  }

  if (route.startsWith('premium-content/assets/') && method === 'GET') {
    const assetKey = route.slice('premium-content/assets/'.length);
    try {
      const asset = await readPremiumContentAsset(assetKey);
      setResponseHeader(event, 'Content-Type', asset.mimeType);
      setResponseHeader(event, 'Content-Disposition', `inline; filename="${asset.fileName}"`);
      setResponseHeader(event, 'X-Content-Type-Options', 'nosniff');
      setResponseHeader(event, 'Cache-Control', 'private, max-age=300');
      return asset.data;
    } catch (err: any) {
      throw createError({ statusCode: 404, statusMessage: err?.message || 'Asset not found.' });
    }
  }

  // ── Premium content CMS ───────────────────────────────────────────────────

  if (route.startsWith('premium-content/reader/') && method === 'GET') {
    const id = route.slice('premium-content/reader/'.length);
    const message = getPublishedGraphicMailMessage(id);
    if (!message) throw createError({ statusCode: 404, statusMessage: 'Published premium content not found.' });
    return {
      success: true,
      message: 'Published premium content loaded.',
      unAuthorizedRequest: false,
      error: null,
      result: message,
    };
  }

  if (route === 'premium-content/feed' && method === 'GET') {
    const rawCategories = query.categoryIds;
    const categoryIds = (Array.isArray(rawCategories) ? rawCategories : String(rawCategories || '').split(','))
      .map(value => String(value).trim())
      .filter(Boolean);
    return {
      success: true,
      message: 'Published Graphic Mail notices loaded.',
      unAuthorizedRequest: false,
      error: null,
      result: listPublishedGraphicMailMessages(categoryIds),
    };
  }

  if (route === 'premium-content' && method === 'GET') {
    return {
      success: true,
      message: 'Graphic Mail CMS content loaded.',
      unAuthorizedRequest: false,
      error: null,
      result: listGraphicMailCms({
        q: query.q ? String(query.q) : undefined,
        status: query.status ? String(query.status) : undefined,
        categoryId: query.categoryId ? String(query.categoryId) : undefined,
      }),
    };
  }

  if (route === 'premium-content' && method === 'POST') {
    const body = await readBody(event).catch(() => ({}));
    try {
      return {
        success: true,
        message: 'Graphic Mail notice created.',
        unAuthorizedRequest: false,
        error: null,
        result: createGraphicMailCmsMessage(body || {}),
      };
    } catch (err: any) {
      throw createError({ statusCode: 400, statusMessage: err?.message || 'Invalid Graphic Mail notice.' });
    }
  }

  if (route.startsWith('premium-content/') && route.endsWith('/status') && method === 'POST') {
    const id = route.slice('premium-content/'.length, -'/status'.length);
    const body = await readBody(event).catch(() => ({}));
    try {
      return {
        success: true,
        message: 'Graphic Mail notice status updated.',
        unAuthorizedRequest: false,
        error: null,
        result: setGraphicMailCmsStatus(id, body?.status, body?.scheduledAt),
      };
    } catch (err: any) {
      const notFound = err?.message?.includes('not found');
      throw createError({ statusCode: notFound ? 404 : 400, statusMessage: err?.message || 'Could not update Graphic Mail status.' });
    }
  }

  if (route.startsWith('premium-content/') && method === 'PUT') {
    const id = route.slice('premium-content/'.length);
    const body = await readBody(event).catch(() => ({}));
    try {
      return {
        success: true,
        message: 'Graphic Mail notice updated.',
        unAuthorizedRequest: false,
        error: null,
        result: updateGraphicMailCmsMessage(id, body || {}),
      };
    } catch (err: any) {
      const notFound = err?.message?.includes('not found');
      throw createError({ statusCode: notFound ? 404 : 400, statusMessage: err?.message || 'Could not update Graphic Mail notice.' });
    }
  }

  if (route.startsWith('premium-content/') && method === 'DELETE') {
    const id = route.slice('premium-content/'.length);
    const deleted = deleteGraphicMailCmsMessage(id);
    if (!deleted) throw createError({ statusCode: 404, statusMessage: 'Graphic Mail notice not found.' });
    return {
      success: true,
      message: 'Graphic Mail notice deleted.',
      unAuthorizedRequest: false,
      error: null,
      result: { id, deleted: true },
    };
  }

  // ── Discover CMS ───────────────────────────────────────────────────────────

  if (route === 'discover' && method === 'GET') {
    const result = listDiscoverCms({
      status: query.status ? String(query.status) : undefined,
      kind: query.kind ? String(query.kind) : undefined,
      q: query.q ? String(query.q) : undefined,
      publishedOnly: query.publishedOnly === 'true' || query.publishedOnly === '1',
    });
    return {
      success: true,
      message: 'Discover CMS content loaded.',
      unAuthorizedRequest: false,
      error: null,
      result,
    };
  }

  if (route === 'discover' && method === 'POST') {
    const body = await readBody(event).catch(() => ({}));
    try {
      const item = createDiscoverCmsRecord(body || {});
      return {
        success: true,
        message: 'Discover item created.',
        unAuthorizedRequest: false,
        error: null,
        result: item,
      };
    } catch (err: any) {
      throw createError({ statusCode: 400, statusMessage: err?.message || 'Invalid Discover item' });
    }
  }

  if (route === 'discover/config' && method === 'PUT') {
    const body = await readBody(event).catch(() => ({}));
    const config = updateDiscoverCmsSettings(body || {});
    return {
      success: true,
      message: 'Discover configuration updated.',
      unAuthorizedRequest: false,
      error: null,
      result: config,
    };
  }

  if (route === 'discover/reorder' && method === 'POST') {
    const body = await readBody(event).catch(() => ({}));
    const ids = Array.isArray(body?.ids) ? body.ids.map(String) : [];
    if (!ids.length) {
      throw createError({ statusCode: 400, statusMessage: 'An ordered list of item IDs is required.' });
    }
    const items = reorderDiscoverCmsRecords(ids);
    return {
      success: true,
      message: 'Discover items reordered.',
      unAuthorizedRequest: false,
      error: null,
      result: items,
    };
  }

  if (route.startsWith('discover/') && route.endsWith('/status') && method === 'POST') {
    const id = route.slice('discover/'.length, -'/status'.length);
    const body = await readBody(event).catch(() => ({}));
    try {
      const item = patchDiscoverCmsStatus(id, {
        status: body?.status,
        pinned: body?.pinned,
      });
      return {
        success: true,
        message: 'Discover item status updated.',
        unAuthorizedRequest: false,
        error: null,
        result: item,
      };
    } catch (err: any) {
      throw createError({ statusCode: 404, statusMessage: err?.message || 'Discover item not found' });
    }
  }

  if (route.startsWith('discover/') && method === 'PUT') {
    const id = route.slice('discover/'.length);
    const body = await readBody(event).catch(() => ({}));
    try {
      const item = updateDiscoverCmsRecord(id, body || {});
      return {
        success: true,
        message: 'Discover item updated.',
        unAuthorizedRequest: false,
        error: null,
        result: item,
      };
    } catch (err: any) {
      const code = err?.message?.includes('not found') ? 404 : 400;
      throw createError({ statusCode: code, statusMessage: err?.message || 'Failed to update Discover item' });
    }
  }

  if (route.startsWith('discover/') && method === 'DELETE') {
    const id = route.slice('discover/'.length);
    const deleted = deleteDiscoverCmsRecord(id);
    if (!deleted) {
      throw createError({ statusCode: 404, statusMessage: 'Discover item not found' });
    }
    return {
      success: true,
      message: 'Discover item deleted.',
      unAuthorizedRequest: false,
      error: null,
      result: { id, deleted: true },
    };
  }

  // ── Remember When CMS ──────────────────────────────────────────────────────

  if (route === 'remember-when' && method === 'GET') {
    const result = listRememberWhenCms({
      status: query.status ? String(query.status) : undefined,
      q: query.q ? String(query.q) : undefined,
      publishedOnly: query.publishedOnly === 'true' || query.publishedOnly === '1',
    });
    return {
      success: true,
      message: 'Remember When CMS content loaded.',
      unAuthorizedRequest: false,
      error: null,
      result,
    };
  }

  if (route === 'remember-when' && method === 'POST') {
    const body = await readBody(event).catch(() => ({}));
    try {
      const slide = createRememberWhenSlideRecord(body || {});
      return {
        success: true,
        message: 'Remember When slide created.',
        unAuthorizedRequest: false,
        error: null,
        result: slide,
      };
    } catch (err: any) {
      throw createError({ statusCode: 400, statusMessage: err?.message || 'Invalid Remember When slide' });
    }
  }

  if (route === 'remember-when/ai-generate' && method === 'POST') {
    const body = await readBody(event).catch(() => ({}));
    const image = body?.image || body?.imageUrl || '';
    const publicationNameHint = body?.publicationNameHint ? String(body.publicationNameHint) : undefined;
    const dateHint = body?.dateHint ? String(body.dateHint) : undefined;
    const storyFocusHint = body?.storyFocusHint ? String(body.storyFocusHint) : undefined;
    const additionalContext = body?.additionalContext ? String(body.additionalContext) : undefined;
    const provider = (body?.provider || 'generic') as any;

    const promptBundle = buildRememberWhenPrompt({
      image,
      publicationNameHint,
      dateHint,
      storyFocusHint,
      additionalContext,
      provider,
    });

    const slideData = generateSimulatedRememberWhen({
      image,
      publicationNameHint,
      dateHint,
      storyFocusHint,
      additionalContext,
    });

    return {
      success: true,
      message: 'Remember When slide details generated successfully.',
      unAuthorizedRequest: false,
      error: null,
      result: {
        slideData,
        promptBundle,
      },
    };
  }

  if (route === 'remember-when/config' && method === 'PUT') {
    const body = await readBody(event).catch(() => ({}));
    const config = updateRememberWhenSettings(body || {});
    return {
      success: true,
      message: 'Remember When settings updated.',
      unAuthorizedRequest: false,
      error: null,
      result: config,
    };
  }

  if (route === 'remember-when/reorder' && method === 'POST') {
    const body = await readBody(event).catch(() => ({}));
    const ids = Array.isArray(body?.ids) ? body.ids.map(String) : [];
    if (!ids.length) {
      throw createError({ statusCode: 400, statusMessage: 'An ordered list of slide IDs is required.' });
    }
    const slides = reorderRememberWhenSlides(ids);
    return {
      success: true,
      message: 'Remember When slides reordered.',
      unAuthorizedRequest: false,
      error: null,
      result: slides,
    };
  }

  if (route.startsWith('remember-when/') && route.endsWith('/status') && method === 'POST') {
    const id = route.slice('remember-when/'.length, -'/status'.length);
    const body = await readBody(event).catch(() => ({}));
    const status = body?.status === 'published' ? 'published' : 'draft';
    try {
      const slide = patchRememberWhenSlideStatus(id, status);
      return {
        success: true,
        message: 'Remember When slide status updated.',
        unAuthorizedRequest: false,
        error: null,
        result: slide,
      };
    } catch (err: any) {
      throw createError({ statusCode: 404, statusMessage: err?.message || 'Remember When slide not found' });
    }
  }

  if (route.startsWith('remember-when/') && method === 'PUT') {
    const id = route.slice('remember-when/'.length);
    const body = await readBody(event).catch(() => ({}));
    try {
      const slide = updateRememberWhenSlideRecord(id, body || {});
      return {
        success: true,
        message: 'Remember When slide updated.',
        unAuthorizedRequest: false,
        error: null,
        result: slide,
      };
    } catch (err: any) {
      const code = err?.message?.includes('not found') ? 404 : 400;
      throw createError({ statusCode: code, statusMessage: err?.message || 'Failed to update Remember When slide' });
    }
  }

  if (route.startsWith('remember-when/') && method === 'DELETE') {
    const id = route.slice('remember-when/'.length);
    const deleted = deleteRememberWhenSlideRecord(id);
    if (!deleted) {
      throw createError({ statusCode: 404, statusMessage: 'Remember When slide not found' });
    }
    return {
      success: true,
      message: 'Remember When slide deleted.',
      unAuthorizedRequest: false,
      error: null,
      result: { id, deleted: true },
    };
  }

  throw createError({ statusCode: 404, statusMessage: 'CMS API endpoint not found' });
});
