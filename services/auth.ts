import type { AccountStatusResponseModel, AdminSigninResponseModel, AffiliateSigninResponseModel, OtpResponseModel, VerifyOtpResponseModel, SigninResponseModel, BaseApiResponse, PartnerSigninResponseModel, BasePaginationModel, PasswordResetResponseModel, ResetUnauthenticatedUserPasswordPayload, PartnerInvitationVerification, PartnerInvitationAcceptance, AcceptPartnerInvitationPayload } from "~/models";

 
export async function checkAccountStatus(query: object) {
 
    const response = await httpClient<BaseApiResponse<AccountStatusResponseModel>>('auth/check-account-status', "", { query });
    
   return response.result;
}


export async function sendOtp(query: object) {
    
  const response = await httpClient<BaseApiResponse<OtpResponseModel>>('auth/send-otp', "", { query });
  return response.result;
}


export async function changePartnerAdminPassword(payload: object) {
    
  const response = await partnerHttpClient<BaseApiResponse<object>>('auth/change-partner-admin-user-password', "", {
    method: "post",
    body: payload,
  });
  return response.success;
}

export async function changeUserPassword(payload: object) {
    
  const response = await gnpUserHttpClient<BaseApiResponse<object>>('auth/change-public-user-password', "", {
    method: "post",
    body: payload,
  });
  return response.success;
}

export async function validateOtp(payload: object) {
    
  const response = await httpClient<BaseApiResponse<VerifyOtpResponseModel>>('auth/verify-otp', "", {
    method: "post",
    body: payload,
  });
  return response.result;
}

export async function signIn(payload: object) {
    
  const response = await httpClient<BaseApiResponse<SigninResponseModel>>('auth/login', "", {
    method: "post",
    body: payload,
  });
  return response;
}

export async function adminSignIn(payload: object) {
    
  const response = await httpClient<BaseApiResponse<AdminSigninResponseModel>>('auth/admin-login', "", {
    method: "post",
    body: payload,
  });
  return response.result;
}

export async function partnerSignIn(payload: object) {
    
  const response = await httpClient<BaseApiResponse<PartnerSigninResponseModel>>('auth/partner-login', "", {
    method: "post",
    body: payload,
  });
  return response.result;
}

/**
 * Validates a partner admin invitation token before the invitee sets a password.
 * POST auth/verify-partner-invitation — `{ token }`.
 *
 * Returns the full envelope so the page can surface the API's error message when a
 * token is expired, already used, or invalid.
 */
export async function verifyPartnerInvitation(token: string) {
  return await httpClient<BaseApiResponse<PartnerInvitationVerification>>('auth/verify-partner-invitation', "", {
    method: "post",
    body: { token },
  });
}

/**
 * Accepts the invitation and sets the invitee's password.
 * POST auth/accept-partner-invitation — `{ token, password, confirmPassword }`.
 */
export async function acceptPartnerInvitation(payload: AcceptPartnerInvitationPayload) {
  return await httpClient<BaseApiResponse<PartnerInvitationAcceptance>>('auth/accept-partner-invitation', "", {
    method: "post",
    body: {
      token: payload.token,
      password: payload.password,
      confirmPassword: payload.confirmPassword,
    },
  });
}

export async function affiliateSignIn(payload: object) {
    
  const response = await httpClient<BaseApiResponse<AffiliateSigninResponseModel>>('auth/affiliate-login', "", {
    method: "post",
    body: payload,
  });
  return response.result;
}


export async function setPassword(payload: object) {
 
    const response = await httpClient<BaseApiResponse<object>>('auth/set-password', "", {
        method: "post",
        body: payload,
    });
    
   return response.success;
}

export async function verifyPasskeyLogin(payload: object) {
    
  const response = await httpClient<BaseApiResponse<SigninResponseModel>>('auth/login-via-pass-keys', "", {
    method: "post",
    body: payload,
  });
  return response.result;
}

export interface PasswordResetInstructionsParams {
  identifier: string;
  identifierType?: string;
  emailOrUsername?: string;
  email?: string;
}

export async function sendPasswordResetInstructions(params: PasswordResetInstructionsParams | { identifier: string; identifierType?: string }) {
  const identifier = (params.identifier || (params as any).emailOrUsername || (params as any).email || '').trim();
  const identifierType = params.identifierType || (identifier.includes('@') ? 'email' : 'username');
  const queryParams = {
    identifier,
    identifierType,
  };

  try {
    const response = await httpClient<BaseApiResponse<PasswordResetResponseModel>>('auth/send-password-reset-instructions', "", {
      method: "get",
      query: queryParams,
    });
    if (response) return response;
  } catch (err: any) {
    // Attempt local server endpoint fallback if upstream is unreachable
    return null;
  }
}

export async function sendPasswordResetEmail(payload: { emailOrUsername?: string; email?: string; identifier?: string; identifierType?: string }) {
  const identifier = (payload.identifier || payload.emailOrUsername || payload.email || '').trim();
  const identifierType = payload.identifierType || (identifier.includes('@') ? 'email' : 'username');
  return sendPasswordResetInstructions({ identifier, identifierType });
}

export const requestPasswordReset = sendPasswordResetInstructions;

export async function resetUnauthenticatedUserPassword(payload: ResetUnauthenticatedUserPasswordPayload) {
  const body = {
    token: (payload.token || '').trim(),
    password: payload.password,
    passwordConfirm: payload.passwordConfirm,
    confirmPassword: payload.passwordConfirm,
  };

  try {
    const response = await httpClient<BaseApiResponse<any>>('auth/reset-unauthenticated-user-password', "", {
      method: "post",
      body,
    });
    if (response) return response;
  } catch (err: any) {
    // Fallback to local server endpoint if upstream is unreachable
    try {
      const localRes = await $fetch<BaseApiResponse<any>>('/api/v1/auth/reset-unauthenticated-user-password', {
        method: 'POST',
        body,
      });
      return localRes;
    } catch {
      throw err || new Error('Failed to reset password');
    }
  }
}
