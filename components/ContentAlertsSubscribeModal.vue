<template>
  <TransitionRoot appear :show="true" as="template">
    <Dialog as="div" class="relative z-[80]" @close="handleClose">
      <TransitionChild as="template" enter="duration-200 ease-out" enter-from="opacity-0" enter-to="opacity-100" leave="duration-150 ease-in" leave-from="opacity-100" leave-to="opacity-0">
        <div class="fixed inset-0 bg-stone-950/60 backdrop-blur-sm" />
      </TransitionChild>
      <div class="fixed inset-0 overflow-y-auto p-4">
        <div class="flex min-h-full items-center justify-center">
          <TransitionChild as="template" enter="duration-200 ease-out" enter-from="opacity-0 translate-y-3" enter-to="opacity-100 translate-y-0" leave="duration-150 ease-in" leave-from="opacity-100" leave-to="opacity-0 translate-y-3">
            <DialogPanel class="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl" aria-labelledby="content-alerts-title">
      <div class="flex items-start justify-between gap-4 border-b border-stone-200 px-5 py-5 sm:px-7">
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.18em] text-primary-700">Premium content alerts</p>
          <h2 id="content-alerts-title" class="mt-2 text-2xl font-bold tracking-tight text-stone-900">Subscribe to the notices that matter</h2>
          <p class="mt-2 max-w-2xl text-sm leading-7 text-stone-600">
            Get notified when new <span class="font-semibold text-stone-800">Vacancies, Tenders, Auction Sales, Procurement Notices, Press Releases</span> and other premium notices are published.
            Choose your categories — alerts are delivered through in-app notification, email, and SMS as standard.
          </p>
        </div>
        <button type="button" class="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-stone-500 hover:bg-stone-100 hover:text-stone-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600" aria-label="Close" @click="handleClose">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <div v-if="submitted" class="px-5 py-8 sm:px-7 sm:py-10">
        <div class="mx-auto max-w-xl text-center">
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="m5 13 4 4L19 7"/></svg>
          </div>
          <h3 class="mt-4 text-2xl font-bold text-stone-900">Subscription request received</h3>
          <p class="mt-3 text-sm leading-7 text-stone-600">
            We’ve received your premium content-alert request for <span class="font-semibold text-stone-800">{{ submittedCategoryLabels }}</span>.
            Our team will contact you at <span class="font-semibold text-stone-800">{{ submittedEmail }}</span>{{ submittedPhone ? ` or ${submittedPhone}` : '' }} to confirm payment.
          </p>

          <div class="mx-auto mt-6 max-w-md rounded-2xl border border-stone-200 bg-stone-50 p-5 text-left text-sm">
            <div class="flex items-center justify-between gap-4">
              <span class="text-stone-500">Reference</span>
              <span class="font-semibold text-stone-900">{{ submittedReference }}</span>
            </div>
            <div class="mt-3 flex items-center justify-between gap-4">
              <span class="text-stone-500">Categories</span>
              <span class="text-right font-medium text-stone-900">{{ submittedCategoryLabels }}</span>
            </div>
            <div class="mt-3 flex items-center justify-between gap-4">
              <span class="text-stone-500">Channels</span>
              <span class="text-right font-medium text-stone-900">{{ submittedChannels }}</span>
            </div>
            <div class="mt-3 flex items-center justify-between gap-4 border-t border-stone-200 pt-3">
              <span class="text-stone-500">Subscription fee</span>
              <span class="text-lg font-bold text-stone-900">GHS {{ submittedAmount.toFixed(2) }}<span class="text-sm font-medium text-stone-500">/month</span></span>
            </div>
          </div>

          <p class="mt-5 text-xs leading-6 text-stone-500">
            Your alert subscription will be activated after payment is confirmed. You’ll receive in-app notifications, email, and SMS whenever matching content is published in your selected categories.
          </p>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button type="button" class="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600" @click="handleClose">Done</button>
            <NuxtLink to="/contact" class="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600" @click="handleClose">Contact us</NuxtLink>
          </div>
        </div>
      </div>

      <form v-else class="grid gap-0 lg:grid-cols-5" @submit.prevent="submit">
        <div class="space-y-6 px-5 py-6 sm:px-7 lg:col-span-3">
          <div>
            <p class="text-sm font-bold text-stone-900">1. Choose premium categories</p>
            <p class="mt-1 text-sm text-stone-500">Select the notice categories you want to be alerted about.</p>
            <div class="mt-3 grid gap-2 sm:grid-cols-2">
              <label v-for="category in PREMIUM_CONTENT_CATEGORIES" :key="category.id" class="flex min-h-[52px] cursor-pointer items-start gap-3 rounded-xl border px-3 py-3 text-sm transition-colors" :class="selectedCategories.includes(category.id) ? 'border-primary-500 bg-primary-50 text-primary-900' : 'border-stone-200 text-stone-700 hover:bg-stone-50'">
                <input v-model="selectedCategories" type="checkbox" :value="category.id" class="mt-0.5 rounded border-stone-300 text-primary-600 focus:ring-primary-600" />
                <span>
                  <span class="block font-medium">{{ category.label }}</span>
                  <span class="block text-xs text-stone-500">Premium alert</span>
                </span>
              </label>
            </div>
            <p v-if="touched && !selectedCategories.length" class="mt-2 text-xs text-red-600">Select at least one premium category.</p>
          </div>

          <div class="rounded-2xl border border-stone-200 bg-stone-50 p-4">
            <p class="text-sm font-bold text-stone-900">Standard delivery channels</p>
            <p class="mt-1 text-sm text-stone-500">Premium content alerts are delivered through all three channels below.</p>
            <ul class="mt-3 grid gap-2 sm:grid-cols-3">
              <li v-for="channel in CONTENT_ALERT_CHANNELS" :key="channel.id" class="flex items-start gap-2 rounded-xl bg-white px-3 py-3 text-sm text-stone-700 ring-1 ring-stone-200">
                <span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="currentColor" class="h-3.5 w-3.5"><path fill-rule="evenodd" d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.42 0l-3-3a1 1 0 111.42-1.42l2.29 2.3 6.79-6.8a1 1 0 011.42 0z" clip-rule="evenodd"/></svg>
                </span>
                <span>
                  <span class="block font-medium text-stone-900">{{ channel.label }}</span>
                  <span class="block text-xs text-stone-500">{{ channel.description }}</span>
                </span>
              </li>
            </ul>
          </div>

          <div>
            <p class="text-sm font-bold text-stone-900">2. Your contact details</p>
            <div class="mt-3 grid gap-4 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label for="alert-full-name" class="mb-1.5 block text-sm font-medium text-stone-700">Full name</label>
                <input id="alert-full-name" v-model="form.fullName" type="text" autocomplete="name" required maxlength="120" class="w-full rounded-xl border-stone-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="e.g. Ama Mensah" />
              </div>
              <div>
                <label for="alert-email" class="mb-1.5 block text-sm font-medium text-stone-700">Email</label>
                <input id="alert-email" v-model="form.email" type="email" autocomplete="email" required maxlength="254" class="w-full rounded-xl border-stone-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="you@example.com" />
              </div>
              <div>
                <label for="alert-phone" class="mb-1.5 block text-sm font-medium text-stone-700">Phone number</label>
                <input id="alert-phone" v-model="form.phoneNumber" type="tel" autocomplete="tel" required maxlength="25" class="w-full rounded-xl border-stone-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="e.g. +233 24 123 4567" />
              </div>
            </div>
            <p class="mt-2 text-xs text-stone-500">We’ll use these details to deliver alerts and confirm your subscription payment.</p>
          </div>
        </div>

        <div class="border-t border-stone-200 bg-stone-50 px-5 py-6 sm:px-7 lg:col-span-2 lg:border-l lg:border-t-0">
          <div class="rounded-2xl bg-stone-900 p-5 text-white">
            <p class="text-xs font-bold uppercase tracking-wider text-stone-400">Subscription summary</p>
            <div class="mt-4 space-y-3 text-sm">
              <div class="flex items-start justify-between gap-4">
                <span class="text-stone-400">Premium categories</span>
                <span class="text-right font-medium">{{ selectedCategories.length || 0 }}</span>
              </div>
              <div class="flex items-start justify-between gap-4">
                <span class="text-stone-400">Delivery</span>
                <span class="text-right font-medium">In-app, email &amp; SMS</span>
              </div>
              <div class="border-t border-stone-700 pt-3">
                <div class="flex items-end justify-between gap-4">
                  <span class="text-stone-400">Small fee</span>
                  <div class="text-right">
                    <span class="text-2xl font-black">GHS {{ totalAmount.toFixed(2) }}</span>
                    <span class="block text-xs text-stone-400">per month</span>
                  </div>
                </div>
                <p class="mt-2 text-xs leading-5 text-stone-400">{{ CONTENT_ALERT_PRICE_LABEL }}. Billed monthly. Cancel anytime.</p>
              </div>
            </div>
          </div>

          <div class="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p class="text-sm font-semibold text-amber-900">What you get</p>
            <ul class="mt-2 space-y-2 text-sm text-amber-800">
              <li class="flex gap-2"><span class="mt-0.5 text-amber-700" aria-hidden="true">•</span><span>Instant alerts when new vacancies, tenders, auction sales, procurement notices, press releases, and other premium notices are published in your selected categories.</span></li>
              <li class="flex gap-2"><span class="mt-0.5 text-amber-700" aria-hidden="true">•</span><span>Delivered through in-app notification, email, and SMS as standard.</span></li>
              <li class="flex gap-2"><span class="mt-0.5 text-amber-700" aria-hidden="true">•</span><span>Category-specific alerts so you only get what you subscribed for.</span></li>
            </ul>
          </div>

          <p v-if="errorMessage" class="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{{ errorMessage }}</p>

          <button type="submit" :disabled="isSubmitting" class="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-60">
            <span v-if="!isSubmitting">Subscribe for GHS {{ totalAmount.toFixed(2) }}/month</span>
            <span v-else class="flex items-center gap-2">
              <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
              Submitting…
            </span>
          </button>

          <p class="mt-3 text-center text-[11px] leading-5 text-stone-500">
            By subscribing, you agree to be contacted about payment and to receive the content alerts you selected.
          </p>
        </div>
      </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { Dialog, DialogPanel, TransitionRoot, TransitionChild } from '@headlessui/vue';
