<template>
  <main class="min-h-[calc(100vh-5rem)] bg-[#f6f8fc] px-2 py-3 text-slate-800 sm:px-5 sm:py-6">
    <div class="mx-auto max-w-[1500px]">
      <section v-if="!authReady" class="mx-auto flex min-h-[60vh] max-w-md items-center justify-center text-sm text-slate-500" aria-live="polite">
        Checking your account…
      </section>

      <section v-else-if="!isRegularUser" class="mx-auto mt-10 max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:mt-20">
        <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
          <EnvelopeIcon class="h-7 w-7" />
        </div>
        <h1 class="mt-5 text-2xl font-bold tracking-tight text-slate-900">Graphic Mail is for signed-in readers</h1>
        <p class="mt-2 text-sm leading-6 text-slate-600">Sign in to open your premium content-alert inbox and read vacancy, tender, auction, procurement, and press-release notices.</p>
        <button type="button" class="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-700" @click="requestSignIn">Sign in to Graphic NewsPlus</button>
      </section>

      <section v-else class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <header class="flex flex-wrap items-center gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
          <NuxtLink to="/" aria-label="Graphic NewsPlus home" class="flex shrink-0 items-center gap-2.5 rounded-lg pr-2">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm"><EnvelopeIcon class="h-5 w-5" /></span>
            <span class="hidden sm:block"><span class="block text-sm font-bold leading-5 text-slate-900">Graphic Mail</span><span class="block text-[11px] text-slate-500">Premium alerts inbox</span></span>
          </NuxtLink>
          <label class="relative ml-auto flex min-w-[180px] max-w-2xl flex-1 items-center">
            <MagnifyingGlassIcon class="pointer-events-none absolute left-3 h-5 w-5 text-slate-400" />
            <input v-model="searchQuery" type="search" placeholder="Search your mail" class="h-11 w-full rounded-full border-0 bg-slate-100 pl-10 pr-4 text-sm text-slate-800 placeholder:text-slate-500 focus:bg-white focus:ring-2 focus:ring-blue-600" aria-label="Search mail" />
          </label>
          <button type="button" class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" aria-label="Refresh inbox" :disabled="loading" @click="loadMessages">
            <ArrowPathIcon class="h-5 w-5" :class="loading ? 'animate-spin' : ''" />
          </button>
          <span class="hidden max-w-[180px] truncate text-xs text-slate-500 md:block">{{ userEmail }}</span>
          <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-800" :title="userEmail">{{ initials }}</span>
        </header>

        <div class="grid min-h-[650px] lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside class="hidden border-r border-slate-200 bg-white px-3 py-5 lg:block">
            <div class="px-3 pb-4">
              <span class="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"><span class="h-2 w-2 rounded-full bg-blue-600"></span>Graphic NewsPlus</span>
            </div>
            <nav aria-label="Mailbox folders" class="space-y-1">
              <button v-for="folder in folders" :key="folder.id" type="button" class="flex min-h-10 w-full items-center gap-3 rounded-r-full px-4 text-left text-sm transition-colors" :class="activeFolder === folder.id ? 'bg-blue-100 font-bold text-blue-900' : 'text-slate-700 hover:bg-slate-100'" @click="selectFolder(folder.id)">
                <component :is="folder.icon" class="h-[18px] w-[18px] shrink-0" />
                <span class="flex-1">{{ folder.label }}</span>
                <span v-if="folder.id === 'inbox' && unreadCount" class="text-xs font-bold">{{ unreadCount }}</span>
              </button>
            </nav>
            <div class="mt-7 border-t border-slate-100 pt-5">
              <div class="flex items-center justify-between px-3 pb-2">
                <p class="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">{{ alertCategories.length ? 'Alert categories' : 'Sample categories' }}</p>
                <span class="text-[11px] text-slate-400">{{ mailCategories.length }}</span>
              </div>
              <button v-for="category in mailCategories" :key="category.id" type="button" class="flex min-h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-xs transition-colors" :class="activeFolder === 'category' && activeCategoryId === category.id ? 'bg-amber-50 font-semibold text-amber-900' : 'text-slate-600 hover:bg-slate-50'" @click="selectCategory(category.id)">
                <TagIcon class="h-4 w-4 shrink-0 text-amber-600" /><span class="truncate">{{ category.label }}</span>
              </button>
              <p v-if="!mailCategories.length" class="px-3 py-2 text-xs leading-5 text-slate-500">Choose premium categories to see matching notices here.</p>
            </div>
            <div class="mt-7 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
              <p class="font-semibold text-slate-700">Your mail, your way</p>
              <p class="mt-1">Star important notices and mark messages read as you go.</p>
            </div>
          </aside>

          <div class="min-w-0">
            <div v-if="subscription?.status === 'pending_payment'" class="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-5">
              <span>Your premium-alert subscription request is awaiting payment confirmation.</span>
              <button type="button" class="font-bold underline underline-offset-2" @click="openSubscription">Review subscription</button>
            </div>
            <div v-else-if="!subscription" class="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 bg-blue-50 px-4 py-2.5 text-xs text-blue-900 sm:px-5">
              <span>Subscribe to premium content alerts to personalise your inbox by category.</span>
              <button type="button" class="font-bold underline underline-offset-2" @click="openSubscription">Choose alert categories</button>
            </div>

            <div v-if="sampleCount" class="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-5" role="status">
              <span class="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500"></span>
              <span>{{ sampleNotice }}</span>
            </div>

            <nav class="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-3 py-2.5 lg:hidden" aria-label="Mailbox folders">
              <button v-for="folder in folders" :key="`mobile-${folder.id}`" type="button" class="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors" :class="activeFolder === folder.id ? 'bg-blue-100 text-blue-900' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'" :aria-pressed="activeFolder === folder.id" @click="selectFolder(folder.id)">
                <component :is="folder.icon" class="h-4 w-4" />
                <span>{{ folder.label }}</span>
                <span v-if="folder.id === 'inbox' && unreadCount" class="rounded-full bg-blue-700 px-1.5 py-0.5 text-[10px] font-bold text-white">{{ unreadCount }}</span>
              </button>
              <span v-if="mailCategories.length" class="my-1 w-px shrink-0 bg-slate-200" aria-hidden="true"></span>
              <button v-for="category in mailCategories" :key="`mobile-category-${category.id}`" type="button" class="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors" :class="activeFolder === 'category' && activeCategoryId === category.id ? 'bg-amber-100 text-amber-900' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'" :aria-pressed="activeFolder === 'category' && activeCategoryId === category.id" @click="selectCategory(category.id)">
                <TagIcon class="h-4 w-4 text-amber-600" />
                <span>{{ category.label }}</span>
              </button>
            </nav>

            <div class="grid min-h-[600px] lg:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.18fr)]">
              <section class="min-w-0 border-b border-slate-200 lg:border-b-0 lg:border-r" :class="mobileSelected ? 'hidden lg:block' : ''" aria-label="Messages">
                <div class="flex min-h-[58px] items-center justify-between gap-3 border-b border-slate-100 px-4 sm:px-5">
                  <div class="min-w-0">
                    <h1 class="truncate text-base font-bold text-slate-900">{{ currentFolderLabel }}</h1>
                    <p class="text-[11px] text-slate-500">{{ filteredMessages.length }} {{ filteredMessages.length === 1 ? 'message' : 'messages' }}</p>
                  </div>
                  <button v-if="selectedIds.length" type="button" class="text-xs font-semibold text-slate-500 hover:text-blue-700" @click="markVisibleRead">Mark all read</button>
                </div>

                <div v-if="loading && !messages.length" class="space-y-3 p-5" role="status" aria-live="polite">
                  <div v-for="n in 5" :key="n" class="animate-pulse rounded-xl bg-slate-100 p-4"><div class="h-3 w-2/5 rounded bg-slate-200"></div><div class="mt-3 h-3 w-4/5 rounded bg-slate-200"></div><div class="mt-2 h-3 w-3/5 rounded bg-slate-200"></div></div>
                  <p class="text-center text-xs text-slate-500">Gathering your premium notices…</p>
                </div>
                <div v-else-if="loadError" class="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                  <p class="font-semibold">Couldn’t load your mail</p><p class="mt-1 text-xs leading-5">{{ loadError }}</p>
                  <button type="button" class="mt-3 font-bold underline" @click="loadMessages">Try again</button>
                </div>
                <div v-else-if="!selectedIds.length" class="p-5">
                  <div class="rounded-2xl border border-dashed border-slate-200 px-5 py-12 text-center">
                    <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500"><InboxIcon class="h-6 w-6" /></span>
                    <h2 class="mt-4 text-sm font-bold text-slate-800">{{ searchQuery ? 'No matching mail' : activeFolder === 'inbox' ? 'Your inbox is clear' : 'Nothing to show here' }}</h2>
                    <p class="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-500">{{ emptyMessage }}</p>
                    <button v-if="!alertCategories.length" type="button" class="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800" @click="openSubscription">Set up premium alerts</button>
                  </div>
                </div>
                <ul v-else class="divide-y divide-slate-100">
                  <li v-for="message in filteredMessages" :key="message.id" class="group flex min-h-[92px] items-start gap-2 px-3 py-3 transition-colors hover:bg-slate-50 sm:px-4" :class="[selectedMessage?.id === message.id ? 'bg-blue-50/70' : '', !isRead(message.id) ? 'bg-slate-50/80' : '']">
                    <button type="button" class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-amber-50 hover:text-amber-500" :aria-label="isStarred(message.id) ? 'Remove star' : 'Star message'" @click="toggleStar(message.id)">
                      <StarIcon class="h-[18px] w-[18px]" :class="isStarred(message.id) ? 'fill-amber-400 text-amber-500' : ''" />
                    </button>
                    <button type="button" class="min-w-0 flex-1 py-0.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" @click="openMessage(message)">
                      <div class="flex items-baseline justify-between gap-2">
                        <span class="truncate text-xs" :class="isRead(message.id) ? 'font-medium text-slate-600' : 'font-bold text-slate-900'">Graphic NewsPlus</span>
                        <time class="shrink-0 text-[10px] text-slate-500">{{ shortDate(message.date) }}</time>
                      </div>
                      <p class="mt-1 truncate text-sm" :class="isRead(message.id) ? 'font-medium text-slate-700' : 'font-bold text-slate-900'">{{ message.subject }}</p>
                      <p class="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">{{ message.preview }}</p>
                      <span v-if="message.contentType === 'pdf' || message.contentType === 'image'" class="mt-2 inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-800">{{ message.contentType === 'pdf' ? 'PDF attachment' : 'Image attachment' }}</span>
                      <span v-else-if="message.contentType === 'newspaper'" class="mt-2 inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-800">Newspaper · {{ message.pageNumbers?.length || 0 }} pages</span>
                      <span class="mt-2 inline-flex max-w-full truncate rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">{{ message.categoryLabel }}</span>
                      <span v-if="message.isSample" class="ml-1 mt-2 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">Sample</span>
                    </button>
                  </li>
                </ul>
              </section>

              <article class="min-w-0" :class="!mobileSelected ? 'hidden lg:block' : ''" aria-label="Selected message">
                <div v-if="selectedMessage" class="h-full">
                  <div class="flex min-h-[58px] items-center justify-between gap-2 border-b border-slate-100 px-4 sm:px-6">
                    <div class="flex items-center gap-2">
                      <button type="button" class="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Back to inbox" @click="mobileSelected = false"><ChevronLeftIcon class="h-5 w-5" /></button>
                      <button type="button" class="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100" :aria-label="isStarred(selectedMessage.id) ? 'Remove star' : 'Star message'" @click="toggleStar(selectedMessage.id)"><StarIcon class="h-5 w-5" :class="isStarred(selectedMessage.id) ? 'fill-amber-400 text-amber-500' : ''" /></button>
                      <button type="button" class="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100" :aria-label="isRead(selectedMessage.id) ? 'Mark unread' : 'Mark read'" @click="toggleRead(selectedMessage.id)"><EnvelopeIcon class="h-5 w-5" /></button>
                    </div>
                    <span class="text-[11px] text-slate-500">{{ selectedPosition }} of {{ filteredMessages.length }}</span>
                  </div>
                  <div class="mx-auto max-w-3xl px-5 py-6 sm:px-8 sm:py-8">
                    <div class="flex flex-wrap items-start justify-between gap-3">
                      <div class="min-w-0 flex-1">
                        <span class="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800">{{ selectedMessage.categoryLabel }}</span>
                        <h2 class="mt-4 text-xl font-semibold leading-8 text-slate-900 sm:text-2xl">{{ selectedMessage.subject }}</h2>
                      </div>
                      <time class="shrink-0 pt-1 text-xs text-slate-500">{{ longDate(selectedMessage.date) }}</time>
                    </div>
                    <div class="mt-6 flex items-center gap-3 border-y border-slate-100 py-4">
                      <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-700 text-sm font-bold text-white">GN</span>
                      <div class="min-w-0"><p class="text-sm font-semibold text-slate-900">Graphic NewsPlus <span class="font-normal text-slate-500">&lt;alerts@graphicnewsplus.com&gt;</span></p><p class="mt-0.5 truncate text-xs text-slate-500">to {{ userEmail }} · {{ selectedMessage.source }}</p></div>
                    </div>
                    <div v-if="selectedMessage.isSample" class="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold leading-5 text-amber-900">Sample notice for demonstration only. This is fictional content, not a live vacancy, tender, sale, or announcement.</div>
                    <div v-if="selectedMessage.contentType === 'image' && selectedMessage.assetUrl" class="mt-6">
                      <img :src="selectedMessage.assetUrl" :alt="selectedMessage.assetName || selectedMessage.subject" class="mx-auto max-h-[75vh] w-auto max-w-full rounded-xl border border-slate-200 object-contain" />
                    </div>
                    <div v-else-if="selectedMessage.contentType === 'pdf' && selectedMessage.assetUrl" class="mt-6">
                      <iframe :src="selectedMessage.assetUrl" :title="selectedMessage.assetName || selectedMessage.subject" class="h-[75vh] min-h-[520px] w-full rounded-xl border border-slate-200" />
                      <a :href="selectedMessage.assetUrl" target="_blank" rel="noopener noreferrer" class="mt-3 inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Open PDF in a new tab</a>
                    </div>
                    <div v-else-if="selectedMessage.contentType === 'newspaper'" class="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
                      <p class="text-[10px] font-bold uppercase tracking-wider text-blue-800">Newspaper pages</p>
                      <h3 class="mt-1 text-sm font-bold text-slate-900">{{ selectedMessage.editionTitle || 'Selected newspaper edition' }}</h3>
                      <p class="mt-1 text-xs text-slate-600">{{ selectedMessage.publicationName }}<span v-if="selectedMessage.publicationDate"> · {{ longDate(selectedMessage.publicationDate) }}</span></p>
                      <div class="mt-3 flex flex-wrap gap-2"><span v-for="page in selectedMessage.pageNumbers || []" :key="page" class="inline-flex min-h-8 items-center rounded-lg border border-blue-200 bg-white px-2.5 text-xs font-bold text-blue-900">Page {{ page }}</span></div>
                      <p v-if="selectedMessage.details" class="mt-4 whitespace-pre-line text-sm leading-6 text-slate-700">{{ selectedMessage.details }}</p>
                    </div>
                    <div v-else class="prose prose-sm mt-6 max-w-none whitespace-pre-line break-words leading-7 text-slate-700">
                      <p>{{ selectedMessage.details || selectedMessage.preview || 'Open the original notice to read more details.' }}</p>
                    </div>
                    <dl class="mt-7 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
                      <div><dt class="text-slate-500">Category</dt><dd class="mt-1 font-semibold text-slate-800">{{ selectedMessage.categoryLabel }}</dd></div>
                      <div><dt class="text-slate-500">Published</dt><dd class="mt-1 font-semibold text-slate-800">{{ longDate(selectedMessage.date) }}</dd></div>
                      <div><dt class="text-slate-500">Source</dt><dd class="mt-1 font-semibold text-slate-800">{{ selectedMessage.source }}</dd></div>
                      <div v-if="selectedMessage.pageNumber"><dt class="text-slate-500">Newspaper page</dt><dd class="mt-1 font-semibold text-slate-800">{{ selectedMessage.pageNumber }}</dd></div>
                    </dl>
                    <NuxtLink v-if="!selectedMessage.isSample && selectedMessage.href && selectedMessage.href.startsWith('/')" :to="selectedMessage.href" class="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                      {{ selectedMessage.contentType === 'newspaper' ? 'Read selected newspaper pages' : 'Open full notice' }} <ArrowTopRightOnSquareIcon class="h-4 w-4" />
                    </NuxtLink>
                    <a v-else-if="!selectedMessage.isSample && selectedMessage.href" :href="selectedMessage.href" target="_blank" rel="noopener noreferrer" class="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800">
                      {{ selectedMessage.contentType === 'newspaper' ? 'Read selected newspaper pages' : 'Open full notice' }} <ArrowTopRightOnSquareIcon class="h-4 w-4" />
                    </a>
                    <span v-else class="mt-6 inline-flex min-h-11 items-center rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">{{ selectedMessage.isSample ? 'Sample preview · no live notice link' : selectedMessage.contentType === 'newspaper' ? 'Selected newspaper pages are shown above' : 'Full notice details are shown above' }}</span>
                    <p class="mt-3 text-[11px] leading-5 text-slate-500">You’re receiving this alert because this category is included in your Graphic NewsPlus premium content-alert selection.</p>
                  </div>
                </div>
                <div v-else class="hidden h-full min-h-[600px] flex-col items-center justify-center px-8 text-center lg:flex">
                  <span class="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400"><EnvelopeIcon class="h-8 w-8" /></span>
                  <p class="mt-4 text-sm font-semibold text-slate-600">Select a notice to read it</p>
                  <p class="mt-1 text-xs text-slate-400">Your premium content alerts appear here like mail.</p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  ChevronLeftIcon,
  EnvelopeIcon,
  InboxIcon,
  MagnifyingGlassIcon,
  StarIcon,
  TagIcon,
} from '@heroicons/vue/24/outline';
import { searchArchives, buildArchiveSearchRequest } from '~/services/archives';
import { useBasicAuthStore } from '~/stores/basic-user-auth';
import { useContentAlerts } from '~/composables/useContentAlerts';
import { PREMIUM_CONTENT_CATEGORIES, type ContentCategoryId } from '~/utils/contentCategories';
import type { ArchiveSearchItem } from '~/models';
import { GRAPHIC_MAIL_MOCK_MESSAGES } from '~/mocks/graphicMail';
import { fetchPublishedGraphicMailFeed } from '~/services/graphicMailCms';
import type { GraphicMailCmsMessage, PremiumMailCategoryId } from '~/utils/graphicMailCms';

