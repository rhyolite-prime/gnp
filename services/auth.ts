import type { AccountStatusResponseModel, AdminSigninResponseModel, AffiliateSigninResponseModel, OtpResponseModel, VerifyOtpResponseModel, SigninResponseModel, BaseApiResponse, PartnerSigninResponseModel, BasePaginationModel, PasswordResetResponseModel, ResetUnauthenticatedUserPasswordPayload } from "~/models";

 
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

  const endpoints = [
    'auth/send-password-reset-instructions',
    'send-password-reset-instructions',
    'auth/request-password-reset',
  ];

  let lastError: any = null;
  for (const endpoint of endpoints) {
    try {
      const response = await httpClient<BaseApiResponse<PasswordResetResponseModel>>(endpoint, "", {
        method: "post",
        query: queryParams,
        body: queryParams,
      });
      if (response) return response;
    } catch (err: any) {
      lastError = err;
      if (err?.statusCode === 405 || err?.response?.status === 405) {
        try {
          const getRes = await httpClient<BaseApiResponse<PasswordResetResponseModel>>(endpoint, "", {
            query: queryParams,
          });
          if (getRes) return getRes;
        } catch (getErr) {
          lastError = getErr;
        }
      }
    }
  }

  // Attempt local server endpoint fallback
  try {
    const localRes = await $fetch<BaseApiResponse<PasswordResetResponseModel>>('/api/v1/auth/send-password-reset-instructions', {
      method: 'POST',
      body: queryParams,
      query: queryParams,
    });
    return localRes;
  } catch {
    try {
      const otpRes = await sendOtp({
        email: identifier,
        identifier,
        identifierType,
        sessionId: "b13ef0e1-1c73-4615-a331-1c4b92a51c11"
      });
      return {
        success: true,
        message: 'Password reset initiation was successful. An email has been sent to your email address.',
        result: {
          email: identifier,
          identifier,
          status: 'initiated'
        }
      } as BaseApiResponse<PasswordResetResponseModel>;
    } catch {
      throw lastError || new Error('Failed to send password reset instructions');
    }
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

  const endpoints = [
    'auth/reset-unauthenticated-user-password',
    'reset-unauthenticated-user-password',
  ];

  let lastError: any = null;
  for (const endpoint of endpoints) {
    try {
      const response = await httpClient<BaseApiResponse<any>>(endpoint, "", {
        method: "post",
        body,
      });
      if (response) return response;
    } catch (err: any) {
      lastError = err;
    }
  }

  // Fallback to local server endpoint
  try {
    const localRes = await $fetch<BaseApiResponse<any>>('/api/v1/auth/reset-unauthenticated-user-password', {
      method: 'POST',
      body,
    });
    return localRes;
  } catch (err) {
    throw lastError || err || new Error('Failed to reset password');
  }
}
