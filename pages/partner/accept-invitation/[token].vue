<template>
  <div class="bg-slate-900 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
    <!-- Decorative backgrounds (matches the partner sign-in screen) -->
    <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5"></div>
    <div class="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl"></div>
    <div class="absolute bottom-0 left-0 -mb-16 -ml-16 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl"></div>

    <div class="max-w-md w-full relative z-10 animate-fade-in">
      <div class="text-center mb-10">
        <NuxtLink to="/partners" class="inline-flex items-center group">
          <div class="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10 group-hover:bg-white/10 transition-colors">
            <BuildingOfficeIcon class="h-7 w-7 text-primary-500" />
          </div>
        </NuxtLink>
        <h2 class="mt-6 text-4xl font-extrabold text-white tracking-tight">Partner Portal</h2>
        <p class="mt-2 text-slate-400 text-lg">Institutional Invitation</p>
      </div>

      <div class="bg-slate-800/50 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/10 overflow-hidden">
        <div class="p-8 sm:p-10">

          <!-- ══ 1. Verifying the invitation token ═══════════════════════ -->
          <div v-if="status === 'verifying'" class="py-10 text-center">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10 border border-primary-500/20">
              <svg class="h-8 w-8 animate-spin text-primary-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <h3 class="mt-6 text-xl font-bold text-white">Verifying your invitation…</h3>
            <p class="mt-2 text-sm text-slate-400">Please hold on while we confirm your invitation link.</p>
          </div>

          <!-- ══ 2. Invalid / expired / already used invitation ══════════ -->
          <div v-else-if="status === 'invalid'" class="py-4 text-center">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 border border-red-500/20">
              <ExclamationTriangleIcon class="h-8 w-8 text-red-400" />
            </div>
            <h3 class="mt-6 text-xl font-bold text-white">{{ invalidHeading }}</h3>
            <p class="mt-2 text-sm text-slate-400 break-words">{{ invalidMessage }}</p>

            <div class="mt-8 space-y-3">
              <button
                type="button"
                class="w-full flex justify-center items-center py-4 px-4 rounded-2xl text-base font-bold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all transform hover:scale-[1.02] active:scale-95 cursor-pointer"
                @click="goToLogin"
              >
                Go to Sign In
              </button>
              <button
                type="button"
                class="w-full flex justify-center items-center py-3 px-4 rounded-2xl text-sm font-bold text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors cursor-pointer"
                @click="retryVerification"
              >
                Try Again
              </button>
            </div>

            <p class="mt-6 text-xs text-slate-500">
              Need a new invitation? Contact your partner administrator to be re-invited.
            </p>
          </div>

          <!-- ══ 3. Accept invitation & set password ════════════════════ -->
          <div v-else-if="status === 'ready'">
            <!-- Invitation summary -->
            <div class="mb-8">
              <h3 class="text-xl font-bold text-white">Accept Invitation</h3>
              <p class="mt-1 text-sm text-slate-400">
                Set a password to activate your partner admin account.
              </p>
            </div>

            <div class="rounded-2xl bg-slate-900/50 border border-white/10 p-4 mb-6">
              <div class="flex items-start gap-3">
                <div class="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 text-sm font-bold text-white">
                  {{ initials }}
                </div>
                <div class="min-w-0">
                  <p class="truncate text-sm font-bold text-white">{{ fullName }}</p>
                  <p class="truncate text-xs text-slate-400">{{ invitation.email }}</p>
                  <p class="mt-1 inline-flex items-center gap-1.5 rounded-md bg-primary-500/10 px-2 py-0.5 text-[11px] font-semibold text-primary-300 ring-1 ring-inset ring-primary-500/20">
                    <BuildingOfficeIcon class="h-3.5 w-3.5" />
                    {{ invitation.partnerName }}
                  </p>
                </div>
              </div>
              <dl v-if="invitation.expiresAt" class="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <dt class="text-slate-400">Invitation expires</dt>
                <dd class="font-semibold text-slate-200">{{ formatExpiry(invitation.expiresAt) }}</dd>
              </dl>
            </div>

            <form @submit.prevent="handleAccept" class="space-y-5" novalidate>
              <!-- Password -->
              <div>
                <label for="password" class="block text-sm font-bold text-slate-300 mb-2">New Password</label>
                <div class="relative group">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <LockClosedIcon class="h-5 w-5 text-slate-500 group-focus-within:text-primary-500 transition-colors" />
                  </div>
                  <input
                    id="password"
                    v-model="form.password"
                    :type="showPassword ? 'text' : 'password'"
                    autocomplete="new-password"
                    required
                    class="block w-full pl-11 pr-12 py-4 rounded-2xl bg-slate-900/50 border-white/10 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:text-sm transition-all shadow-inner"
                    :class="errors.password ? 'ring-1 ring-red-500/60' : ''"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 focus:outline-none cursor-pointer"
                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                    @click="showPassword = !showPassword"
                  >
                    <EyeIcon v-if="!showPassword" class="h-5 w-5" />
                    <EyeSlashIcon v-else class="h-5 w-5" />
                  </button>
                </div>
                <p v-if="errors.password" class="mt-2 flex items-center gap-1 text-xs font-semibold text-red-400">
                  <ExclamationTriangleIcon class="h-3.5 w-3.5" />
                  {{ errors.password }}
                </p>
              </div>

              <!-- Confirm password -->
              <div>
                <label for="confirmPassword" class="block text-sm font-bold text-slate-300 mb-2">Confirm Password</label>
                <div class="relative group">
                  <div class="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <LockClosedIcon class="h-5 w-5 text-slate-500 group-focus-within:text-primary-500 transition-colors" />
                  </div>
                  <input
                    id="confirmPassword"
                    v-model="form.confirmPassword"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    autocomplete="new-password"
                    required
                    class="block w-full pl-11 pr-12 py-4 rounded-2xl bg-slate-900/50 border-white/10 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:text-sm transition-all shadow-inner"
                    :class="errors.confirmPassword ? 'ring-1 ring-red-500/60' : ''"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-slate-300 focus:outline-none cursor-pointer"
                    :aria-label="showConfirmPassword ? 'Hide password confirmation' : 'Show password confirmation'"
                    @click="showConfirmPassword = !showConfirmPassword"
                  >
                    <EyeIcon v-if="!showConfirmPassword" class="h-5 w-5" />
                    <EyeSlashIcon v-else class="h-5 w-5" />
                  </button>
                </div>
                <p v-if="errors.confirmPassword" class="mt-2 flex items-center gap-1 text-xs font-semibold text-red-400">
                  <ExclamationTriangleIcon class="h-3.5 w-3.5" />
                  {{ errors.confirmPassword }}
                </p>
              </div>

              <!-- Password requirements -->
              <ul class="space-y-1.5 rounded-2xl bg-slate-900/40 border border-white/10 px-4 py-3">
                <li
                  v-for="rule in passwordRules"
                  :key="rule.id"
                  class="flex items-center gap-2 text-xs font-medium"
                  :class="rule.met ? 'text-green-400' : 'text-slate-400'"
                >
                  <CheckCircleIcon v-if="rule.met" class="h-3.5 w-3.5 flex-none" />
                  <span v-else class="h-1.5 w-1.5 flex-none rounded-full bg-slate-600"></span>
                  {{ rule.label }}
                </li>
              </ul>

              <!-- API error -->
              <div
                v-if="apiError"
                class="rounded-2xl bg-red-500/10 border border-red-500/20 p-4 flex items-start gap-3"
                role="alert"
              >
                <ExclamationTriangleIcon class="h-5 w-5 flex-none text-red-400 mt-0.5" />
                <p class="text-xs font-semibold text-red-300 break-words">{{ apiError }}</p>
              </div>

              <button
                type="submit"
                :disabled="isSubmitting || !formValid"
                :title="submitDisabledReason || ''"
                class="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-2xl shadow-xl text-lg font-bold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <svg v-if="isSubmitting" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {{ isSubmitting ? 'Accepting Invitation…' : 'Accept Invitation & Set Password' }}
              </button>
            </form>
          </div>

          <!-- ══ 4. Accepted ════════════════════════════════════════════ -->
          <div v-else-if="status === 'accepted'" class="py-4 text-center">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 border border-green-500/20">
              <CheckCircleIcon class="h-8 w-8 text-green-400" />
            </div>
            <h3 class="mt-6 text-xl font-bold text-white">Invitation Accepted</h3>
            <p class="mt-2 text-sm text-slate-400">
              {{ acceptanceMessage }}
            </p>

            <div class="mt-6 rounded-2xl bg-slate-900/50 border border-white/10 p-4 text-left">
              <p class="truncate text-sm font-bold text-white">{{ accepted?.email || invitation.email }}</p>
              <p class="mt-1 text-xs text-slate-400">{{ accepted?.partnerName || invitation.partnerName }}</p>
              <p v-if="accepted?.requireTwoFactorAuth" class="mt-2 inline-flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2 py-1 text-[11px] font-semibold text-amber-300 ring-1 ring-inset ring-amber-500/20">
                <ShieldCheckIcon class="h-3.5 w-3.5" />
                Two-factor authentication is required on your account
              </p>
            </div>

            <button
              type="button"
              class="mt-8 w-full flex justify-center items-center py-4 px-4 rounded-2xl text-lg font-bold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all transform hover:scale-[1.02] active:scale-95 cursor-pointer"
              @click="goToLogin"
            >
              Continue to Sign In
            </button>
            <p class="mt-3 text-xs text-slate-500">Redirecting you to sign in…</p>
          </div>

        </div>
      </div>

      <p class="text-center mt-12 text-slate-500 text-xs">
        &copy; 2026 Graphic NewsPlus Institutional. All rights reserved.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import {
  BuildingOfficeIcon,
  LockClosedIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
} from '@heroicons/vue/24/outline'
import { verifyPartnerInvitation, acceptPartnerInvitation } from '~/services/auth'

definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Accept Partner Invitation - Graphic NewsPlus',
  meta: [
    { name: 'description', content: 'Accept your Graphic NewsPlus partner portal invitation and set your password.' },
    { name: 'robots', content: 'noindex, nofollow' },
  ],
})

const route = useRoute()
const router = useRouter()
const { $toast } = useNuxtApp()

type PageStatus = 'verifying' | 'invalid' | 'ready' | 'accepted'
const status = ref<PageStatus>('verifying')

/** The raw invitation token from `/partner/accept-invitation/{token}`. */
const token = computed(() => {
  const param = route.params.token
  const value = Array.isArray(param) ? param[0] : (param || route.query.token || '')
  return typeof value === 'string' ? decodeURIComponent(value).trim() : ''
})

// Verification result
const invitation = reactive({
  invitationId: '',
  partnerId: '',
  partnerName: '',
  email: '',
  firstName: '',
  lastName: '',
  status: '',
  expiresAt: '',
})

const invalidHeading = ref('Invitation could not be verified')
const invalidMessage = ref('')

// Acceptance result
const accepted = ref<any>(null)
const acceptanceMessage = ref('')

// Form
const form = reactive({
  password: '',
  confirmPassword: '',
})

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isSubmitting = ref(false)
const apiError = ref('')
const errors = reactive({
  password: '',
  confirmPassword: '',
})