useHead({
  title: 'Graphic Mail — Premium Content Alerts | Graphic NewsPlus',
  meta: [{ name: 'description', content: 'Read your premium vacancies, tender, auction, procurement, and press-release alerts in Graphic Mail.' }],
});

type MailFolder = 'inbox' | 'starred' | 'unread' | 'category';
type MailMessage = {
  id: string;
  subject: string;
  preview: string;
  details: string;
  contentType?: 'text' | 'pdf' | 'image' | 'newspaper';
  assetUrl?: string;
  assetName?: string;
  editionUniqueId?: string;
  editionTitle?: string;
  publicationName?: string;
  publicationDate?: string;
  pageNumbers?: number[];
  categoryId: ContentCategoryId;
  categoryLabel: string;
  source: string;
  date: string;
  href: string;
  pageNumber?: number;
  isSample?: boolean;
};

const authStore = useBasicAuthStore();
const contentAlerts = useContentAlerts();
const showSignInModal = useState<boolean>('showSignInModal', () => false);
const authReady = ref(false);
const searchQuery = ref('');
const activeFolder = ref<MailFolder>('inbox');
const activeCategoryId = ref<ContentCategoryId | null>(null);
const mobileSelected = ref(false);
const messages = ref<MailMessage[]>([]);
const selectedMessageId = ref('');
const loading = ref(false);
const loadError = ref('');
const sampleNotice = ref('');
const readIds = ref<string[]>([]);
const starredIds = ref<string[]>([]);
const subscription = computed(() => contentAlerts.record.value);
const userProfile = computed(() => {
  const current: any = authStore.user;
  return current?.user || current;
});
const userEmail = computed(() => String(userProfile.value?.email || userProfile.value?.idTokenClaims?.email || '').trim());
const isRegularUser = computed(() => authStore.isAuthenticated);
const initials = computed(() => (userEmail.value.split('@')[0]?.slice(0, 2) || 'GN').toUpperCase());
const alertCategories = computed(() => {
  const ids = subscription.value?.categoryIds || [];
  return PREMIUM_CONTENT_CATEGORIES.filter(category => ids.includes(category.id));
});
const sampleCount = computed(() => messages.value.filter(message => message.isSample).length);
const mailCategories = computed(() => alertCategories.value.length
  ? alertCategories.value
  : sampleCount.value
    ? PREMIUM_CONTENT_CATEGORIES
    : []);
