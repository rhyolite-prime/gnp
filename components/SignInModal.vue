<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
    <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6 mx-4">
      <!-- Close button -->
      <button 
        @click="$emit('close')" 
        class="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
      
      <!-- Modal header -->
      <div class="text-center mb-6">
        <h2 class="text-2xl font-bold text-gray-800">{{ resetEmailSent ? 'Password Reset' : 'Sign In' }}</h2>
        <p class="text-gray-600 mt-1">{{ resetEmailSent ? 'Follow instructions in your email' : 'Login to Graphic NewsPlus' }}</p>
      </div>

      <!-- Guest Purchase Notice -->
      <!-- <div class="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded text-sm">
        If you purchased a newspaper as a guest, please set your password to access your account.
        <button 
          @click="beginPasswordReset" 
          class="underline text-red-600 hover:text-red-500 ml-1"
        >
          Set Password
        </button>
      </div> -->
      
      <!-- Step 1: Enter Email -->
      <form v-if="step === 1 && !resetEmailSent" @submit.prevent="checkEmailStatus">
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">Email Address or Phone Number</label>
          <input 
            type="text"
            placeholder="Email Address or Phone Number"
            v-model="usernameOrEmail"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
            required
          />
        </div>

        <button 
          type="submit"
          class="w-full py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 flex items-center justify-center font-medium shadow-2xs"
          :disabled="emailCheckLoading || resetPasswordLoading"
        >
          <svg v-if="emailCheckLoading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ emailCheckLoading ? 'Checking...' : 'Continue' }}
        </button>

        <!-- Reset Password button below continue button -->
        <button 
          type="button"
          @click="handleRequestPasswordReset"
          class="w-full mt-3 py-2 px-4 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 flex items-center justify-center font-medium shadow-2xs transition-colors"
          :disabled="emailCheckLoading || resetPasswordLoading"
        >
          <svg v-if="resetPasswordLoading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ resetPasswordLoading ? 'Sending Reset Email...' : 'Reset Password' }}
        </button>
      </form>

      <!-- Step 2: Email has password → Show password form -->
      <form v-if="step === 2 && emailHasPassword && !resetEmailSent" @submit.prevent="handleEmailSignIn">
        <div class="mb-4">
          <div class="flex items-center justify-between mb-1">
            <label class="block text-sm font-medium text-gray-700">Password</label>
            <button 
              type="button" 
              @click="handleRequestPasswordReset" 
              class="text-xs text-red-600 hover:text-red-500 font-medium"
            >
              Reset Password?
            </button>
          </div>
          <input 
            type="password" 
            v-model="password" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
            required
          />
        </div>

        <button 
          type="submit" 
          class="w-full py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
        >
          Sign in
        </button>
      </form>

      <!-- Password Reset Email Sent State -->
      <div v-if="resetEmailSent" class="text-center py-2 animate-fade-in">
        <div class="mx-auto flex items-center justify-center h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 mb-4 shadow-2xs">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>

        <h3 class="text-lg font-bold text-gray-900 mb-1">Check Your Email</h3>
        
        <div class="rounded-lg bg-emerald-50 border border-emerald-200 p-3 mb-4 text-emerald-900 text-xs sm:text-sm leading-relaxed text-left">
          <p class="font-semibold flex items-center gap-1.5 text-emerald-950">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-600" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
            </svg>
            Password reset initiation was successful!
          </p>
          <p class="mt-1 text-emerald-800">
            An email has been sent to
            <span class="font-bold underline">{{ resetTargetIdentifier || usernameOrEmail }}</span>.
            Please check your mail and continue the process.
          </p>
        </div>

        <p class="text-xs text-gray-500 mb-5 leading-relaxed">
          Open the link in your email to choose a new password. If you don't receive an email within a few minutes, check your spam or junk folder.
        </p>

        <div class="space-y-2.5">
          <button 
            type="button"
            @click="handleRequestPasswordReset"
            :disabled="resetPasswordLoading"
            class="w-full py-2 px-4 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 text-sm font-medium transition-colors flex items-center justify-center"
          >
            <svg v-if="resetPasswordLoading" class="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ resetPasswordLoading ? 'Resending email...' : 'Resend Reset Email' }}
          </button>

          <button 
            type="button"
            @click="resetToInitialStep"
            class="w-full py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 text-sm font-medium transition-colors"
          >
            Back to Sign In
          </button>
        </div>
      </div>

      <!-- Step 2: Email has NO password → Show set-password prompt -->
      <div v-if="step === 2 && !emailHasPassword" class="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded text-md">
        You need to set a password on your account to continue.
        <button 
          @click="beginPasswordReset" 
          :disabled="otpLoading"
          class="underline text-red-600 hover:text-red-500 ml-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          <svg v-if="otpLoading" class="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          {{ otpLoading ? 'Please wait...' : 'Set Password' }}
        </button>
      </div>
      
      <!-- Step 3: Enter OTP -->
      <form v-if="step === 3" @submit.prevent="verifyOtp">
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">Enter OTP</label>
          <input 
            type="text" 
            v-model="otp" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
            required
          />
        </div>

        <button 
          type="submit"
          class="w-full py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center justify-center"
          :disabled="verifyOtpLoading"
        >
          <svg v-if="verifyOtpLoading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ verifyOtpLoading ? 'Verifying...' : 'Verify OTP' }}
        </button>
      </form>

      <!-- Step 4: Set New Password -->
      <form v-if="step === 4" @submit.prevent="submitNewPassword">
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">New Password</label>
          <input 
            type="password" 
            v-model="newPassword" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
            required
          />
        </div>

        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
          <input 
            type="password" 
            v-model="confirmPassword" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500"
            required
          />
        </div>

        <button 
          type="submit"
          class="w-full py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 flex items-center justify-center"
          :disabled="passwordResetLoading"
        >
          <svg v-if="passwordResetLoading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ passwordResetLoading ? 'Saving...' : 'Set Password' }}
        </button>
      </form>
      
      <!-- Divider & Social Login (visible when not viewing password reset confirmation) -->
      <template v-if="!resetEmailSent">
        <!-- Divider -->
        <div class="relative flex items-center mt-6 mb-6">
          <div class="flex-grow border-t border-gray-300"></div>
          <span class="flex-shrink mx-4 text-gray-600">Or sign in with</span>
          <div class="flex-grow border-t border-gray-300"></div>
        </div>
        
        <!-- Social Login Buttons -->
        <div class="grid grid-cols-2 gap-4">

          <!-- <button 
            @click="handleGoogleSignIn" 
            :disabled="googleLoading"
            class="flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          >

            <svg v-if="!googleLoading" class="h-5 w-5 mr-2" height="24" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg">
              <path id="Icon_awesome-google" d="M24,12.843c0,6.847-4.766,11.719-11.8,11.719a12.085,12.085,0,0,1-12.2-12,12.085,12.085,0,0,1,12.2-12A11.834,11.834,0,0,1,20.375,3.7l-3.32,3.14C12.713,2.721,4.638,5.817,4.638,12.563A7.577,7.577,0,0,0,12.2,20.14c4.83,0,6.639-3.406,6.925-5.173H12.2V10.84H23.808A10.356,10.356,0,0,1,24,12.843Z" data-name="Icon awesome-google" fill="#DB4437" transform="translate(0 -0.563)"></path>
            </svg>
            
            <svg v-if="googleLoading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ googleLoading ? 'Signing in...' : 'Google' }}
          </button>
          
          <button 
            @click="handleMicrosoftSignIn" 
            :disabled="msLoading"
            class="flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg v-if="!msLoading" class="h-5 w-5 mr-2" viewBox="0 0 24 24">
              <path d="M11.4 24H0V12.6h11.4V24z" fill="#F25022"/>
              <path d="M24 24H12.6V12.6H24V24z" fill="#00A4EF"/>
              <path d="M11.4 11.4H0V0h11.4v11.4z" fill="#7FBA00"/>
              <path d="M24 11.4H12.6V0H24v11.4z" fill="#FFB900"/>
            </svg>
            <svg v-if="msLoading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ msLoading ? 'Signing in...' : 'Microsoft' }}
          </button> -->

          <button 
            @click="handlePasskeySignIn" 
            :disabled="passkeyLoading"
            class="col-span-2 flex items-center justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white hover:bg-gray-50 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg v-if="!passkeyLoading" class="h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364a9 9 0 00-6.708-3.536m7.854 6.07a11.97 11.97 0 00-4.058-5.77C1.583 6.945.5 5.5.5 5.5" />
            </svg>
            <svg v-if="passkeyLoading" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ passkeyLoading ? 'Signing in...' : 'Express Login' }}
          </button>
        </div>
        
        <!-- Error messages -->
        <div v-if="msError" class="mt-4 p-3 bg-red-100 text-red-700 rounded text-sm">
          {{ typeof msError === 'string' ? msError : 'Microsoft authentication error. Please try again.' }}
        </div>
        
        <div v-if="googleError" class="mt-4 p-3 bg-red-100 text-red-700 rounded text-sm">
          {{ typeof googleError === 'string' ? googleError : 'Google authentication error. Please try again.' }}
        </div>
      </template>

      <!-- Forced personal-email step: shown after a successful password
           sign-in when check-account-status reported hasProvisionalEmail.
           Rendered above this modal (z-[60] backdrop) and only dismissible
           via its own Cancel button. -->
      <SetPersonalEmailModal
        :show="showSetPersonalEmailModal"
        :provisional-email="provisionalEmail"
        @cancel="handlePersonalEmailCancel"
        @saved="handlePersonalEmailSaved"
      />
    </div>
  </div>
