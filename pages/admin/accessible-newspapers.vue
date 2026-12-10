<template>
  <div class="max-w-8xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
    <!-- Header -->
    <div class="sm:flex sm:items-center sm:justify-between mb-8">
      <div>
        <h1 class="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
          Accessible Newspapers
        </h1>
        <p class="mt-2 text-sm text-gray-700">
          All the newspaper editions this subscriber has access to, and how that access was granted
        </p>
      </div>
      <div class="mt-4 sm:ml-16 sm:mt-0 sm:flex-none">
        <NuxtLink
          to="/admin/subscribers"
          class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
        >
          ← Back to Subscribers
        </NuxtLink>
      </div>
    </div>

    <!-- Subscriber Summary Hero -->
    <div v-if="accessProfile" class="mb-8 overflow-hidden rounded-2xl shadow-md ring-1 ring-gray-900/10">
      <!-- Identity band -->
      <div class="bg-gradient-to-r from-slate-900 via-slate-800 to-primary-900 px-6 py-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div
              class="h-16 w-16 rounded-2xl bg-white/10 ring-2 ring-white/25 flex items-center justify-center text-white text-2xl font-bold shadow-inner"
            >
              {{ profileInitials }}
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-2xl font-bold text-white tracking-tight">
                  {{ accessProfile.firstName }} {{ accessProfile.lastName }}
                </h2>
                <span
                  class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="
                    accessProfile.isActive
                      ? 'bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-300/40'
                      : 'bg-red-400/20 text-red-100 ring-1 ring-red-300/40'
                  "
                >
                  {{ accessProfile.isActive ? 'Active' : 'Inactive' }}
                </span>
                <span
                  class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-white/10 text-white ring-1 ring-white/25"
                >
                  {{ accountTypeLabel(accessProfile) }}
                </span>
              </div>
              <p class="mt-1.5 text-sm text-white/70">
                {{ accessProfile.email }}
                <span v-if="accessProfile.phoneNumber"> · {{ accessProfile.phoneNumber }}</span>
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <NuxtLink
              :to="`/admin/partners/${accessProfile.partnerId}/subscribers`"
              v-if="accessProfile.partnerId"
              class="text-xs font-semibold text-white/80 hover:text-white underline underline-offset-4"
            >
              View {{ accessProfile.partnerName }} seats →
            </NuxtLink>

            <!-- Subscriber switcher (searchable) -->
            <div class="flex w-full items-center gap-2 sm:w-auto">
              <label for="subscriber-switcher" class="shrink-0 text-xs font-medium text-white/60">Subscriber</label>
              <div class="w-full min-w-0 sm:w-72">
                <VueMultiselect
                  id="subscriber-switcher"
                  :model-value="selectedSubscriber"
                  :options="subscriberOptions"
                  :multiple="false"
                  :searchable="true"
                  :internal-search="true"
                  :close-on-select="true"
                  :clear-on-select="false"
                  :allow-empty="false"
                  :show-labels="false"
                  :loading="isLoadingSubscribers"
                  :disabled="isLoadingSubscribers"
                  :max-height="320"
                  :custom-label="subscriberOptionLabel"
                  track-by="id"
                  placeholder="Search subscribers…"
                  select-label="Select"
                  deselect-label=""
                  noOptions="All subscribers loaded"
                  noResult="No subscriber matches that search"
                  class="subscriber-multiselect"
                  @select="onSubscriberSelect"
                >
                  <template #option="{ option }">
                    <div class="flex min-w-0 flex-col py-0.5 text-left">
                      <span class="subscriber-option-name truncate text-sm font-semibold text-gray-900">
                        {{ option.firstName }} {{ option.lastName }}
                      </span>
                      <span class="subscriber-option-email truncate text-xs text-gray-500">{{ option.email }}</span>
                    </div>
                  </template>
                  <template #singleLabel="{ option }">
                    <span class="block truncate text-sm text-white">
                      {{ option.firstName }} {{ option.lastName }}
                    </span>
                  </template>
                  <template #noResult>
                    <span class="block px-3 py-2 text-sm text-gray-500">No subscriber matches that search.</span>
                  </template>
                  <template #noOptions>
                    <span class="block px-3 py-2 text-sm text-gray-500">All subscribers are already loaded.</span>
                  </template>
                </VueMultiselect>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Plan details strip -->
      <dl class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 bg-white">
        <div class="px-6 py-5">
          <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Subscription Package</dt>
          <dd class="mt-1.5 text-lg font-bold text-gray-900 leading-tight">
            {{ accessProfile.subscription ? accessProfile.subscription.planName : 'No Active Plan' }}
          </dd>
          <p class="mt-0.5 text-xs text-gray-500">
            {{ accessProfile.subscription ? accessProfile.subscription.pricing : 'Pay-as-you-go reader' }}
          </p>
        </div>

        <div class="px-6 py-5">
          <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Billing Cycle</dt>
          <dd class="mt-1.5 text-lg font-bold text-gray-900 capitalize leading-tight">
            {{ accessProfile.subscription ? accessProfile.subscription.billingCycle : '—' }}
          </dd>
          <p class="mt-0.5 text-xs text-gray-500">
            <template v-if="accessProfile.subscription">
              {{ accessProfile.subscription.subscriptionPlanDescription }}
            </template>
            <template v-else>Single-copy &amp; promo access only</template>
          </p>
        </div>

        <div class="px-6 py-5">
          <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Access Window</dt>
          <dd class="mt-1.5 text-sm font-semibold text-gray-900">
            <template v-if="accessProfile.subscription">
              {{ longDateFormat(accessProfile.subscription.startDate) }} —
              {{ longDateFormat(accessProfile.subscription.endDate) }}
            </template>
            <template v-else>Unlimited</template>
          </dd>
          <div v-if="accessProfile.subscription" class="mt-2">
            <div class="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="windowProgressPct >= 100 ? 'bg-red-500' : windowProgressPct >= 85 ? 'bg-amber-500' : 'bg-primary-600'"
                :style="{ width: Math.min(windowProgressPct, 100) + '%' }"
              />
            </div>
            <p class="mt-1 text-[11px] text-gray-400">
              {{ Math.min(Math.round(windowProgressPct), 100) }}% of access window elapsed
            </p>
          </div>
        </div>

        <div class="px-6 py-5">
          <dt class="text-[11px] font-semibold uppercase tracking-wider text-gray-400">Subscriber Since</dt>
          <dd class="mt-1.5 text-lg font-bold text-gray-900 leading-tight">
            {{ longDateFormat(accessProfile.createdAt) }}
          </dd>
          <p class="mt-0.5 text-xs text-gray-500">
            Last active {{ longDateAndTimeFormat(accessProfile.lastActive) }}
          </p>
        </div>
      </dl>
    </div>

    <!-- Filters Toggle -->
    <div class="flex justify-end mb-4">
      <button
        @click="showFilters = !showFilters"
        type="button"
        class="inline-flex items-center gap-x-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
      >
        <FunnelIcon class="-ml-0.5 h-5 w-5 text-gray-400" aria-hidden="true" />
        {{ showFilters ? 'Hide filters' : 'Show filters' }}
      </button>
    </div>

    <!-- Filters -->
    <div
      v-show="showFilters"
      class="mb-8 grid grid-cols-1 gap-y-4 sm:grid-cols-2 md:grid-cols-4 gap-x-4 bg-gray-50 p-4 rounded-lg animate-fadeIn"
    >
      <!-- Search -->
      <div class="flex flex-col">
        <label class="block text-sm font-medium text-gray-700 mb-1">Search</label>
        <div class="relative rounded-md shadow-sm">
          <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <MagnifyingGlassIcon class="h-5 w-5 text-gray-400" aria-hidden="true" />
          </div>
          <input
            type="text"
            v-model="filters.query"
            class="block w-full rounded-md border-0 py-1.5 pl-10 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
            placeholder="Search title, edition..."
          />
        </div>
      </div>

      <!-- Publication -->
      <div class="flex flex-col">
        <label class="block text-sm font-medium text-gray-700 mb-1">Publication</label>
        <select
          v-model="filters.publicationId"
          class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
        >
          <option value="">All Publications</option>
          <option v-for="pub in publicationOptions" :key="pub.id" :value="pub.id">{{ pub.name }}</option>
        </select>
      </div>

      <!-- Access Type -->
      <div class="flex flex-col">
        <label class="block text-sm font-medium text-gray-700 mb-1">Access Type</label>
        <select
          v-model="filters.accessType"
          class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
        >
          <option value="">All Access Types</option>
          <option v-for="opt in accessTypeOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
      </div>

      <!-- Status -->
      <div class="flex flex-col">
        <label class="block text-sm font-medium text-gray-700 mb-1">Status</label>
        <select
          v-model="filters.status"
          class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
        >
          <option value="">All Statuses</option>
          <option v-for="opt in accessStatusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
      </div>

      <!-- Publication Date Range -->
      <div class="flex flex-col">
        <label class="block text-sm font-medium text-gray-700 mb-1">Publication Date</label>
        <div class="flex items-center space-x-2 bg-white rounded-md ring-1 ring-inset ring-gray-300 px-2 py-1.5 shadow-sm">
          <input
            type="date"
            v-model="filters.startDate"
            class="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6"
          />
          <span class="text-gray-400 text-sm">to</span>
          <input
            type="date"
            v-model="filters.endDate"
            class="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6"
          />
        </div>
      </div>

      <!-- Pricing -->
      <div class="flex flex-col">
        <label class="block text-sm font-medium text-gray-700 mb-1">Pricing</label>
        <select
          v-model="filters.isFree"
          class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
        >
          <option value="">Free &amp; Paid</option>
          <option v-for="opt in freeAccessOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
      </div>

      <!-- Archive State -->
      <div class="flex flex-col">
        <label class="block text-sm font-medium text-gray-700 mb-1">Archive State</label>
        <select
          v-model="filters.isArchived"
          class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
        >
          <option value="">All Editions</option>
          <option v-for="opt in editionStatusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
      </div>

      <!-- Filter Actions -->
      <div class="flex items-end gap-2 sm:col-span-2">
        <button
          @click="applyFilters"
          type="button"
          :disabled="isShimmerLoading"
          class="relative flex-1 rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:opacity-60"
        >
          Search
          <!-- Filters changed but not yet applied -->
          <span
            v-if="hasPendingFilterChanges"
            class="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-white"
            aria-hidden="true"
          />
        </button>
        <button
          @click="resetFilters"
          type="button"
          class="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 flex-1"
        >
          Reset
        </button>
      </div>
    </div>

    <!-- Access List -->
    <div class="bg-white shadow-sm ring-1 ring-gray-900/5 sm:rounded-xl overflow-visible min-h-[450px]">
      <table class="min-w-full divide-y divide-gray-300">
        <thead class="bg-gray-50">
          <tr>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Newspaper</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Publication</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Publication Date</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Price</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Access Type</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Granted Via</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Access Window</th>
            <th scope="col" class="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Status</th>
            <th scope="col" class="relative py-3.5 pl-3 pr-4 sm:pr-6">
              <span class="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200 bg-white">
          <tr v-if="isShimmerLoading" class="animate-pulse">
            <td colspan="9" class="px-3 py-10 text-center text-sm text-gray-500">
              <div class="flex justify-center items-center space-x-2">
                <div class="w-4 h-4 bg-gray-300 rounded-full animate-bounce"></div>
                <div class="w-4 h-4 bg-gray-300 rounded-full animate-bounce delay-75"></div>
                <div class="w-4 h-4 bg-gray-300 rounded-full animate-bounce delay-150"></div>
              </div>
            </td>
          </tr>

          <tr v-else-if="accessRows.length === 0">
            <td colspan="9" class="px-3 py-10 text-center text-gray-500">
              <p class="text-sm">
                No newspaper editions match this subscriber &amp; filter combination.
              </p>
              <button
                type="button"
                class="mt-2 text-primary-600 hover:text-primary-500 text-sm font-medium cursor-pointer"
                @click="resetFilters"
              >
                Reset filters to see everything
              </button>
            </td>
          </tr>

          <tr v-else v-for="row in accessRows" :key="row.id" class="hover:bg-gray-50 transition-colors">
            <!-- Newspaper -->
            <td class="px-3 py-4 text-sm">
              <div class="flex items-center">
                <div
                  class="h-14 w-10 flex-shrink-0 rounded overflow-hidden mr-3 border border-gray-200 flex items-center justify-center text-white text-[10px] font-bold"
                  :style="{ background: publicationColor(row.newspaper.publicationId) }"
                >
                  {{ publicationInitials(row.newspaper.publicationName) }}
                </div>
                <div class="min-w-0">
                  <p class="font-medium text-gray-900 truncate max-w-[220px]" :title="row.newspaper.title">
                    {{ row.newspaper.title }}
                  </p>
                  <p class="text-xs text-gray-500">
                    Edition {{ row.newspaper.editionNumber }}
                    <span
                      v-if="row.newspaper.isPopular"
                      class="ml-1 inline-flex items-center rounded-md bg-orange-50 px-1.5 py-0.5 text-[10px] font-medium text-orange-700 ring-1 ring-inset ring-orange-600/20"
                    >
                      Popular
                    </span>
                  </p>
                </div>
              </div>
            </td>

            <!-- Publication -->
            <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
              {{ row.newspaper.publicationName }}
            </td>

            <!-- Publication Date -->
            <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
              {{ longDateFormat(row.newspaper.publishedDate) }}
            </td>

            <!-- Price -->
            <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
              <span v-if="row.newspaper.isFree" class="text-green-600 font-medium">Free</span>
              <span v-else>GHS {{ _currency(row.newspaper.price) }}</span>
            </td>

            <!-- Access Type -->
            <td class="whitespace-nowrap px-3 py-4 text-sm">
              <span
                class="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset"
                :class="accessTypeBadgeClass(row.accessType)"
              >
                {{ row.accessTypeLabel }}
              </span>
            </td>

            <!-- Granted Via -->
            <td class="px-3 py-4 text-sm text-gray-500">
              <p class="font-medium text-gray-800">{{ row.grantedVia }}</p>
              <p class="text-xs text-gray-400">{{ row.sourceReference }}</p>
            </td>

            <!-- Access Window -->
            <td class="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
              <p>{{ shortDateFormat(row.grantedAt) }} →</p>
              <p>{{ row.expiresAt ? shortDateFormat(row.expiresAt) : 'No expiry' }}</p>
            </td>

            <!-- Status -->
            <td class="whitespace-nowrap px-3 py-4 text-sm">
              <span
                class="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset"
                :class="accessStatusBadgeClass(row.accessStatus)"
              >
                {{ accessStatusLabel(row.accessStatus) }}
              </span>
            </td>

            <!-- Actions -->
            <td class="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
              <NuxtLink
                :to="`/newspapers/${row.newspaper.id}`"
                class="text-primary-600 hover:text-primary-500"
                target="_blank"
              >
                View Edition
              </NuxtLink>
            </td>
          </tr>
        </tbody>
      </table>

      <client-only>
        <SimplePagination
          :lower-bound="paginationParams.lowerBound"
          :upper-bound="paginationParams.upperBound"
          @on-page-changed="onPageChange"
          :page-no="filters.pageNo"
          :total-pages="paginationParams.totalPages"
          :total-count="paginationParams.totalCount"
          :disabled="isShimmerLoading"
        />
      </client-only>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/vue/24/outline'
import VueMultiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'
import { getSubscriberAccessDetails, getSubscriberNewspapers, getSubscribers, getPublications } from '~/services/admin'
import type { SubscriberNewspapersQuery } from '~/services/admin'
import { isEntitledEdition } from '~/models'
import type {
  SubscriberAccessDetails,
  SubscriberNewspaperAccessRow,
  SubscriberAccessStatus,
  SubscriberAccessSource,
  SubscriberSubscription,
  EntitledEdition,
  Subscriber,
} from '~/models'

const { $toast } = useNuxtApp()

definePageMeta({
  layout: 'admin',
  middleware: ['admin-auth']
})

useHead({
  title: 'Accessible Newspapers | Graphic News Plus'
})

const router = useRouter()
const route = useRoute()

// ─── Subscriber Selection ────────────────────────────────────────────────────
const selectedSubscriberId = ref('')
const accessProfile = ref<SubscriberAccessDetails | null>(null)

// Directory powering the subscriber switcher (real API).
const subscriberList = ref<Subscriber[]>([])
const isLoadingSubscribers = ref(false)
const subscriberOptions = computed(() => subscriberList.value)
const selectedSubscriber = computed<Subscriber | null>(
  () => subscriberList.value.find((sub: Subscriber) => sub.id === selectedSubscriberId.value) ?? null
)
// Also drives the picker's search matching, so include the email there too.
const subscriberOptionLabel = (sub: Subscriber) => `${sub.firstName} ${sub.lastName} ${sub.email}`