const selectedIds = computed(() => filteredMessages.value.map(message => message.id));
const unreadCount = computed(() => messages.value.filter(message => !readIds.value.includes(message.id)).length);
const selectedMessage = computed(() => messages.value.find(message => message.id === selectedMessageId.value) || null);
const selectedPosition = computed(() => Math.max(1, filteredMessages.value.findIndex(message => message.id === selectedMessageId.value) + 1));
const folders = [
  { id: 'inbox' as const, label: 'Inbox', icon: InboxIcon },
  { id: 'starred' as const, label: 'Starred', icon: StarIcon },
  { id: 'unread' as const, label: 'Unread', icon: EnvelopeIcon },
];
const currentFolderLabel = computed(() => {
  if (activeFolder.value === 'category') return alertCategories.value.find(category => category.id === activeCategoryId.value)?.label || 'Category';
  return folders.find(folder => folder.id === activeFolder.value)?.label || 'Inbox';
});
const filteredMessages = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  return messages.value.filter(message => {
    if (activeFolder.value === 'starred' && !starredIds.value.includes(message.id)) return false;
    if (activeFolder.value === 'unread' && readIds.value.includes(message.id)) return false;
    if (activeFolder.value === 'category' && message.categoryId !== activeCategoryId.value) return false;
    if (!query) return true;
    return `${message.subject} ${message.preview} ${message.details} ${message.categoryLabel} ${message.source}`.toLowerCase().includes(query);
  });
});
const emptyMessage = computed(() => {
  if (searchQuery.value.trim()) return 'Try a different search term.';
  if (activeFolder.value === 'starred') return 'Star notices you want to keep close and they’ll be collected here.';
  if (activeFolder.value === 'unread') return 'You’ve read all of your notices.';
  if (!alertCategories.value.length) return 'Choose premium content categories to start receiving matching notices in Graphic Mail.';
  return 'New notices in your selected categories will appear here when available.';
});