</template>


<script setup lang="ts">

import { useMsalAuth } from '~/composables/useMsalAuth';
import { useGoogleAuth } from '~/composables/useGoogleAuth';
import { useBiometrics } from '~/composables/useBiometrics';
import { useBasicAuthStore } from '~/stores/basic-user-auth';
import { useRuntimeConfig } from '#imports';
import { verifyPasskeyLogin, sendPasswordResetInstructions, sendPasswordResetEmail } from '~/services/auth';


const emit = defineEmits(['close', 'set-password']);

const password = ref('');
const remember = ref(false);
const isGuestUser = ref(false);
const route = useRoute();
const authStore = useBasicAuthStore();
const config = useRuntimeConfig();
const { $toast } = useNuxtApp();

const step = ref(1);
const emailCheckLoading = ref(false);
const emailHasPassword = ref(false);
// From `auth/check-account-status` (`result.hasProvisionalEmail`): when true
// the account is still on a provisional email and the reader must set a
// personal email after entering their password, before this modal closes.
const hasProvisionalEmail = ref(false);
const provisionalEmail = ref('');
const showSetPersonalEmailModal = ref(false);
const usernameOrEmail = ref('');
const otpRequestId = ref('');
const userId = ref('');
const sessionId = ref('');

// New state variables for OTP and password reset flow
const otp = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const otpLoading = ref(false);
const verifyOtpLoading = ref(false);
const passwordResetLoading = ref(false);
const isSigningIn = ref(false);
const passkeyLoading = ref(false);