const onSubscriberSelect = async (subscriber: Subscriber | null) => {
  if (!subscriber) return
  await onSubscriberChange(subscriber.id)
}

const onSubscriberChange = async (subscriberId: string) => {
  selectedSubscriberId.value = subscriberId
  filters.pageNo = 1
  syncRoute()
  await loadSubscriberAccess(subscriberId)
}

const profileInitials = computed(() => {
  if (!accessProfile.value) return ''
  return `${accessProfile.value.firstName.charAt(0)}${accessProfile.value.lastName.charAt(0)}`.toUpperCase()
})

const windowProgressPct = computed(() => {
  const sub = accessProfile.value?.subscription
  if (!sub) return 0
  const start = new Date(sub.startDate).getTime()
  const end = new Date(sub.endDate).getTime()
  const now = Date.now()
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0
  return ((now - start) / (end - start)) * 100
})

// ─── Filters ─────────────────────────────────────────────────────────────────
const showFilters = ref(false)

// Mirrors the query params accepted by GET admin/get-subscriber-newspapers/{id}.
const filters = reactive({
  query: '',
  publicationId: '',
  accessType: '',
  status: '',
  isFree: '',
  isArchived: '',
  startDate: '',
  endDate: '',
  pageNo: 1,
  pageSize: 20,
})

