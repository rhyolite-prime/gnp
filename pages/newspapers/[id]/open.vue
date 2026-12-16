<template>
  <div class="bg-gray-50 min-h-screen pb-12">
    <!-- Admin Subscriber View Banner -->
    <div v-if="isAdminUser" class="bg-amber-600 text-white px-4 py-2 text-xs font-semibold shadow-xs">
      <div class="max-w-9xl mx-auto flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="rounded bg-white/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">Admin Subscriber Mode</span>
          <span>Viewing publication as a regular subscriber with full administrator access.</span>
        </div>
        <NuxtLink to="/admin/content-management/newspapers" class="text-xs font-bold underline hover:text-amber-100">
          Return to Admin Newspapers →
        </NuxtLink>
      </div>
    </div>

    <div class="bg-white shadow-sm border-b border-gray-100">
      <div class="max-w-9xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <!-- Breadcrumb -->
        <div v-if="!premiumContentId" class="flex items-center text-xs sm:text-sm text-gray-600 overflow-x-auto whitespace-nowrap scrollbar-hide pb-1 md:pb-0">
          <NuxtLink to="/" class="hover:text-red-600 transition-colors">Home</NuxtLink>
          <span class="mx-1.5 text-gray-400">›</span>
          <NuxtLink to="/newspapers" class="hover:text-red-600 transition-colors">Newspapers</NuxtLink>
          <span class="mx-1.5 text-gray-400">›</span>
          <span class="font-medium text-gray-900">{{ newsPaperDetail?.title }} </span>
        </div>

        <!-- Desktop/Mobile Controls -->
        <div v-if="!premiumContentId" class="flex items-center gap-2 sm:gap-3">
          <div class="flex-1 md:flex-none">
            <select v-model="selectedPublication" class="w-full md:w-auto border border-gray-300 rounded-lg px-2 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all">
              <option disabled value="">Select Publication</option>
              <option v-for="publication in publicationList" :key="publication.id" :value="publication.id">
                {{ publication.name }}
              </option>
            </select>
          </div>

          <div class="flex-shrink-0">
            <input
              type="date"
              v-model="selectedDate"
              class="border border-gray-300 rounded-lg px-2 py-1.5 sm:py-2 text-xs sm:text-sm text-gray-700 bg-white focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all"
            />
          </div>

          <button 
            @click="getNewspaperByDate" 
            class="bg-red-600 hover:bg-red-700 text-white px-3 sm:px-6 py-1.5 sm:py-2 text-xs sm:text-sm font-bold rounded-lg transition-all flex items-center gap-2 shadow-sm"
          >
            <Search class="w-4 h-4" />
            <span>Search</span>
          </button>
          
          <button @click="goBack" class="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg transition-all border border-gray-200">
            Back
          </button>
        </div>
        <NuxtLink v-else to="/graphic-mail" class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-bold text-gray-700 hover:bg-gray-50" aria-label="Back to Graphic Mail"><ChevronLeftIcon class="h-4 w-4" /> Graphic Mail</NuxtLink>
      </div>
    </div>

    <div class="mx-auto mt-2 max-w-8xl overflow-hidden bg-white p-2 sm:mt-6 sm:rounded-lg sm:p-4" :class="premiumContentId ? 'rounded-none shadow-none' : 'shadow'">
      <div v-if="premiumContentId && premiumContent" class="mb-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-3 sm:mb-4 sm:px-5">
        <p class="text-[10px] font-bold uppercase tracking-wider text-blue-800">Premium content · selected newspaper pages</p>
        <h1 class="mt-1 text-base font-bold text-gray-900 sm:text-lg">{{ premiumContent.subject }}</h1>
        <p class="mt-1 text-xs leading-5 text-gray-700">{{ premiumContent.notes }}</p>
        <p class="mt-2 text-[11px] font-semibold text-blue-900">{{ newspaperTitle }} · Page{{ premiumContent.pageNumbers.length === 1 ? '' : 's' }} {{ premiumContent.pageNumbers.join(', ') }}</p>
      </div>
      <div v-else-if="!premiumContentId" class="mb-2 flex items-center justify-between gap-3 px-2 py-1 sm:mb-4 sm:px-0">
        <h1 class="truncate text-lg font-bold text-gray-900 sm:text-2xl">{{ newspaperTitle }}</h1>
      </div>
      
      <div class="relative flex items-center justify-center overflow-hidden border border-gray-200 bg-gray-100" :class="premiumContentId ? 'rounded-xl' : 'rounded-lg'" :style="{ height: premiumContentId ? 'calc(100dvh - 190px)' : 'calc(100dvh - 130px)', minHeight: premiumContentId ? '300px' : '400px' }">
          <!-- Loading state -->
          <div v-if="isLoading" class="absolute inset-0 flex flex-col items-center justify-center bg-white z-20 transition-all duration-300">
              <div class="relative w-20 h-20 mb-6">
                <div class="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                <div class="absolute inset-0 border-4 border-red-600 rounded-full border-t-transparent animate-spin"></div>
                <div class="absolute inset-0 flex items-center justify-center">
                   <FileText class="w-8 h-8 text-red-600" />
                </div>
              </div>
              <p class="text-xl font-bold text-gray-900 tracking-tight">{{ loaderMessage }}</p>
              <p class="text-sm text-gray-500 mt-2">Please wait while we fetch your publication</p>
          </div>

          <div v-else-if="premiumContentId && premiumContentError" class="flex flex-col items-center justify-center bg-white p-6 text-center sm:p-12">
            <h2 class="text-lg font-bold text-gray-900">Premium content unavailable</h2>
            <p class="mt-2 max-w-md text-sm leading-6 text-gray-600">{{ premiumContentError }}</p>
            <NuxtLink to="/graphic-mail" class="mt-5 inline-flex min-h-11 items-center rounded-lg bg-blue-700 px-4 text-sm font-bold text-white hover:bg-blue-800">Back to Graphic Mail</NuxtLink>
          </div>

          <!-- No Access state -->
          <div v-else-if="!accessGranted" class="flex flex-col items-center justify-center p-8 sm:p-16 text-center w-full bg-white z-10 animate-fade-in">
            <div class="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-8 shadow-sm">
              <Lock class="w-12 h-12 text-red-600" />
            </div>
            <h2 class="text-3xl font-extrabold text-gray-900 mb-4">Access Denied</h2>
            <p class="text-gray-500 mb-10 max-w-md text-lg leading-relaxed">
              We couldn't verify an active subscription or purchase for this edition. Join thousands of readers today to get full access.
            </p>
            <div class="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <NuxtLink to="/newspapers" class="inline-flex items-center justify-center px-10 py-4 border border-gray-200 text-base font-bold rounded-xl text-gray-700 bg-white hover:bg-gray-50 shadow-sm transition-all duration-300">
                Browse More
              </NuxtLink>
            </div>
          </div>

          <!-- Reader state -->
          <ClientOnly v-else>
            <NewspaperReader
              :key="`${assetUrl}:${premiumContentId}`"
              :pdf-url="assetUrl"
              :title="premiumContent?.editionTitle || newspaperTitle"
              :allowed-pages="premiumContentId ? premiumContent?.pageNumbers ?? [] : undefined"
              class="h-full w-full overflow-hidden border-0 shadow-2xl"
              @document-loaded="handleDocumentLoaded"
              @page-view="handlePageView"
            />
          </ClientOnly>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  EngagementFlushReason,
  NewsPaper,
  NewspaperEngagementPayload,
  PdfReaderDocumentLoadedEvent,
  PdfReaderPageViewEvent,
  Publication,
} from "~/models";
import { ChevronLeft as ChevronLeftIcon, Lock, FileText, Search } from 'lucide-vue-next';
import { useWindowSize } from '@vueuse/core';
import { useBasicAuthStore } from '~/stores/basic-user-auth';
import { getAdminNewsPaperDetails } from '~/services/admin';
import { fetchPublishedPremiumContentReaderItem } from '~/services/graphicMailCms';
import type { GraphicMailCmsMessage } from '~/utils/graphicMailCms';
import {
  createPdfPageViewTracker,
  resolveEngagementDeviceType,
} from '~/utils/pdfPageViewTracker';