let redirectTimer: ReturnType<typeof setTimeout> | null = null

// ── Presentation helpers ──────────────────────────────────────────────────────
const fullName = computed(
  () => `${invitation.firstName} ${invitation.lastName}`.trim() || invitation.email || 'Partner Admin'
)

const initials = computed(() => {
  const first = invitation.firstName?.trim().charAt(0) || ''
  const last = invitation.lastName?.trim().charAt(0) || invitation.email?.trim().charAt(0) || ''
  return (first + last).toUpperCase() || '?'
})

const formatExpiry = (value: string) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ── Password rules ────────────────────────────────────────────────────────────
const passwordRules = computed(() => [
  { id: 'length', label: 'At least 8 characters', met: form.password.length >= 8 },
  { id: 'case', label: 'Upper and lower case letters', met: /[a-z]/.test(form.password) && /[A-Z]/.test(form.password) },
  { id: 'number', label: 'At least one number', met: /\d/.test(form.password) },
  { id: 'match', label: 'Passwords match', met: Boolean(form.password) && form.password === form.confirmPassword },
])

const formValid = computed(() => passwordRules.value.every(rule => rule.met))

const submitDisabledReason = computed(() => {
  if (isSubmitting.value) return 'Submitting…'
  if (formValid.value) return ''
  return passwordRules.value.find(rule => !rule.met)?.label || 'Complete the password fields.'
})