// Publications come from the admin publication directory so the option list is
// not limited to whatever appears on the current page of results.
const publicationDirectory = ref<{ id: string; name: string }[]>([])
const publicationOptions = computed(() => {
  const map = new Map<string, string>()
  for (const pub of publicationDirectory.value) map.set(pub.id, pub.name)
  for (const row of accessRows.value) map.set(row.newspaper.publicationId, row.newspaper.publicationName)
  return Array.from(map, ([id, name]) => ({ id, name }))
})

const ACCESS_TYPE_LABELS: Record<SubscriberAccessSource, string> = {
  plan_entitlement: 'Plan Entitlement',
  single_copy_purchase: 'Single-Copy Purchase',
  promo_grant: 'Promo / Direct Grant',
  free_access: 'Free Access',
}

const accessTypeOptions = (Object.keys(ACCESS_TYPE_LABELS) as SubscriberAccessSource[]).map((value) => ({
  value,
  label: ACCESS_TYPE_LABELS[value],
}))

const accessStatusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'expiring_soon', label: 'Expiring Soon' },
  { value: 'expired', label: 'Expired' },
  { value: 'revoked', label: 'Revoked' },
]

const editionStatusOptions = [
  { value: 'true', label: 'Archived' },
  { value: 'false', label: 'Not Archived' },
]