const route = useRoute();
const router = useRouter();
const { $toast } = useNuxtApp();
const authStore = useBasicAuthStore();
const adminAuthStore = useAdminAuthStore();
const gnpUserAuthIdentity = useGnpUserAuthIdentity();
const gnpAdminAuthIdentity = useGnpAdminUserAuthIdentity();
const apiBase = useRuntimeConfig().public.proxyApiBaseURL;
const activeAccessToken = computed(
  () => gnpUserAuthIdentity.value || authStore.accessToken || gnpAdminAuthIdentity.value || adminAuthStore.accessToken || '',
);
const isAdminUser = computed(
  () => Boolean(gnpAdminAuthIdentity.value || adminAuthStore.accessToken || route.query.admin === '1'),
);

const newspaperId = route.params.id as string;
const premiumContentId = computed(() => String(route.query.premiumContentId || ''));
const premiumContent = ref<GraphicMailCmsMessage | null>(null);
const premiumContentError = ref('');
const newspaperTitle = ref('');
const assetUrl = ref('');
const isLoading = ref(true);
const accessGranted = ref(false);

const loaderMessage = ref("Validating Subscription...");

const selectedPublication = ref('');
const selectedDate = ref('');
const newsPaperDetail = ref<NewsPaper | null>(null);
const publicationList = ref<Publication[]>([]);

