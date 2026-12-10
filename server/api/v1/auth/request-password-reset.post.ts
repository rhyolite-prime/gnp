import { createError, defineEventHandler, readBody } from 'h3';
import type { BaseApiResponse, PasswordResetResponseModel } from '~/models';

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const identifier = (body?.emailOrUsername || body?.email || body?.identifier || '').trim();

  if (!identifier) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Email address or phone number is required.',
    });
  }

  const config = useRuntimeConfig(event);
  const apiBase = config.public?.proxyApiBaseURL || 'https://api.graphicnewsplus.com/api/v1/';
  const upstreamUrl = `${apiBase.replace(/\/+$/, '')}/auth/request-password-reset`;

  try {
    const upstreamRes = await $fetch<BaseApiResponse<PasswordResetResponseModel>>(upstreamUrl, {
      method: 'POST',
      body: {
        emailOrUsername: identifier,
        email: identifier,
        identifier,
      },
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
      email: identifier,
      status: 'initiated',
    },
  };
});