import {
  CONTENT_ALERT_CHANNELS,
  CONTENT_ALERT_PRICE_GHS,
  CONTENT_ALERT_PRICE_LABEL,
  PREMIUM_CONTENT_CATEGORIES,
  normalizeContentSelection,
  type ContentAlertChannel,
  type ContentCategoryId,
} from '~/utils/contentCategories';
import { useBasicAuthStore } from '~/stores/basic-user-auth';
import { useContentAlerts } from '~/composables/useContentAlerts';

const props = defineProps<{
  initialCategoryIds?: ContentCategoryId[];
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'submitted', payload: { reference: string }): void;
}>();

const auth = useBasicAuthStore();
const { saveRecord } = useContentAlerts();

const selectedCategories = ref<ContentCategoryId[]>(
  normalizeContentSelection((props.initialCategoryIds && props.initialCategoryIds.length ? props.initialCategoryIds : PREMIUM_CONTENT_CATEGORIES.map((c) => c.id)) as string[])
    .filter((id) => PREMIUM_CONTENT_CATEGORIES.some((c) => c.id === id)) as ContentCategoryId[]
);
const standardChannelIds = CONTENT_ALERT_CHANNELS.map((c) => c.id) as ContentAlertChannel[];
const standardChannelLabels = CONTENT_ALERT_CHANNELS.map((c) => c.label).join(', ');