const freeAccessOptions = [
  { value: 'true', label: 'Free' },
  { value: 'false', label: 'Paid' },
]

// ─── List State ──────────────────────────────────────────────────────────────
// The list is served (and paginated/filtered) by the API; nothing is filtered client-side.
const accessRows = ref<SubscriberNewspaperAccessRow[]>([])
const isShimmerLoading = ref(true)

const paginationParams = reactive({
  totalPages: 1,
  totalCount: 0,
  lowerBound: 0,
  upperBound: 0,
})



// Any filter edit makes the current list stale; nothing is fetched until Search.
const hasPendingFilterChanges = ref(false)
watch(
  () => ({ ...filters }),
  () => { hasPendingFilterChanges.value = true },
  { deep: true },
)

const syncRoute = () => {
  const filteredQuery = filterQueryParams({
    ...route.query,
    subscriberId: selectedSubscriberId.value,
    ...filters,
  })
  router.replace({ name: route.name ?? '', query: filteredQuery })
}

const onPageChange = async (pageNumber: number) => {
  filters.pageNo = pageNumber
  syncRoute()
  hasPendingFilterChanges.value = false
  await loadSubscriberNewspapers()
}

// The filtered endpoint is only hit from here (Search button / pagination), never
// on keystroke, so the first-load entitlements stay put until the admin searches.
const applyFilters = async () => {
  filters.pageNo = 1
  syncRoute()
  hasPendingFilterChanges.value = false
  await loadSubscriberNewspapers()
}

const resetFilters = async () => {
  filters.query = ''
  filters.publicationId = ''
  filters.accessType = ''
  filters.status = ''
  filters.isFree = ''
  filters.isArchived = ''
  filters.startDate = ''
  filters.endDate = ''
  filters.pageNo = 1
  syncRoute()
  // Back to the unfiltered view, which is the entitlement snapshot from first load.
  await loadEntitlementsFromAccessDetails(selectedSubscriberId.value)
  // The flag-resetting above re-triggers the deep watcher on the next tick.
  await nextTick()
  hasPendingFilterChanges.value = false
}

// ─── Data fetching (real admin API) ──────────────────────────────────────────
// Query params sent to GET admin/get-subscriber-newspapers/{id}.
const buildListQuery = (): SubscriberNewspapersQuery => ({
  query: filters.query.trim(),
  publicationId: filters.publicationId,
  accessType: filters.accessType,
  status: filters.status,
  isFree: filters.isFree,
  isArchived: filters.isArchived,
  startDate: filters.startDate,
  endDate: filters.endDate,
  pageNo: filters.pageNo,
  pageSize: filters.pageSize,
})

// Subscription-level state applied to every plan-entitlement row.
const deriveAccessStatus = (sub: SubscriberSubscription | null): SubscriberAccessStatus => {
  if (!sub || !sub.isActive) return 'expired'
  if (sub.daysRemaining <= 0) return 'expired'
  if (sub.daysRemaining <= 7) return 'expiring_soon'
  return 'active'
}

/** Maps the access-details payload's `newspaperEntitlements` into table rows (first load). */
const buildRowsFromEntitlements = (details: SubscriberAccessDetails | null): SubscriberNewspaperAccessRow[] => {
  if (!details) return []
  const sub = details.subscription
  if (!sub) return []
  const status = deriveAccessStatus(sub)

  return sub.newspaperEntitlements
    .filter(isEntitledEdition)
    .map((e: EntitledEdition): SubscriberNewspaperAccessRow => ({
      id: e.id,
      subscriberId: details.id,
      newspaperId: e.id,
      accessType: 'plan_entitlement',
      accessTypeLabel: 'Plan Entitlement',
      grantedVia: sub.planName,
      sourceReference: sub.subscriptionIdentifier,
      grantedAt: e.createdAt || sub.startDate,
      expiresAt: sub.endDate,
      revoked: false,
      accessStatus: status,
      newspaper: {
        id: e.id,
        title: e.title,
        slug: e.slug,
        price: e.price,
        isFree: e.isFree,
        publicationId: e.publicationId,
        publicationName: e.publicationName,
        editionNumber: e.editionNumber,
        isPopular: false,
        fullDescription: e.fullDescription,
        isPublished: e.isPublished,
        publishedDate: e.publicationDate,
        createdAt: e.createdAt,
      },
    }))
}