// Reset password email state
const resetPasswordLoading = ref(false);
const resetEmailSent = ref(false);
const resetTargetIdentifier = ref('');

// Track Microsoft auth state
const msAuth = useMsalAuth();
const msLoading = computed(() => msAuth.loading.value);
const msError = computed(() => msAuth.error.value);

// Track Google auth state
const googleAuth = useGoogleAuth();
const googleLoading = computed(() => googleAuth.loading.value);
const googleError = computed(() => googleAuth.error.value);

// Build redirect URL with the current page as the redirectTo parameter
const getRedirectUrl = () => {
  //const baseRedirectUrl = 'https://trade.rhyoliteprime.com/ms-login';
  const baseRedirectUrl = 'http://localhost:3009/ms-login';
  const currentPath = route?.fullPath || '/';
  // Only add the redirectTo parameter if we're not already on the home page
  if (currentPath !== '/') {
    return `${baseRedirectUrl}?redirectTo=${encodeURIComponent(currentPath)}`;
  }
  return baseRedirectUrl;
};

const resolveIdentifierType = (input: string): 'email' | 'phone' | 'username' => {
  const value = input.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^\+?[0-9]{7,15}$/;

  if (emailRegex.test(value)) {
    return 'email';
  }
  if (phoneRegex.test(value.replace(/[\s()-]/g, ''))) {
    return 'phone';
  }
  return 'username';
};

const checkEmailStatus = async () => {
  emailCheckLoading.value = true;
  try {
    const value = usernameOrEmail.value.trim();
    const identifierType = resolveIdentifierType(value);

    let response = await checkAccountStatus({
      identifier: value,
      identifierType
    });

    emailHasPassword.value = response.hasPassword;
    hasProvisionalEmail.value = response.hasProvisionalEmail === true;
    provisionalEmail.value = response.email || (resolveIdentifierType(value) === 'email' ? value : '');
    step.value = 2;
  } catch (err) {
    console.error('Email check error:', err);
  } finally {
    emailCheckLoading.value = false;
  }
};

