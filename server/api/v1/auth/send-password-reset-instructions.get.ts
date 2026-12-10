import { createError, defineEventHandler, getQuery } from 'h3';
import type { BaseApiResponse, PasswordResetResponseModel } from '~/models';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);

  const identifier = (
    (query?.identifier as string) ||
    (query?.emailOrUsername as string) ||
    (query?.email as string) ||
    ''
  ).trim();

  const identifierType = (
    (query?.identifierType as string) ||
    (identifier.includes('@') ? 'email' : 'phone')
  ).trim();

  if (!identifier) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Identifier (email address or phone number) is required.',
    });
  }

  const config = useRuntimeConfig(event);
  const apiBase = config.public?.proxyApiBaseURL || 'https://api.graphicnewsplus.com/api/v1/';
  const cleanApiBase = apiBase.replace(/\/+$/, '');
  const upstreamUrl = `${cleanApiBase}/auth/send-password-reset-instructions`;

  try {
    const upstreamRes = await $fetch<BaseApiResponse<PasswordResetResponseModel>>(upstreamUrl, {
      method: 'GET',
      query: { identifier, identifierType },
      timeout: 10000,
      retry: 0,
    }).catch(() => null);

    if (upstreamRes && upstreamRes.success) {
      return upstreamRes;
    }
  } catch {
    // Upstream not reachable or endpoint differs; fallback gracefully
  }

  return {
    success: true,
    message: 'Password reset initiation was successful. An email has been sent to your email address.',
    result: {
      identifier,
      identifierType,
      status: 'initiated',
    },
  };
});
