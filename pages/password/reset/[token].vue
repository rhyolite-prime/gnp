<template>
  <div class="bg-gray-50 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full space-y-6">
      <!-- Header / Logo -->
      <div class="text-center">
        <NuxtLink to="/" class="inline-block">
          <span class="text-3xl font-black tracking-tight text-gray-900">
            GRAPHIC <span class="text-red-600">NEWSPLUS</span>
          </span>
        </NuxtLink>
        <h2 class="mt-4 text-2xl sm:text-3xl font-extrabold text-gray-900">
          Reset Your Password
        </h2>
        <p class="mt-2 text-sm text-gray-600">
          Enter your reset token and set a new secure password for your account.
        </p>
      </div>

      <!-- Main Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div class="p-6 sm:p-8">
          <!-- API Error Alert -->
          <div
            v-if="apiError"
            class="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-3"
            role="alert"
          >
            <svg class="h-5 w-5 text-red-600 shrink-0 mt-0.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clip-rule="evenodd" />
            </svg>
            <div class="min-w-0 flex-1">
              <h3 class="font-bold text-red-900">Unable to reset password</h3>
              <p class="mt-0.5 text-xs text-red-700 break-words">{{ apiError }}</p>
            </div>
          </div>

          <!-- Client-side Validation Error Alert -->
          <div
            v-if="validationError"
            class="mb-6 rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800 flex items-start gap-3"
            role="alert"
          >
            <svg class="h-5 w-5 text-amber-600 shrink-0 mt-0.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 5zm0 9a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
            </svg>
            <div class="min-w-0 flex-1">
              <p class="font-medium text-xs sm:text-sm">{{ validationError }}</p>
            </div>
          </div>

          <!-- Reset Password Form -->
          <form @submit.prevent="handleResetPassword" class="space-y-5" novalidate>
            <!-- Field: token -->
            <div>
              <label for="token" class="block text-sm font-medium text-gray-700 mb-1">
                Reset Token <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  id="token"
                  name="token"
                  v-model="form.token"
                  type="text"
                  required
                  placeholder="Enter or verify reset token"
                  class="block w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 shadow-2xs focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors font-mono"
                  :class="{ 'border-red-300 focus:ring-red-500 focus:border-red-500': validationErrors.token }"
                />
              </div>
              <p v-if="validationErrors.token" class="mt-1 text-xs text-red-600">
                {{ validationErrors.token }}
              </p>
            </div>

            <!-- Field: password -->
            <div>
              <label for="password" class="block text-sm font-medium text-gray-700 mb-1">
                New Password <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  id="password"
                  name="password"
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  placeholder="Enter new password"
                  class="block w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 shadow-2xs focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors pr-10"
                  :class="{ 'border-red-300 focus:ring-red-500 focus:border-red-500': validationErrors.password }"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                >
                  <svg v-if="!showPassword" class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg v-else class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                </button>
              </div>
              <p v-if="validationErrors.password" class="mt-1 text-xs text-red-600">
                {{ validationErrors.password }}
              </p>
            </div>

            <!-- Field: passwordConfirm -->
            <div>
              <label for="passwordConfirm" class="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password <span class="text-red-500">*</span>
              </label>
              <div class="relative">
                <input
                  id="passwordConfirm"
                  name="passwordConfirm"
                  v-model="form.passwordConfirm"
                  :type="showPasswordConfirm ? 'text' : 'password'"
                  required
                  placeholder="Confirm new password"
                  class="block w-full px-3.5 py-2.5 text-sm rounded-lg border border-gray-300 shadow-2xs focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors pr-10"
                  :class="{ 'border-red-300 focus:ring-red-500 focus:border-red-500': validationErrors.passwordConfirm }"
                />
                <button
                  type="button"
                  @click="showPasswordConfirm = !showPasswordConfirm"
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                  :aria-label="showPasswordConfirm ? 'Hide password confirmation' : 'Show password confirmation'"
                >
                  <svg v-if="!showPasswordConfirm" class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <svg v-else class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                  </svg>
                </button>
              </div>
              <p v-if="validationErrors.passwordConfirm" class="mt-1 text-xs text-red-600">
                {{ validationErrors.passwordConfirm }}
              </p>
            </div>

            <!-- Submit Button -->
            <div>
              <button
                type="submit"
                :disabled="isLoading"
                class="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-base font-semibold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg
                  v-if="isLoading"
                  class="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ isLoading ? 'Resetting Password...' : 'Reset Password' }}
              </button>
            </div>
          </form>

          <!-- Back to login footer -->
          <div class="mt-6 text-center border-t border-gray-100 pt-5">
            <button
              type="button"
              @click="goToLogin"
              class="text-sm font-semibold text-red-600 hover:text-red-700 underline focus:outline-none"
            >
              Remember your password? Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { resetUnauthenticatedUserPassword } from '~/services/auth';

