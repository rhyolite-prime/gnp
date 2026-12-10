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
          class="rounded-md bg-primary-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 flex-1"
        >
          Search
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
import { debounce } from 'lodash-es'
import { getSubscriberAccessDetails, getSubscriberNewspapers, getSubscribers, getPublications } from '~/services/admin'
import type { SubscriberNewspapersQuery } from '~/services/admin'
import type {
  SubscriberAccessDetails,
  SubscriberNewspaperAccessRow,
  SubscriberAccessStatus,
  SubscriberAccessSource,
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

const accessTypeOptions = [
  { value: 'plan_entitlement', label: 'Plan Entitlement' },
  { value: 'single_copy_purchase', label: 'Single-Copy Purchase' },
  { value: 'promo_grant', label: 'Promo / Direct Grant' },
  { value: 'free_access', label: 'Free Access' },
]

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
  await loadSubscriberNewspapers()
}

const applyFilters = async () => {
  filters.pageNo = 1
  syncRoute()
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
  await loadSubscriberNewspapers()
}

// Typing in the search box refetches from page 1, so debounce it.
const debouncedSearch = debounce(async () => {
  filters.pageNo = 1
  syncRoute()
  await loadSubscriberNewspapers()
}, 350)

watch(() => filters.query, debouncedSearch)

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
    accessRows.value = result?.data ?? []
    paginationParams.totalCount = result?.totalCount ?? 0
    paginationParams.totalPages = Math.max(1, result?.totalPages ?? 1)
    paginationParams.lowerBound = result?.lowerBound ?? 0
    paginationParams.upperBound = result?.upperBound ?? 0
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

// The profile band above the list still comes from the access-details endpoint.
const loadSubscriberAccess = async (subscriberId: string) => {
  if (!subscriberId) {
    accessProfile.value = null
    isShimmerLoading.value = false
    return
  }
  isShimmerLoading.value = true
  try {
    const details = await getSubscriberAccessDetails(subscriberId)
    accessProfile.value = details
    // A deep-linked subscriber may sit beyond the directory page we loaded, so
    // make sure the picker can resolve a label for it.
    if (details) ensureSubscriberInDirectory(details)
  } catch (error) {
    console.error('Error loading subscriber access details', error)
    $toast.error('Unable to load this subscriber’s access details.')
    accessProfile.value = null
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
    await Promise.all([
      loadSubscriberAccess(selectedSubscriberId.value),
      loadSubscriberNewspapers(),
    ])
  } else {
    isShimmerLoading.value = false
  }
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