// Call useWindowSize at the top level of the setup script
const { width, height } = useWindowSize();

// Per-page PDF view counter & dwell-time tracker for this reading session
const pageViewTracker = createPdfPageViewTracker();
const pageViewCounts = ref<Record<string, number>>({});
const totalPages = ref(0);

definePageMeta({
  middleware: ['basic-user-auth']
})

function handleDocumentLoaded(event: PdfReaderDocumentLoadedEvent) {
  pageViewTracker.setTotalPages(event.totalPages);
  totalPages.value = pageViewTracker.totalPages;
}

function handlePageView(event: PdfReaderPageViewEvent) {
  pageViewTracker.setTotalPages(event.totalPages);
  pageViewTracker.recordPageView(event.pageNumber, event.trigger);
  totalPages.value = pageViewTracker.totalPages;
  pageViewCounts.value = pageViewTracker.getPageViewCounts();
}

function buildEngagementAnalyticsPayload(
  flushReason: EngagementFlushReason,
): NewspaperEngagementPayload | null {
  if (!newsPaperDetail.value?.id) return null;

  const userAgent =
    typeof window !== 'undefined' ? window.navigator?.userAgent || 'Unknown' : 'Unknown';
  const viewportWidth = Number.isFinite(width.value) ? Math.round(width.value) : 0;
  const viewportHeight = Number.isFinite(height.value) ? Math.round(height.value) : 0;

  return pageViewTracker.buildPayload({
    newspaper: newsPaperDetail.value,
    uniqueId: newspaperId,
    deviceType: resolveEngagementDeviceType({ viewportWidth, userAgent }),
    userAgent,
    viewport:
      viewportWidth > 0 && viewportHeight > 0
        ? { width: viewportWidth, height: viewportHeight }
        : undefined,
    flushReason,
  });
}

async function flushEngagementMetrics(flushReason: EngagementFlushReason) {
  if (!pageViewTracker.hasUnflushedActivity()) return;

  const payload = buildEngagementAnalyticsPayload(flushReason);
  if (!payload) return;

  pageViewTracker.markFlushed();

  try {
    await updateUserEngagementMetrics(payload, {
      accessToken: activeAccessToken.value,
      apiBase,
      keepalive: true,
    });
  } catch (error) {
    console.error("Failed to update engagement metrics:", error);
  }
}