definePageMeta({
  layout: 'default',
});

useHead({
  title: 'Reset Password - Graphic NewsPlus',
  meta: [
    { name: 'description', content: 'Reset your Graphic NewsPlus account password.' },
  ],
});

const route = useRoute();
const router = useRouter();
const { $toast } = useNuxtApp();

// Extract route token safely
const rawToken = computed(() => {
  const param = route.params.token;
  const tokenVal = Array.isArray(param) ? param[0] : (param || route.query.token || '');
  return typeof tokenVal === 'string' ? tokenVal.replace(/^\{|\}$/g, '').trim() : '';
});

// Form state
const form = reactive({
  token: rawToken.value || '',
  password: '',
  passwordConfirm: '',
});

// Visibility toggles
const showPassword = ref(false);
const showPasswordConfirm = ref(false);

// Status and errors
const isLoading = ref(false);
const apiError = ref('');
const validationError = ref('');
const validationErrors = reactive({
  token: '',
  password: '',
  passwordConfirm: '',
});

// Sync token if route params update
watch(
  rawToken,
  (newToken) => {
    if (newToken && !form.token) {
      form.token = newToken;
    }
  },
  { immediate: true }
);

onMounted(() => {
  if (rawToken.value && !form.token) {
    form.token = rawToken.value;
  }
});

// Client-side validation ensuring password and passwordConfirm match
const validateForm = (): boolean => {
  validationError.value = '';
  validationErrors.token = '';
  validationErrors.password = '';
  validationErrors.passwordConfirm = '';

  const cleanToken = form.token.trim();
  const cleanPassword = form.password;
  const cleanPasswordConfirm = form.passwordConfirm;

  let isValid = true;

  if (!cleanToken) {
    validationErrors.token = 'Reset token is required.';
    isValid = false;
  }

  if (!cleanPassword) {
    validationErrors.password = 'Password is required.';
    isValid = false;
  } else if (cleanPassword.length < 6) {
    validationErrors.password = 'Password must be at least 6 characters.';
    isValid = false;
  }

  if (!cleanPasswordConfirm) {
    validationErrors.passwordConfirm = 'Please confirm your password.';
    isValid = false;
  } else if (cleanPassword !== cleanPasswordConfirm) {
    validationErrors.passwordConfirm = 'Passwords do not match.';
    validationError.value = 'Passwords do not match. Please ensure both passwords match.';
    isValid = false;
  }

  if (!isValid && !validationError.value) {
    validationError.value = 'Please correct the highlighted fields before submitting.';
  }

  return isValid;
};

// Navigate to login modal / route
const goToLogin = async () => {
  const showSignInModal = useState<boolean>('showSignInModal', () => false);
  showSignInModal.value = true;
  await navigateTo('/?al=t');
};

// Form submission handler
const handleResetPassword = async () => {
  apiError.value = '';

  // Execute client-side validation
  if (!validateForm()) {
    if ($toast?.error && validationError.value) {
      $toast.error(validationError.value);
    }
    return;
  }

  isLoading.value = true;

  try {
    const response = await resetUnauthenticatedUserPassword({
      token: form.token.trim(),
      password: form.password,
      passwordConfirm: form.passwordConfirm,
    });

    if (response && response.success !== false) {
      if ($toast?.success) {
        $toast.success(response.message || 'Password reset successfully! Please sign in.');
      }
      await goToLogin();
    } else {
      const message =
        response?.message ||
        (response as any)?.statusMessage ||
        'Unable to reset password. Please verify your token and try again.';
      apiError.value = message;
      if ($toast?.error) {
        $toast.error(message);
      }
    }
  } catch (err: any) {
    console.error('Password reset request error:', err);
    const message =
      err?.data?.message ||
      err?.data?.statusMessage ||
      err?.statusMessage ||
      err?.message ||
      'An unexpected error occurred while resetting your password. Please try again.';
    apiError.value = message;
    if ($toast?.error) {
      $toast.error(message);
    }
  } finally {
    isLoading.value = false;
  }
};
</script>