/**
 * The filtered endpoint returns a raw list of access records. Coerce each entry
 * so the table can render even if the payload nests the edition under
 * `newspaper`/`newspaperDetails` or omits the display labels.
 */
const normaliseAccessRow = (
  raw: any,
  fallback: { subscriberId: string; subscription: SubscriberSubscription | null },
): SubscriberNewspaperAccessRow => {
  const edition = raw?.newspaper ?? raw?.newspaperDetails ?? raw ?? {}
  const accessType: SubscriberAccessSource = raw?.accessType ?? raw?.accessSource ?? 'plan_entitlement'

  return {
    id: String(raw?.id ?? edition.id ?? edition.uniqueId ?? `${accessType}-${edition.id ?? Math.random()}`),
    subscriberId: raw?.subscriberId ?? fallback.subscriberId,
    newspaperId: raw?.newspaperId ?? edition.id ?? String(raw?.id ?? ''),
    accessType,
    accessTypeLabel: raw?.accessTypeLabel ?? ACCESS_TYPE_LABELS[accessType] ?? 'Plan Entitlement',
    grantedVia: raw?.grantedVia ?? fallback.subscription?.planName ?? '—',
    sourceReference: raw?.sourceReference ?? fallback.subscription?.subscriptionIdentifier ?? '',
    grantedAt: raw?.grantedAt ?? fallback.subscription?.startDate ?? edition.createdAt ?? '',
    expiresAt: raw?.expiresAt ?? fallback.subscription?.endDate ?? null,
    revoked: Boolean(raw?.revoked),
    accessStatus: raw?.accessStatus ?? deriveAccessStatus(fallback.subscription),
    newspaper: {
      id: edition.id ?? raw?.newspaperId ?? '',
      title: edition.title ?? raw?.newspaperTitle ?? 'Untitled edition',
      slug: edition.slug ?? '',
      price: edition.price ?? '0',
      isFree: Boolean(edition.isFree),
      publicationId: edition.publicationId ?? '',
      publicationName: edition.publicationName ?? '',
      editionNumber: edition.editionNumber ?? '',
      isPopular: Boolean(edition.isPopular),
      fullDescription: edition.fullDescription ?? '',
      isPublished: edition.isPublished !== false,
      publishedDate: edition.publicationDate ?? edition.publishedDate ?? '',
      createdAt: edition.createdAt ?? '',
    },
  }
}

// First load: seed the table from the access-details payload's entitlements.
const loadEntitlementsFromAccessDetails = async (subscriberId: string) => {
  if (!subscriberId) return
  try {
    const details = await getSubscriberAccessDetails(subscriberId)
    seedRowsFromAccessDetails(details)
  } catch (error) {
    console.error('Error loading subscriber access details', error)
  }
}

// Applies already-fetched access details to the table + pagination (no refetch).
const seedRowsFromAccessDetails = (details: SubscriberAccessDetails | null) => {
  accessRows.value = buildRowsFromEntitlements(details)
  paginationParams.totalCount = accessRows.value.length
  paginationParams.totalPages = Math.max(1, Math.ceil(accessRows.value.length / filters.pageSize))
  paginationParams.lowerBound = accessRows.value.length ? 1 : 0
  paginationParams.upperBound = Math.min(filters.pageSize, accessRows.value.length)
}

const loadSubscriberNewspapers = async () => {
  const subscriberId = selectedSubscriberId.value
  if (!subscriberId) {
    accessRows.value = []
    paginationParams.totalCount = 0
    paginationParams.totalPages = 1
    paginationParams.lowerBound = 0
    paginationParams.upperBound = 0
    isShimmerLoading.value = false
    return
  }

  isShimmerLoading.value = true
  try {
    const result = await getSubscriberNewspapers(subscriberId, buildListQuery())

    // The endpoint returns a raw list; tolerate a paginated envelope as well.
    const list = Array.isArray(result) ? result : (result as any)?.data ?? []
    const fallback = { subscriberId, subscription: accessProfile.value?.subscription ?? null }
    accessRows.value = (list as any[]).map((raw) => normaliseAccessRow(raw, fallback))

    if (Array.isArray(result)) {
      // Raw list: the API already applies the filters, so the list length is the result set.
      const total = accessRows.value.length
      paginationParams.totalCount = total
      paginationParams.totalPages = Math.max(1, Math.ceil(total / filters.pageSize))
      paginationParams.lowerBound = total ? 1 : 0
      paginationParams.upperBound = total
    } else {
      const paged = result as any
      paginationParams.totalCount = paged?.totalCount ?? accessRows.value.length
      paginationParams.totalPages = Math.max(1, paged?.totalPages ?? 1)
      paginationParams.lowerBound = paged?.lowerBound ?? 0
      paginationParams.upperBound = paged?.upperBound ?? accessRows.value.length
    }
  } catch (error) {
    console.error('Error loading subscriber newspapers', error)
    $toast.error('Unable to load this subscriber’s newspapers.')
    accessRows.value = []
    paginationParams.totalCount = 0
    paginationParams.totalPages = 1
    paginationParams.lowerBound = 0
    paginationParams.upperBound = 0
  } finally {
    isShimmerLoading.value = false
  }
}