function handleVisibilityChange() {
  if (typeof document === 'undefined') return;
  if (document.visibilityState === 'hidden') {
    pageViewTracker.pause();
  } else if (accessGranted.value && !isLoading.value) {
    pageViewTracker.resume();
  }
}

function handlePageHide() {
  void flushEngagementMetrics('pagehide');
}

watch([isLoading, accessGranted], ([loadingState, granted]) => {
  if (loadingState || !granted) {
    pageViewTracker.pause();
  } else if (typeof document === 'undefined' || document.visibilityState !== 'hidden') {
    pageViewTracker.resume();
  }
});

const getAllPublications = async () => {

  try {

    let result = await getPublications({pageNo: 1, pageSize: 100});

    publicationList.value = result.data;
    
  } catch {
    console.log('error fetching publications')
  }

    
 
}

const getNewspaperByDate = async () => {

  isLoading.value = true;

  try {

    let response = await findNewspaperByDate(selectedPublication.value, selectedDate.value);

    if (!response.success) {
      accessGranted.value = false;
      isLoading.value = false;
      return;
    }

    // Force a full browser reload to the new newspaper uniqueId.
    // This ensures a clean slate and re-runs all initialization logic.
    if (response.data.uniqueId !== route.params.id) {
       await flushEngagementMetrics('edition_switch');
       window.location.href = `/newspapers/${response.data.uniqueId}/open`;
    } else {
       isLoading.value = false;
    }

  }
  catch (error) {
         
    $toast.error('Error fetching newspaper. Please try again later.');
    
    } finally {
        isLoading.value = false;
    }
  

}

onBeforeUnmount(async() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('pagehide', handlePageHide);
  }

  await flushEngagementMetrics('unmount');
})

onMounted( async() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    if (document.visibilityState === 'hidden') {
      pageViewTracker.pause();
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', handlePageHide);
  }

  //await getAllPublications();

  var response = await getRedactedNewsPaperDetailsViaUniqueId(newspaperId);
  let paper = response?.data;
  if (!paper && isAdminUser.value) {
    try {
      paper = await getAdminNewsPaperDetails(newspaperId);
    } catch {
      /* continue */
    }
  }

  if (!paper)
  { 
    accessGranted.value = false;
    // display a no access div in place of the iframe
    isLoading.value = false;
    return;

  }

  newsPaperDetail.value = paper;
  newspaperTitle.value = paper.title;
  selectedPublication.value = paper.publicationId;
  selectedDate.value = (paper.publicationDate || '').split('T')[0];

  if (premiumContentId.value) {
    try {
      const item = await fetchPublishedPremiumContentReaderItem(premiumContentId.value);
      if (item.contentType !== 'newspaper' || item.editionUniqueId !== newspaperId || !item.pageNumbers?.length) {
        premiumContentError.value = 'This premium content does not match the selected newspaper edition or has no available pages.';
      } else {
        premiumContent.value = item;
      }
    } catch (error: any) {
      premiumContentError.value = error?.data?.statusMessage || 'This premium content is no longer available.';
    }
  }
  accessGranted.value = true;

  // Build the proxy URL: the server handler validates the subscription
  // and fetches the PDF asset using the supplied uniqueId + JWT token.
  assetUrl.value = `/api/pdf?uniqueId=${encodeURIComponent(newspaperId)}&accessToken=${encodeURIComponent(activeAccessToken.value)}`;

  isLoading.value = false;

});

 
 
 function goBack() {
  router.back();
}


watch(newsPaperDetail, (newValue) => {
  if (newValue) {
    useHead({
      title: `${newValue.title} - Graphic NewsPlus`,
      meta: [
        { name: 'description', content: `Read ${newValue.title} newspaper from ${newValue.publicationDate}.` }
      ]
    });
  }
});

// Note: Automatic fetch watchers removed in favor of manual Search button
</script>
 