const initialName = computed(() => {
  const user: any = auth.user;
  const name = user?.idTokenClaims?.name || [user?.givenName, user?.surname].filter(Boolean).join(' ') || '';
  return String(name || '').trim();
});
const initialEmail = computed(() => {
  const user: any = auth.user;
  return String(user?.email || user?.idTokenClaims?.email || '').trim();
});

const form = reactive({
  fullName: initialName.value,
  email: initialEmail.value,
  phoneNumber: '',
});

const touched = ref(false);
const isSubmitting = ref(false);
const errorMessage = ref('');

const submitted = ref(false);
const submittedReference = ref('');
const submittedCategoryLabels = ref('');
const submittedChannels = ref('');
const submittedEmail = ref('');
const submittedPhone = ref('');
const submittedAmount = ref(0);



const totalAmount = computed(() => Math.max(0, selectedCategories.value.length) * CONTENT_ALERT_PRICE_GHS);

function handleClose() {
  if (isSubmitting.value) return;
  emit('close');
}

function validate(): string | null {
  if (!selectedCategories.value.length) return 'Select at least one premium category to subscribe to.';
  const fullName = form.fullName.trim();
  const email = form.email.trim();
  const phone = form.phoneNumber.trim();
  if (fullName.length < 2) return 'Enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
  if (phone.replace(/\D/g, '').length < 7) return 'Enter a valid phone number.';
  return null;
}

async function submit() {
  touched.value = true;
  errorMessage.value = '';
  const validationError = validate();
  if (validationError) {
    errorMessage.value = validationError;
    return;
  }

  isSubmitting.value = true;
  try {
    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      phoneNumber: form.phoneNumber.trim(),
      categoryIds: selectedCategories.value,
      channels: [...standardChannelIds],
    };

    const response = await $fetch<{ success: boolean; result: { reference: string; amountGhs: number; status: string } }>('/api/v1/content-alerts/subscribe', {
      method: 'POST',
      body: payload,
    });

    const reference = response?.result?.reference || `CA-${Date.now()}`;
    const amountGhs = Number(response?.result?.amountGhs ?? totalAmount.value);

    saveRecord({
      reference,
      categoryIds: [...selectedCategories.value],
      channels: [...standardChannelIds],
      email: payload.email,
      phoneNumber: payload.phoneNumber,
      fullName: payload.fullName,
      amountGhs,
      status: 'pending_payment',
      createdAt: new Date().toISOString(),
    });

    submittedReference.value = reference;
    submittedCategoryLabels.value = PREMIUM_CONTENT_CATEGORIES
      .filter((c) => selectedCategories.value.includes(c.id))
      .map((c) => c.label)
      .join(', ');
    submittedChannels.value = standardChannelLabels;
    submittedEmail.value = payload.email;
    submittedPhone.value = payload.phoneNumber;
    submittedAmount.value = amountGhs;
    submitted.value = true;
    emit('submitted', { reference });
  } catch (err: any) {
    errorMessage.value = err?.data?.statusMessage || err?.message || 'Could not submit your subscription request. Please try again.';
  } finally {
    isSubmitting.value = false;
  }
}
</script>