// Functions for OTP and password reset flow
const beginPasswordReset = async () => {
  otpLoading.value = true;
  try {
     
    let response = await sendOtp({email: usernameOrEmail.value , sessionId: "b13ef0e1-1c73-4615-a331-1c4b92a51c11" });

    if (response.requestId) {
      otpRequestId.value = response.requestId;
      step.value = 3;
    }

  } catch (err) {
    console.error('OTP send error:', err);
  } finally {
    otpLoading.value = false;
  }
};

const verifyOtp = async () => {

  verifyOtpLoading.value = true;

  try {

    let response = await validateOtp({email: usernameOrEmail.value, otp: otp.value, requestId: otpRequestId.value });

    if (response.isValid) {
      userId.value = response.userId;
      sessionId.value = response.sessionId;
      step.value = 4;
    }
  } catch (err) {
    console.error('OTP verify error:', err);
  } finally {
    verifyOtpLoading.value = false;
  }
};

const submitNewPassword = async () => {
  passwordResetLoading.value = true;

  try {

    let isSuccessful = await setPassword({ email: usernameOrEmail.value, userId: userId.value , sessionId: sessionId.value, password: newPassword.value, confirmPassword: confirmPassword.value })

    // go back to normal login flow
    if (isSuccessful) {
      step.value = 1;
      emailHasPassword.value = true;
    }

    //use toast to display error message.
    
  } catch (err) {
    console.error('Password reset error:', err);
  } finally {
    passwordResetLoading.value = false;
  }
};

const handleRequestPasswordReset = async () => {
  const value = usernameOrEmail.value.trim();
  if (!value) {
    $toast.error('Please enter your email address or phone number to reset your password.');
    return;
  }

  const identifierType = resolveIdentifierType(value);

  resetPasswordLoading.value = true;
  try {
    const response = await sendPasswordResetInstructions({
      identifier: value,
      identifierType,
    });

    if (response && (response as any).success !== false) {
      resetTargetIdentifier.value = value;
      resetEmailSent.value = true;
      $toast.success('Password reset email sent successfully!');
    } else {
      $toast.error((response as any)?.message || 'Failed to initiate password reset.');
    }
  } catch (error: any) {
    console.error('Password reset error:', error);
    const errorMsg = error?.data?.message || error?.message;
    if (errorMsg) {
      $toast.error(errorMsg);
    } else {
      $toast.error('Unable to send password reset email. Please try again.');
    }
  } finally {
    resetPasswordLoading.value = false;
  }
};

const resetToInitialStep = () => {
  resetEmailSent.value = false;
  step.value = 1;
};

const handleEmailSignIn = async () => {

  isSigningIn.value = true;
  console.log('Signing in with email:', usernameOrEmail.value);

  try {

    let response = await signIn({ usernameOrEmail: usernameOrEmail.value, password: password.value })
    if (response && response.success && response.result?.token) {

      const gnpUserIdentityCookie = useCookie("gnp-user-identity", {
        maxAge: 60 * 60 * 24 * 366,
        secure: true,
        httpOnly: false,
        priority: "medium",
        sameSite: "strict"
      });
      
      gnpUserIdentityCookie.value = response.result.token;
      authStore.setAccessToken(response.result.token);
      // Sync the shared identity state so the immediate
      // `users/update-profile` call in the personal-email step is
      // authenticated with the just-issued token.
      const gnpUserAuthState = useState<string | null>('gnpUserAuth');
      gnpUserAuthState.value = response.result.token;

      if (hasProvisionalEmail.value) {
        // Forced step: keep this modal open and present the personal-email
        // backdrop modal. It is only dismissed via its Cancel button, or
        // by successfully saving the personal email (see handlers below).
        showSetPersonalEmailModal.value = true;
      } else {
        emit('close');
      }
    } else {
      if (response && response.message) {
        $toast.error(response.message);
      } else {
        $toast.error('Invalid credentials');
      }
    }
    
  } catch (err: any) {
    console.error('Email signin error:', err);
    if (err.data && err.data.message) {
      $toast.error(err.data.message);
    } else {
      $toast.error('An error occurred during sign in. Please try again.');
    }
  } finally {
    isSigningIn.value = false;
  }

  
};