// ── Verification ──────────────────────────────────────────────────────────────
const verify = async () => {
  apiError.value = ''

  if (!token.value) {
    status.value = 'invalid'
    invalidHeading.value = 'Missing invitation token'
    invalidMessage.value =
      'This link is incomplete. Please open the full invitation link from your email.'
    return
  }

  status.value = 'verifying'

  try {
    const response = await verifyPartnerInvitation(token.value)
    const result = response?.result

    if (!response?.success || !result) {
      status.value = 'invalid'
      invalidHeading.value = 'Invitation could not be verified'
      invalidMessage.value =
        response?.message || 'This invitation link is invalid or has expired.'
      return
    }

    Object.assign(invitation, {
      invitationId: result.invitationId || '',
      partnerId: result.partnerId || '',
      partnerName: result.partnerName || '',
      email: result.email || '',
      firstName: result.firstName || '',
      lastName: result.lastName || '',
      status: result.status || '',
      expiresAt: result.expiresAt || '',
    })

    // A token can verify but no longer be acceptable (already used, revoked, expired).
    if (invitation.status && invitation.status.toLowerCase() !== 'pending') {
      status.value = 'invalid'
      invalidHeading.value =
        invitation.status.toLowerCase() === 'accepted' ? 'Invitation already accepted' : 'Invitation is no longer active'
      invalidMessage.value =
        invitation.status.toLowerCase() === 'accepted'
          ? 'This invitation has already been used. Please sign in, or ask your administrator for a new invitation.'
          : `This invitation is marked as “${invitation.status}” and can no longer be accepted.`
      return
    }

    status.value = 'ready'
  } catch (err: any) {
    status.value = 'invalid'
    invalidHeading.value = 'Invitation could not be verified'
    invalidMessage.value =
      err?.data?.message ||
      err?.data?.statusMessage ||
      err?.statusMessage ||
      err?.message ||
      'This invitation link is invalid or has expired. Please request a new invitation.'
  }
}

const retryVerification = () => verify()

// ── Acceptance ────────────────────────────────────────────────────────────────
const validate = () => {
  errors.password = ''
  errors.confirmPassword = ''
  apiError.value = ''

  if (!form.password) {
    errors.password = 'Password is required.'
  } else if (form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }

  if (!form.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  return !errors.password && !errors.confirmPassword
}

const goToLogin = async () => {
  if (redirectTimer) {
    clearTimeout(redirectTimer)
    redirectTimer = null
  }
  await navigateTo('/partners/account/login')
}

const handleAccept = async () => {
  if (isSubmitting.value || !validate()) return

  isSubmitting.value = true

  try {
    const response = await acceptPartnerInvitation({
      token: token.value,
      password: form.password,
      confirmPassword: form.confirmPassword,
    })

    if (response?.success) {
      accepted.value = response.result || null
      acceptanceMessage.value =
        response.message ||
        'Your account is ready. You can now sign in with your email and new password.'
      status.value = 'accepted'
      $toast?.success?.(response.message || 'Invitation accepted successfully.')

      // Give the invitee a moment to read the confirmation, then send them to sign in.
      redirectTimer = setTimeout(() => {
        goToLogin()
      }, 4000)
      return
    }

    apiError.value = response?.message || 'Unable to accept the invitation. Please try again.'
  } catch (err: any) {
    apiError.value =
      err?.data?.message ||
      err?.data?.statusMessage ||
      err?.statusMessage ||
      err?.message ||
      'An unexpected error occurred. Please try again.'
  } finally {
    isSubmitting.value = false
  }
}

onMounted(() => {
  verify()
})

onBeforeUnmount(() => {
  if (redirectTimer) clearTimeout(redirectTimer)
})
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.6s ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

input {
  @apply placeholder-slate-500;
}
</style>