const userKey = computed(() => (userEmail.value || 'reader').toLowerCase().replace(/[^a-z0-9@._-]/g, '_'));
function getStorageKey() { return `gnp-graphic-mail-v1:${userKey.value}`; }
function persistMailState() {
  if (!import.meta.client) return;
  try { localStorage.setItem(getStorageKey(), JSON.stringify({ readIds: readIds.value, starredIds: starredIds.value })); } catch { /* browser storage may be unavailable */ }
}
function restoreMailState() {
  if (!import.meta.client) return;
  try {
    const saved = JSON.parse(localStorage.getItem(getStorageKey()) || '{}');
    readIds.value = Array.isArray(saved.readIds) ? saved.readIds.filter((id: unknown) => typeof id === 'string') : [];
    starredIds.value = Array.isArray(saved.starredIds) ? saved.starredIds.filter((id: unknown) => typeof id === 'string') : [];
  } catch {
    readIds.value = [];
    starredIds.value = [];
  }
}
function isRead(id: string) { return readIds.value.includes(id); }
function isStarred(id: string) { return starredIds.value.includes(id); }
function toggleStar(id: string) {
  starredIds.value = isStarred(id) ? starredIds.value.filter(value => value !== id) : [...starredIds.value, id];
  persistMailState();
}
function toggleRead(id: string) {
  readIds.value = isRead(id) ? readIds.value.filter(value => value !== id) : [...readIds.value, id];
  persistMailState();
}
function markVisibleRead() {
  const ids = new Set([...readIds.value, ...selectedIds.value]);
  readIds.value = [...ids];
  persistMailState();
}
function openMessage(message: MailMessage) {
  selectedMessageId.value = message.id;
  mobileSelected.value = true;
  if (!isRead(message.id)) {
    readIds.value = [...readIds.value, message.id];
    persistMailState();
  }
}
function selectFolder(folder: Exclude<MailFolder, 'category'>) {
  activeFolder.value = folder;
  activeCategoryId.value = null;
  selectedMessageId.value = '';
  mobileSelected.value = false;
}
function selectCategory(id: ContentCategoryId) {
  activeFolder.value = 'category';
  activeCategoryId.value = id;
  selectedMessageId.value = '';
  mobileSelected.value = false;
}
function cleanText(value: unknown) {
  return typeof value === 'string' ? value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : '';
}
function toMailMessage(item: ArchiveSearchItem, categoryId: ContentCategoryId): MailMessage {
  const category = PREMIUM_CONTENT_CATEGORIES.find(value => value.id === categoryId)!;
  const details = cleanText(item.supportingText || item.snippet);
  const subject = cleanText(item.snippet).slice(0, 150) || `${category.label}: ${item.publicationName || 'New notice'}`;
  const preview = details.slice(0, 220) || `${item.publicationName || 'Graphic NewsPlus'} published a new ${category.label.toLowerCase()} notice.`;
  return {
    id: `${categoryId}:${item.id}`,
    subject,
    preview,
    details,
    categoryId,
    categoryLabel: category.label,
    source: item.publicationName || 'Graphic NewsPlus',
    date: item.publicationDate || '',
    href: `/archives/${encodeURIComponent(item.id)}`,
    pageNumber: item.pageNumber || undefined,
  };
}
function fromCmsMessage(item: GraphicMailCmsMessage, selectedCategoryIds: ContentCategoryId[]): MailMessage {
  const categoryId = item.categoryIds.find(id => selectedCategoryIds.includes(id)) || item.categoryIds[0]!;
  const category = PREMIUM_CONTENT_CATEGORIES.find(value => value.id === categoryId)!;
  return {
    id: `cms:${item.id}`,
    subject: item.subject,
    preview: item.preview,
    details: item.notes || item.bodyText,
    contentType: item.contentType || 'text',
    assetUrl: item.assetUrl,
    assetName: item.assetName,
    editionUniqueId: item.editionUniqueId,
    editionTitle: item.editionTitle,
    publicationName: item.publicationName,
    publicationDate: item.publicationDate,
    pageNumbers: item.pageNumbers || [],
    categoryId,
    categoryLabel: category.label,
    source: item.sourceName || 'Graphic NewsPlus',
    date: item.publishedAt || item.updatedAt,
    href: item.contentType === 'newspaper' && item.editionUniqueId
      ? `/newspapers/${encodeURIComponent(item.editionUniqueId)}/open?premiumContentId=${encodeURIComponent(item.id)}`
      : item.sourceUrl,
  };
}
function shortDate(value: string) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GH', { month: 'short', day: 'numeric' }).format(date);
}
function longDate(value: string) {
  if (!value) return 'Date not provided';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(date);
}
async function loadMessages() {
  if (loading.value || !isRegularUser.value) return;
  const categories = alertCategories.value;
  loading.value = true;
  loadError.value = '';
  sampleNotice.value = '';
  try {
    const [cmsResults, archiveResults] = await Promise.all([
      Promise.allSettled([fetchPublishedGraphicMailFeed(categories.map(category => category.id) as PremiumMailCategoryId[])]),
      Promise.allSettled(categories.map(async category => {
        const result = await searchArchives(buildArchiveSearchRequest({ pageNo: 1, pageSize: 20, query: category.query, sortOrder: 'desc' }));
        return (result.data || []).map(item => toMailMessage(item, category.id));
      })),
    ]);
    const failed = [...cmsResults, ...archiveResults].filter(result => result.status === 'rejected');
    const cmsMessages = cmsResults[0]?.status === 'fulfilled' ? cmsResults[0].value.map(item => fromCmsMessage(item, categories.map(category => category.id))) : [];
    const liveMessages = [...cmsMessages, ...archiveResults.flatMap(result => result.status === 'fulfilled' ? result.value : [])].sort((a, b) => {
      const aTime = new Date(a.date).getTime() || 0;
      const bTime = new Date(b.date).getTime() || 0;
      return bTime - aTime;
    });

    if (liveMessages.length) {
      messages.value = liveMessages;
    } else {
      messages.value = GRAPHIC_MAIL_MOCK_MESSAGES
        .filter(message => !categories.length || categories.some(category => category.id === message.categoryId))
        .map(message => ({ ...message }))
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      sampleNotice.value = !categories.length
        ? 'Preview mode: these fictional sample notices demonstrate Graphic Mail. Choose alert categories to load matching live notices.'
        : failed.length
          ? 'The live notice feed is unavailable right now. Fictional sample notices are shown for preview only.'
          : 'No live notices matched these categories yet. Fictional sample notices are shown for preview only.';
    }

    if (!messages.value.some(message => message.id === selectedMessageId.value)) {
      selectedMessageId.value = messages.value[0]?.id || '';
    }
  } catch (error: any) {
    messages.value = GRAPHIC_MAIL_MOCK_MESSAGES
      .filter(message => !categories.length || categories.some(category => category.id === message.categoryId))
      .map(message => ({ ...message }));
    sampleNotice.value = 'The live notice feed is unavailable right now. Fictional sample notices are shown for preview only.';
    if (!messages.value.some(message => message.id === selectedMessageId.value)) {
      selectedMessageId.value = messages.value[0]?.id || '';
    }
    loadError.value = '';
  } finally {
    loading.value = false;
  }
}
function openSubscription() { contentAlerts.open(alertCategories.value.map(category => category.id)); }
function requestSignIn() { showSignInModal.value = true; }

onMounted(async () => {
  authStore.initializeFromStorage();
  contentAlerts.hydrate();
  authReady.value = true;
  if (!isRegularUser.value) return;
  restoreMailState();
  await loadMessages();
});
</script>