// The profile band above the list comes from the access-details endpoint, and the
// table is seeded from that same payload's newspaperEntitlements.
const loadSubscriberAccess = async (subscriberId: string) => {
  if (!subscriberId) {
    accessProfile.value = null
    seedRowsFromAccessDetails(null)
    isShimmerLoading.value = false
    return
  }
  isShimmerLoading.value = true
  try {
    const details = await getSubscriberAccessDetails(subscriberId)
    accessProfile.value = details
    seedRowsFromAccessDetails(details)
    // A deep-linked subscriber may sit beyond the directory page we loaded, so
    // make sure the picker can resolve a label for it.
    if (details) ensureSubscriberInDirectory(details)
  } catch (error) {
    console.error('Error loading subscriber access details', error)
    $toast.error('Unable to load this subscriber’s access details.')
    accessProfile.value = null
    seedRowsFromAccessDetails(null)
  } finally {
    isShimmerLoading.value = false
  }
}

const loadPublicationDirectory = async () => {
  try {
    const result = await getPublications({ pageNo: 1, pageSize: 200 })
    publicationDirectory.value = (result?.data ?? []).map((pub: { id: string; name: string }) => ({
      id: pub.id,
      name: pub.name,
    }))
  } catch (error) {
    console.error('Error loading publications', error)
    publicationDirectory.value = []
  }
}

const loadSubscriberDirectory = async () => {
  isLoadingSubscribers.value = true
  try {
    const result = await getSubscribers({ pageNo: 1, pageSize: 500 })
    subscriberList.value = result.data ?? []
  } catch (error) {
    console.error('Error loading subscriber directory', error)
    $toast.error('Unable to load the subscriber directory.')
    subscriberList.value = []
  } finally {
    isLoadingSubscribers.value = false
  }
}

// A deep-linked subscriber may live beyond the first page of the directory, so
// seed the picker with the details we already fetched (no extra request).
const ensureSubscriberInDirectory = (details: SubscriberAccessDetails | null) => {
  if (!details) return
  if (subscriberList.value.some((sub: Subscriber) => sub.id === details.id)) return

  subscriberList.value = [
    {
      id: details.id,
      firstName: details.firstName,
      lastName: details.lastName,
      email: details.email,
      phoneNumber: details.phoneNumber,
      createdAt: details.createdAt,
      partnerId: details.partnerId,
      subscriptionPlanDescription: details.subscription?.subscriptionPlanDescription ?? '',
      isActve: details.isActive,
    },
    ...subscriberList.value,
  ]
}

// ─── Init (restore subscriberId/filters from query string, else first subscriber) ───
onMounted(async () => {
  await Promise.all([loadSubscriberDirectory(), loadPublicationDirectory()])

  const querySubscriberId = String(route.query.subscriberId || '')
  // Prefer a deep-linked subscriberId; fall back to the first directory entry.
  selectedSubscriberId.value = querySubscriberId || (subscriberList.value[0]?.id ?? '')

  if (typeof route.query.query === 'string') filters.query = route.query.query
  if (typeof route.query.publicationId === 'string') filters.publicationId = route.query.publicationId
  if (typeof route.query.accessType === 'string') filters.accessType = route.query.accessType
  if (typeof route.query.status === 'string') filters.status = route.query.status
  if (typeof route.query.isFree === 'string') filters.isFree = route.query.isFree
  if (typeof route.query.isArchived === 'string') filters.isArchived = route.query.isArchived
  if (typeof route.query.startDate === 'string') filters.startDate = route.query.startDate
  if (typeof route.query.endDate === 'string') filters.endDate = route.query.endDate
  if (typeof route.query.pageNo === 'string' && Number(route.query.pageNo) > 0) {
    filters.pageNo = Number(route.query.pageNo)
  }

  if (selectedSubscriberId.value) {
    // First load uses ONLY the access-details payload (newspaperEntitlements);
    // the filtered list endpoint is reserved for the Search button.
    await loadSubscriberAccess(selectedSubscriberId.value)
  } else {
    seedRowsFromAccessDetails(null)
    isShimmerLoading.value = false
  }
  hasPendingFilterChanges.value = false
})

// ─── Badge & Format Helpers ──────────────────────────────────────────────────
const accountTypeLabel = (sub: SubscriberAccessDetails | null) => {
  if (!sub) return 'Regular'
  if (sub.accountType === 'partner') return 'Partner Seat'
  if (sub.accountType === 'affiliate') return 'Affiliate Referral'
  return 'Regular'
}

