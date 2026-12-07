<template>
  <!--
    Forced personal-email backdrop modal.

    Shown after a successful password sign-in when
    `auth/check-account-status` reported `hasProvisionalEmail: true`.

    Dismissal contract (intentional):
    - The backdrop has no click handler, so clicking outside the panel
      does nothing.
    - There is no close (X) button.
    - Keyboard dismissal is not wired up, so the modal cannot be
      dismissed that way either.
    - The ONLY way to dismiss this modal without saving is the Cancel
      button below (`@click="$emit('cancel')"`). Saving successfully
      emits `saved` instead.
  -->
  <div
    v-if="show"
    class="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
    aria-labelledby="set-personal-email-title"
  >
    <div class="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6 mx-4" @click.stop>
      <!-- Modal header -->
      <div class="text-center mb-6">
        <h2 id="set-personal-email-title" class="text-2xl font-bold text-gray-800">Set Your Personal Email</h2>
        <p class="text-gray-600 mt-1">One quick step to finish signing in</p>
      </div>

      <div class="mb-4 p-3 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded text-sm leading-relaxed">
        <template v-if="provisionalEmail">
          Your account is currently using a provisional email address
          <span class="font-semibold">{{ provisionalEmail }}</span>.
          Please set your personal email address to continue.
        </template>
        <template v-else>
          Your account is currently using a provisional email address.
          Please set your personal email address to continue.
        </template>
      </div>

      <form @submit.prevent="handleSubmit">
        <div class="mb-4">
          <label for="personal-email" class="block text-sm font-medium text-gray-700 mb-1">Personal Email Address</label>
          <input
            id="personal-email"
            type="email"
            v-model="personalEmail"
            placeholder="e.g. ama.mensah@example.com"
            autocomplete="email"
            required
            :disabled="saving"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500"
            :class="{ 'border-red-300 focus:ring-red-500 focus:border-red-500': error }"
          />
          <p v-if="error" role="alert" class="mt-1 text-xs text-red-600">{{ error }}</p>
        </div>

        <div class="flex gap-3">
          <!-- The only dismissal path: Cancel -->
          <button
            type="button"
            @click="$emit('cancel')"
            :disabled="saving"
            class="flex-1 py-2 px-4 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            :disabled="saving"
            class="flex-1 py-2 px-4 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 flex items-center justify-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg v-if="saving" class="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ saving ? 'Saving...' : 'Save & Continue' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getUserAccountMetaData, setPersonalEmail } from '~/services/users';

const props = defineProps<{
  show: boolean;
  provisionalEmail?: string;
}>();

const emit = defineEmits(['cancel', 'saved']);

const personalEmail = ref('');
const error = ref('');
const saving = ref(false);

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const handleSubmit = async () => {
  error.value = '';
  const email = personalEmail.value.trim();

  if (!email) {
    error.value = 'Please enter your personal email address.';
    return;
  }

  if (!emailRegex.test(email)) {
    error.value = 'Please enter a valid email address.';
    return;
  }

  if (props.provisionalEmail && email.toLowerCase() === props.provisionalEmail.trim().toLowerCase()) {
    error.value = 'Please enter a personal email address different from your provisional email.';
    return;
  }

  saving.value = true;
  try {
    // `users/update-profile` expects the editable profile fields, so
    // enrich the payload with the current name/phone when available.
    // If the metadata lookup fails, fall back to sending the email alone.
    let fullname: string | undefined;
    let phoneNumber: string | undefined;
    try {
      const meta = await getUserAccountMetaData();
      fullname = meta?.bioData?.fullname || undefined;
      phoneNumber = meta?.bioData?.phoneNumber || undefined;
    } catch {
      // Fall through with email-only payload.
    }

    const success = await setPersonalEmail({ email, fullname, phoneNumber });

    if (success) {
      emit('saved');
    } else {
      error.value = 'Failed to save your personal email. Please try again.';
    }
  } catch (err: any) {
    console.error('Set personal email error:', err);
    error.value = err?.data?.message || err?.message || 'Failed to save your personal email. Please try again.';
  } finally {
    saving.value = false;
  }
};
</script>