const handlePersonalEmailCancel = () => {
  // Cancel aborts this sign-in attempt rather than allowing the reader to
  // continue into the authenticated app with a provisional email.
  authStore.clearUser();
  showSetPersonalEmailModal.value = false;
  hasProvisionalEmail.value = false;
  emit('close');
};

const handlePersonalEmailSaved = () => {
  showSetPersonalEmailModal.value = false;
  $toast.success('Your personal email has been saved.');
  emit('close');
};

const handleGoogleSignIn = async () => {
  console.log('Signing in with Google');
  try {
    // Get current path to redirect back after authentication
    const currentPath = route?.fullPath || '/';
    
    // Start Google OAuth flow
    await googleAuth.signInWithGoogle(currentPath);
    
    // The page will redirect, so we don't need to handle anything after this
  } catch (err) {
    console.error('Google sign-in error:', err);
  }
};

// Use redirect flow instead of popup for Microsoft sign-in
const handleMicrosoftSignIn = async () => {
  console.log('Signing in with Microsoft');
  try {
    msAuth.loading.value = true;
    msAuth.error.value = null;
    
    // Create a new MSAL instance for redirect
    const msal = await import('@azure/msal-browser');
    const msalInstance = new msal.PublicClientApplication({
      auth: {
        clientId: config.public.microsoftClientId,
        authority: 'https://login.microsoftonline.com/common',
        redirectUri: getRedirectUrl(),
        navigateToLoginRequestUrl: true,
      },
      cache: {
        cacheLocation: 'sessionStorage',
        storeAuthStateInCookie: false,
      },
    });
    
    await msalInstance.initialize();
    
    // Check if user is already signed in
    const accounts = msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      // User already logged in
      msalInstance.setActiveAccount(accounts[0]);
      authStore.setUser(accounts[0], 'microsoft');
      
      // Try to silently acquire a token
      try {
        const silentRequest = {
          scopes: ['User.Read'],
          account: accounts[0]
        };
        
        const silentResult = await msalInstance.acquireTokenSilent(silentRequest);
        authStore.setAccessToken(silentResult.accessToken);
        
        // Close the modal since we're already authenticated
        msAuth.loading.value = false;
        $emit('close');
        return;
      } catch (silentErr) {
        console.warn('Could not acquire token silently:', silentErr);
        // Will proceed to redirect login
      }
    }
    
    // Redirect to Microsoft login
    await msalInstance.loginRedirect({
      scopes: ['User.Read'],
      redirectStartPage: window.location.href
    });
    
    // The page will redirect, so we don't need to handle anything after this
  } catch (err) {
    console.error('Microsoft sign-in error:', err);
    msAuth.error.value = err;
    msAuth.loading.value = false;
  }
};

const handlePasskeySignIn = async () => {
    passkeyLoading.value = true;
    try {
        const { authenticate, bufferToBase64Url } = useBiometrics();
        
        // Generate client-side challenge for now (in a real scenario, get from server)
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
        
        const credential = await authenticate(challenge);
        
        if (credential) {
             const pubKeyCred = credential as PublicKeyCredential;
             const response = pubKeyCred.response as AuthenticatorAssertionResponse;
             
             const payload = {
                id: pubKeyCred.id,
                rawId:  bufferToBase64Url(pubKeyCred.rawId),
                type: pubKeyCred.type,
                response: {
                    authenticatorData: bufferToBase64Url(response.authenticatorData),
                    clientDataJSON: bufferToBase64Url(response.clientDataJSON),
                    signature: bufferToBase64Url(response.signature),
                    userHandle: response.userHandle ? bufferToBase64Url(response.userHandle) : null
                }
            };
            
            const loginResponse = await verifyPasskeyLogin(payload);
            
            if (loginResponse && loginResponse.token) {
                 const gnpUserIdentityCookie = useCookie("gnp-user-identity", {
                    maxAge: 60 * 60 * 24 * 366,
                    secure: true,
                    httpOnly: false,
                    priority: "medium",
                    sameSite: "strict"
                });
                
                gnpUserIdentityCookie.value = loginResponse.token;
                authStore.setAccessToken(loginResponse.token);
                emit('close');
            }
        }
        
    } catch (err) {
        console.error('Passkey sign-in error:', err);
        // Could set an error message here similar to google/ms error
    } finally {
        passkeyLoading.value = false;
    }
};
</script>