const accessTypeBadgeClass = (type: SubscriberAccessSource) => {
  switch (type) {
    case 'plan_entitlement':
      return 'bg-blue-50 text-blue-700 ring-blue-600/20'
    case 'single_copy_purchase':
      return 'bg-indigo-50 text-indigo-700 ring-indigo-600/20'
    case 'promo_grant':
      return 'bg-amber-50 text-amber-700 ring-amber-600/20'
    default:
      return 'bg-green-50 text-green-700 ring-green-600/20'
  }
}

const accessStatusBadgeClass = (status: SubscriberAccessStatus) => {
  switch (status) {
    case 'active':
      return 'bg-green-50 text-green-700 ring-green-600/20'
    case 'expiring_soon':
      return 'bg-amber-50 text-amber-700 ring-amber-600/20'
    case 'expired':
      return 'bg-red-50 text-red-700 ring-red-600/20'
    default:
      return 'bg-gray-50 text-gray-700 ring-gray-600/20'
  }
}

const accessStatusLabel = (status: SubscriberAccessStatus) => {
  switch (status) {
    case 'expiring_soon':
      return 'Expiring Soon'
    default:
      return status.charAt(0).toUpperCase() + status.slice(1)
  }
}

const PUBLICATION_COLORS: Record<string, string> = {
  'pub-daily-graphic': '#b91c1c',
  'pub-graphic-business': '#b45309',
  'pub-the-mirror': '#7c3aed',
  'pub-graphic-sports': '#047857',
  'pub-graphic-showbiz': '#be185d',
  'pub-junior-graphic': '#0369a1',
}

const publicationColor = (publicationId: string) => PUBLICATION_COLORS[publicationId] || '#4b5563'

const publicationInitials = (name: string) =>
  name
    .split(' ')
    .map((w) => w.charAt(0))
    .join('')
    .slice(0, 3)
    .toUpperCase()
</script>

<style scoped>
/* Subscriber picker styled to sit inside the dark identity band. */
.subscriber-multiselect :deep(.multiselect__tags) {
  @apply min-h-[38px] cursor-pointer rounded-lg border-0 bg-white/10 py-1.5 pl-3 pr-8 text-sm text-white ring-1 ring-inset ring-white/25 transition;
}
.subscriber-multiselect :deep(.multiselect__tags:hover) {
  @apply bg-white/15;
}
.subscriber-multiselect :deep(.multiselect--active .multiselect__tags) {
  @apply ring-2 ring-white/50;
}
.subscriber-multiselect :deep(.multiselect__placeholder) {
  @apply mb-0 pl-0 pt-0 text-white/50;
}
.subscriber-multiselect :deep(.multiselect__single) {
  @apply mb-0 truncate bg-transparent pl-0 pt-0 text-white;
}
.subscriber-multiselect :deep(.multiselect__input) {
  @apply mb-0 bg-transparent pl-0 pt-0 text-white placeholder:text-white/50;
}
.subscriber-multiselect :deep(.multiselect__input::placeholder) {
  @apply text-white/50;
}
.subscriber-multiselect :deep(.multiselect__select) {
  @apply h-[38px] pt-1;
}
.subscriber-multiselect :deep(.multiselect__select::before) {
  @apply border-t-white/70;
}
.subscriber-multiselect :deep(.multiselect__content-wrapper) {
  @apply z-30 mt-1 overflow-hidden rounded-lg border-0 shadow-xl ring-1 ring-gray-900/10;
}
.subscriber-multiselect :deep(.multiselect__content) {
  @apply bg-white;
}
.subscriber-multiselect :deep(.multiselect__option) {
  @apply px-3 py-2;
}
.subscriber-multiselect :deep(.multiselect__option--highlight),
.subscriber-multiselect :deep(.multiselect__option--highlight::after) {
  @apply bg-primary-600 text-white;
}
.subscriber-multiselect :deep(.multiselect__option--selected) {
  @apply bg-primary-50 font-semibold text-primary-900;
}
.subscriber-multiselect :deep(.multiselect__option--selected.multiselect__option--highlight) {
  @apply bg-primary-600 text-white;
}
/* The highlight/hover colour is red, so row text must flip to white with a
   light email line; otherwise the dark slate text disappears on red. */
.subscriber-multiselect :deep(.multiselect__option--highlight .subscriber-option-name),
.subscriber-multiselect :deep(.multiselect__option--highlight .subscriber-option-email) {
  @apply text-white;
}
.subscriber-multiselect :deep(.multiselect__option--highlight .subscriber-option-email) {
  @apply text-white/80;
}
.subscriber-multiselect :deep(.multiselect__spinner) {
  @apply right-8 top-2.5 h-4 w-4 bg-transparent;
}
</style>
