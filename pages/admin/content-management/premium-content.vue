<template>
  <div class="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">Premium content operations</p>
        <h1 class="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Premium Content CMS</h1>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-gray-600">Create, schedule, and manage premium notices for delivery to readers’ Graphic Mail inboxes.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50" :disabled="isLoading" @click="loadMessages">
          <ArrowPathIcon class="h-4 w-4" :class="isLoading ? 'animate-spin' : ''" /> Refresh
        </button>
        <button type="button" class="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-bold text-white shadow-sm hover:bg-primary-700" @click="openCreate">
          <PlusIcon class="h-4 w-4" /> Create notice
        </button>
      </div>
    </header>

    <div class="mt-5 grid gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-950 sm:grid-cols-[1fr_auto] sm:items-center">
      <div>
        <p class="font-bold">How publishing works</p>
        <p class="mt-1 text-xs leading-5 text-blue-900">Published notices appear for readers with a matching premium category selection. Scheduled notices are released automatically when their time arrives.</p>
      </div>
      <NuxtLink to="/graphic-mail" target="_blank" class="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-blue-300 bg-white px-3 text-xs font-bold text-blue-800 hover:bg-blue-100">
        <ArrowTopRightOnSquareIcon class="h-4 w-4" /> Preview Graphic Mail
      </NuxtLink>
    </div>

    <div class="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div v-for="metric in metrics" :key="metric.label" class="rounded-xl border border-gray-200 bg-white p-4 shadow-xs">
        <p class="text-xs font-medium text-gray-500">{{ metric.label }}</p>
        <p class="mt-1 text-2xl font-bold" :class="metric.color">{{ metric.value }}</p>
      </div>
    </div>

    <div class="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xs">
      <div class="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-base font-bold text-gray-900">Premium notices</h2>
          <p class="mt-0.5 text-xs text-gray-500">{{ filteredItems.length }} of {{ items.length }} notices</p>
        </div>
        <div class="grid gap-2 sm:grid-cols-[minmax(210px,1fr)_190px_160px]">
          <label class="relative">
            <MagnifyingGlassIcon class="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input v-model="filters.q" type="search" class="h-9 w-full rounded-lg border-gray-300 pl-9 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="Search notices" aria-label="Search notices" />
          </label>
          <select v-model="filters.categoryId" class="h-9 rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" aria-label="Filter by category">
            <option value="all">All categories</option>
            <option v-for="category in PREMIUM_CONTENT_CATEGORIES" :key="category.id" :value="category.id">{{ category.label }}</option>
          </select>
          <select v-model="filters.status" class="h-9 rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" aria-label="Filter by status">
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div v-if="isLoading" class="space-y-3 p-5" role="status" aria-live="polite">
        <div v-for="n in 4" :key="n" class="h-20 animate-pulse rounded-lg bg-gray-100"></div>
        <p class="text-center text-xs text-gray-500">Loading notices…</p>
      </div>
      <div v-else-if="loadError" class="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
        {{ loadError }} <button type="button" class="ml-2 font-bold underline" @click="loadMessages">Try again</button>
      </div>
      <div v-else-if="!filteredItems.length" class="px-6 py-16 text-center">
        <span class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-500"><EnvelopeIcon class="h-6 w-6" /></span>
        <h3 class="mt-4 text-sm font-bold text-gray-900">{{ items.length ? 'No notices match these filters' : 'No premium notices yet' }}</h3>
        <p class="mx-auto mt-1 max-w-md text-xs leading-5 text-gray-500">{{ items.length ? 'Clear or change a filter to see more notices.' : 'Create the first notice to start curating content for Graphic Mail subscribers.' }}</p>
        <button v-if="!items.length" type="button" class="mt-4 rounded-lg bg-primary-600 px-4 py-2 text-xs font-bold text-white hover:bg-primary-700" @click="openCreate">Create your first notice</button>
      </div>

      <ul v-else class="divide-y divide-gray-100">
        <li v-for="item in filteredItems" :key="item.id" class="flex flex-col gap-3 p-4 transition-colors hover:bg-gray-50 sm:flex-row sm:items-start sm:justify-between sm:px-5">
          <button type="button" class="min-w-0 flex-1 text-left" @click="openEdit(item)">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="truncate text-sm font-bold text-gray-900">{{ item.subject }}</h3>
              <span class="inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide" :class="statusClass(item.status)">{{ statusLabel(item.status) }}</span>
            </div>
            <p class="mt-1 line-clamp-2 max-w-4xl text-xs leading-5 text-gray-600">{{ item.preview || item.bodyText }}</p>
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              <span v-for="categoryId in item.categoryIds" :key="categoryId" class="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">{{ categoryLabel(categoryId) }}</span>
              <span v-if="item.sourceName" class="ml-1 text-[10px] text-gray-500">{{ item.sourceName }}</span>
              <span class="text-[10px] text-gray-400">· {{ item.status === 'scheduled' && item.scheduledAt ? `Scheduled ${formatDate(item.scheduledAt)}` : item.status === 'published' ? `Published ${formatDate(item.publishedAt || item.updatedAt)}` : `Updated ${formatDate(item.updatedAt)}` }}</span>
            </div>
          </button>
          <div class="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            <button v-if="item.status === 'draft' || item.status === 'scheduled'" type="button" class="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700" @click="publishNow(item)">
              <PaperAirplaneIcon class="h-3.5 w-3.5" /> Publish
            </button>
            <button v-if="item.status === 'published'" type="button" class="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-gray-300 px-3 text-xs font-semibold text-gray-700 hover:bg-white" @click="changeStatus(item, 'draft')">
              Unpublish
            </button>
            <button v-if="item.status === 'archived'" type="button" class="inline-flex min-h-9 items-center rounded-lg border border-gray-300 px-3 text-xs font-semibold text-gray-700 hover:bg-white" @click="changeStatus(item, 'draft')">Restore</button>
            <button type="button" class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-white hover:text-primary-700" :aria-label="`Edit ${item.subject}`" @click="openEdit(item)"><PencilSquareIcon class="h-4 w-4" /></button>
            <button type="button" class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-700" :aria-label="`Delete ${item.subject}`" @click="removeItem(item)"><TrashIcon class="h-4 w-4" /></button>
          </div>
        </li>
      </ul>
    </div>

    <p class="mt-4 text-[11px] leading-5 text-gray-500">Prototype storage note: CMS records currently live in the Nuxt server process and reset when it restarts. The PostgreSQL schema is documented separately; production persistence and authenticated fan-out must be connected in the backend.</p>

    <TransitionRoot appear :show="editorOpen" as="template">
      <Dialog as="div" class="relative z-[90]" @close="closeEditor">
        <TransitionChild as="template" enter="duration-200 ease-out" enter-from="opacity-0" enter-to="opacity-100" leave="duration-150 ease-in" leave-from="opacity-100" leave-to="opacity-0">
          <div class="fixed inset-0 bg-gray-950/50 backdrop-blur-sm" />
        </TransitionChild>
        <div class="fixed inset-0 overflow-y-auto p-3 sm:p-6">
          <div class="flex min-h-full items-center justify-center">
            <TransitionChild as="template" enter="duration-200 ease-out" enter-from="opacity-0 translate-y-3" enter-to="opacity-100 translate-y-0" leave="duration-150 ease-in" leave-from="opacity-100" leave-to="opacity-0 translate-y-3">
              <DialogPanel class="w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div class="flex items-start justify-between gap-4 border-b border-gray-200 px-5 py-4 sm:px-7">
                  <div>
                    <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-primary-700">Premium Content</p>
                    <DialogTitle class="mt-1 text-xl font-bold text-gray-900">{{ editingId ? 'Edit premium notice' : 'Create premium notice' }}</DialogTitle>
                    <p class="mt-1 text-xs text-gray-500">Write the full notice readers will see in their mail inbox.</p>
                  </div>
                  <button type="button" class="rounded-full p-2 text-gray-500 hover:bg-gray-100" aria-label="Close editor" @click="closeEditor"><XMarkIcon class="h-5 w-5" /></button>
                </div>

                <form class="grid max-h-[calc(100vh-8rem)] gap-0 overflow-y-auto lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)]" @submit.prevent="saveMessage">
                  <div class="space-y-5 px-5 py-5 sm:px-7">
                    <div>
                      <label for="gm-subject" class="mb-1.5 block text-xs font-bold text-gray-700">Subject / headline <span class="text-red-600">*</span></label>
                      <input id="gm-subject" v-model="form.subject" required maxlength="200" class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="e.g. Invitation to tender for road rehabilitation" />
                    </div>
                    <fieldset>
                      <legend class="mb-2 text-xs font-bold text-gray-700">Premium categories <span class="text-red-600">*</span></legend>
                      <div class="grid gap-2 sm:grid-cols-2">
                        <label v-for="category in PREMIUM_CONTENT_CATEGORIES" :key="category.id" class="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs" :class="form.categoryIds.includes(category.id) ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-gray-200 text-gray-700 hover:bg-gray-50'">
                          <input v-model="form.categoryIds" type="checkbox" :value="category.id" class="rounded border-gray-300 text-primary-600 focus:ring-primary-600" />
                          <span>{{ category.label }}</span>
                        </label>
                      </div>
                    </fieldset>
                    <div>
                      <label for="gm-content-type" class="mb-1.5 block text-xs font-bold text-gray-700">Content details format</label>
                      <select id="gm-content-type" v-model="form.contentType" class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500">
                        <option value="text">Text notice</option>
                        <option value="pdf">PDF document</option>
                        <option value="image">Image</option>
                      </select>
                    </div>
                    <div>
                      <label for="gm-preview" class="mb-1.5 block text-xs font-bold text-gray-700">Inbox preview <span class="font-normal text-gray-500">(optional)</span></label>
                      <textarea id="gm-preview" v-model="form.preview" rows="2" maxlength="400" class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="Short summary shown in the message list" />
                    </div>
                    <div v-if="form.contentType === 'text'">
                      <label for="gm-body" class="mb-1.5 block text-xs font-bold text-gray-700">Full notice details <span class="text-red-600">*</span></label>
                      <textarea id="gm-body" v-model="form.bodyText" :required="form.contentType === 'text'" rows="9" maxlength="30000" class="w-full rounded-lg border-gray-300 text-sm leading-6 focus:border-primary-500 focus:ring-primary-500" placeholder="Include eligibility, requirements, dates, how to apply, and contact details." />
                      <p class="mt-1 text-right text-[10px] text-gray-400">{{ form.bodyText.length }}/30,000</p>
                    </div>
                    <div v-else class="space-y-2">
                      <label for="gm-asset" class="mb-1.5 block text-xs font-bold text-gray-700">{{ form.contentType === 'pdf' ? 'PDF document' : 'Image file' }} <span class="text-red-600">*</span></label>
                      <input id="gm-asset" type="file" :accept="form.contentType === 'pdf' ? 'application/pdf,.pdf' : 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'" class="block w-full rounded-lg border border-gray-300 bg-white text-sm file:mr-3 file:border-0 file:bg-gray-100 file:px-3 file:py-2" @change="uploadSelectedAsset" />
                      <p class="text-xs text-gray-500">PDF, JPEG, PNG or WebP · max 20 MiB. Upload a new file to replace the current one.</p>
                      <div v-if="form.assetUrl" class="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3 text-xs">
                        <a :href="form.assetUrl" target="_blank" rel="noopener" class="min-w-0 truncate font-semibold text-primary-700 hover:underline">{{ form.assetName || 'View current file' }}</a>
                        <button type="button" class="shrink-0 font-semibold text-red-700 hover:underline" @click="clearAsset">Remove</button>
                      </div>
                      <p v-if="isUploadingAsset" class="text-xs font-semibold text-primary-700">Uploading file…</p>
                    </div>
                    <div class="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label for="gm-source" class="mb-1.5 block text-xs font-bold text-gray-700">Issuing organisation</label>
                        <input id="gm-source" v-model="form.sourceName" maxlength="160" class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="e.g. Public Procurement Authority" />
                      </div>
                      <div>
                        <label for="gm-source-url" class="mb-1.5 block text-xs font-bold text-gray-700">Official notice link</label>
                        <input id="gm-source-url" v-model="form.sourceUrl" type="url" maxlength="1000" class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="https://example.gov.gh/notice" />
                      </div>
                    </div>
                    <div class="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label for="gm-status" class="mb-1.5 block text-xs font-bold text-gray-700">Publication action</label>
                        <select id="gm-status" v-model="form.status" class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500">
                          <option value="draft">Save as draft</option>
                          <option value="published">Publish now</option>
                          <option value="scheduled">Schedule for later</option>
                        </select>
                      </div>
                      <div v-if="form.status === 'scheduled'">
                        <label for="gm-schedule" class="mb-1.5 block text-xs font-bold text-gray-700">Publish date and time</label>
                        <input id="gm-schedule" v-model="form.scheduledAtLocal" type="datetime-local" required class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" />
                      </div>
                    </div>
                    <p v-if="formError" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800" role="alert">{{ formError }}</p>
                    <div class="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                      <button type="button" class="min-h-10 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50" @click="closeEditor">Cancel</button>
                      <button type="submit" :disabled="isSaving" class="inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm font-bold text-white disabled:opacity-60" :class="form.status === 'published' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-primary-600 hover:bg-primary-700'">
                        <span v-if="isSaving" class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
                        {{ isSaving ? 'Saving…' : form.status === 'published' ? 'Publish to Graphic Mail' : form.status === 'scheduled' ? 'Schedule notice' : 'Save draft' }}
                      </button>
                    </div>
                  </div>

                  <aside class="border-t border-gray-200 bg-gray-50 px-5 py-5 sm:px-7 lg:border-l lg:border-t-0">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-gray-500">Inbox preview</p>
                    <article class="mt-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                      <div class="flex items-center gap-3 border-b border-gray-100 pb-3">
                        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">GN</span>
                        <div class="min-w-0"><p class="truncate text-xs font-bold text-gray-900">Graphic NewsPlus</p><p class="truncate text-[10px] text-gray-500">Premium content alert</p></div>
                      </div>
                      <div class="pt-3">
                        <div class="flex flex-wrap gap-1">
                          <span v-for="categoryId in form.categoryIds" :key="categoryId" class="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-800">{{ categoryLabel(categoryId) }}</span>
                        </div>
                        <h3 class="mt-3 text-sm font-bold leading-5 text-gray-900">{{ form.subject || 'Your notice headline' }}</h3>
                        <p class="mt-2 whitespace-pre-line text-xs leading-5 text-gray-600">{{ form.preview || form.bodyText.slice(0, 220) || 'The inbox preview appears here as you write your notice.' }}</p>
                        <p v-if="form.sourceName" class="mt-3 text-[10px] font-semibold text-gray-500">Issued by {{ form.sourceName }}</p>
                      </div>
                    </article>
                    <div class="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-900">
                      <p class="font-bold">Recipient targeting</p>
                      <p class="mt-1">Readers with a matching premium category selection will see this notice in Graphic Mail.</p>
                    </div>
                  </aside>
                </form>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue';
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
  PaperAirplaneIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline';
import { PREMIUM_CONTENT_CATEGORIES } from '~/utils/contentCategories';
import type { GraphicMailCmsMessage, GraphicMailCmsStatus, GraphicMailContentType, PremiumMailCategoryId } from '~/utils/graphicMailCms';
import {
  createGraphicMailCmsMessage,
  deleteGraphicMailCmsMessage,
  fetchGraphicMailCms,
  setGraphicMailCmsMessageStatus,
  updateGraphicMailCmsMessage,
  uploadPremiumContentAsset,
} from '~/services/graphicMailCms';

definePageMeta({ layout: 'admin', middleware: ['admin-auth'] });
useHead({ title: 'Premium Content CMS | Graphic NewsPlus' });
const { $toast } = useNuxtApp();

const items = ref<GraphicMailCmsMessage[]>([]);
const stats = ref({ total: 0, draft: 0, scheduled: 0, published: 0, archived: 0 });
const isLoading = ref(true);
const loadError = ref('');
const editorOpen = ref(false);
const isSaving = ref(false);
const isUploadingAsset = ref(false);
const editingId = ref<string | null>(null);
const formError = ref('');
const filters = reactive({ q: '', categoryId: 'all', status: 'all' });
const form = reactive({
  subject: '',
  preview: '',
  bodyText: '',
  contentType: 'text' as GraphicMailContentType,
  assetUrl: '',
  assetName: '',
  assetMimeType: '',
  assetSize: 0,
  categoryIds: [] as PremiumMailCategoryId[],
  sourceName: '',
  sourceUrl: '',
  status: 'draft' as Exclude<GraphicMailCmsStatus, 'archived'>,
  scheduledAtLocal: '',
});

const metrics = computed(() => [
  { label: 'Total notices', value: stats.value.total, color: 'text-gray-900' },
  { label: 'Drafts', value: stats.value.draft, color: 'text-amber-600' },
  { label: 'Scheduled', value: stats.value.scheduled, color: 'text-blue-700' },
  { label: 'Published notices', value: stats.value.published, color: 'text-emerald-700' },
]);
const filteredItems = computed(() => items.value.filter(item => {
  if (filters.status !== 'all' && item.status !== filters.status) return false;
  if (filters.categoryId !== 'all' && !item.categoryIds.includes(filters.categoryId as PremiumMailCategoryId)) return false;
  const q = filters.q.trim().toLowerCase();
  if (q && !`${item.subject} ${item.preview} ${item.bodyText} ${item.sourceName}`.toLowerCase().includes(q)) return false;
  return true;
}));

async function loadMessages() {
  isLoading.value = true;
  loadError.value = '';
  try {
    const result = await fetchGraphicMailCms();
    items.value = result.items;
    stats.value = result.stats;
  } catch (err: any) {
    loadError.value = err?.data?.statusMessage || err?.message || 'Unable to load Graphic Mail content.';
  } finally {
    isLoading.value = false;
  }
}

function resetForm() {
  editingId.value = null;
  formError.value = '';
  Object.assign(form, {
    subject: '', preview: '', bodyText: '', contentType: 'text', assetUrl: '', assetName: '', assetMimeType: '', assetSize: 0, categoryIds: [], sourceName: '', sourceUrl: '', status: 'draft', scheduledAtLocal: '',
  });
}
function openCreate() {
  resetForm();
  editorOpen.value = true;
}
function toLocalDateTime(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
function openEdit(item: GraphicMailCmsMessage) {
  editingId.value = item.id;
  formError.value = '';
  Object.assign(form, {
    subject: item.subject,
    preview: item.preview,
    bodyText: item.bodyText,
    contentType: item.contentType || 'text',
    assetUrl: item.assetUrl || '',
    assetName: item.assetName || '',
    assetMimeType: item.assetMimeType || '',
    assetSize: item.assetSize || 0,
    categoryIds: [...item.categoryIds],
    sourceName: item.sourceName,
    sourceUrl: item.sourceUrl,
    status: item.status === 'archived' ? 'draft' : item.status,
    scheduledAtLocal: toLocalDateTime(item.scheduledAt),
  });
  editorOpen.value = true;
}
function closeEditor() {
  if (isSaving.value) return;
  editorOpen.value = false;
}
async function uploadSelectedAsset(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  formError.value = '';
  isUploadingAsset.value = true;
  try {
    const asset = await uploadPremiumContentAsset(file);
    if (asset.contentType !== form.contentType) {
      throw new Error(form.contentType === 'pdf' ? 'Choose a PDF document.' : 'Choose an image file.');
    }
    Object.assign(form, {
      assetUrl: asset.assetUrl,
      assetName: asset.assetName,
      assetMimeType: asset.assetMimeType,
      assetSize: asset.assetSize,
    });
  } catch (err: any) {
    formError.value = err?.data?.statusMessage || err?.message || 'Unable to upload this file.';
  } finally {
    isUploadingAsset.value = false;
    input.value = '';
  }
}
function clearAsset() {
  Object.assign(form, { assetUrl: '', assetName: '', assetMimeType: '', assetSize: 0 });
}

async function saveMessage() {
  formError.value = '';
  if (isUploadingAsset.value) {
    formError.value = 'Wait for the file upload to finish before saving.';
    return;
  }
  if (form.contentType !== 'text' && !form.assetUrl) {
    formError.value = 'Upload a PDF or image before saving this notice.';
    return;
  }
  if (!form.categoryIds.length) {
    formError.value = 'Choose at least one premium category.';
    return;
  }
  if (form.status === 'scheduled' && !form.scheduledAtLocal) {
    formError.value = 'Choose a date and time to schedule this notice.';
    return;
  }
  const scheduledAt = form.status === 'scheduled' ? new Date(form.scheduledAtLocal).toISOString() : null;
  if (form.status === 'scheduled' && scheduledAt && new Date(scheduledAt).getTime() <= Date.now()) {
    formError.value = 'The scheduled time must be in the future.';
    return;
  }
  const payload = {
    subject: form.subject,
    preview: form.preview,
    bodyText: form.contentType === 'text' ? form.bodyText : '',
    contentType: form.contentType,
    assetUrl: form.assetUrl,
    assetName: form.assetName,
    assetMimeType: form.assetMimeType,
    assetSize: form.assetSize,
    categoryIds: [...form.categoryIds],
    sourceName: form.sourceName,
    sourceUrl: form.sourceUrl,
    status: form.status,
    scheduledAt,
  };
  isSaving.value = true;
  try {
    if (editingId.value) await updateGraphicMailCmsMessage(editingId.value, payload);
    else await createGraphicMailCmsMessage(payload);
    $toast?.success?.(form.status === 'published' ? 'Notice published to Graphic Mail.' : form.status === 'scheduled' ? 'Notice scheduled.' : 'Draft saved.');
    editorOpen.value = false;
    await loadMessages();
  } catch (err: any) {
    formError.value = err?.data?.statusMessage || err?.message || 'Unable to save this notice.';
    $toast?.error?.(formError.value);
  } finally {
    isSaving.value = false;
  }
}
async function changeStatus(item: GraphicMailCmsMessage, status: GraphicMailCmsStatus) {
  try {
    await setGraphicMailCmsMessageStatus(item.id, status);
    $toast?.success?.(status === 'published' ? 'Notice published to Graphic Mail.' : status === 'archived' ? 'Notice archived.' : 'Notice returned to drafts.');
    await loadMessages();
  } catch (err: any) {
    $toast?.error?.(err?.data?.statusMessage || err?.message || 'Unable to update notice status.');
  }
}
async function publishNow(item: GraphicMailCmsMessage) {
  await changeStatus(item, 'published');
}
async function removeItem(item: GraphicMailCmsMessage) {
  if (!window.confirm(`Delete “${item.subject}”? This cannot be undone.`)) return;
  try {
    await deleteGraphicMailCmsMessage(item.id);
    $toast?.success?.('Notice deleted.');
    await loadMessages();
  } catch (err: any) {
    $toast?.error?.(err?.data?.statusMessage || err?.message || 'Unable to delete notice.');
  }
}
function categoryLabel(id: string) { return PREMIUM_CONTENT_CATEGORIES.find(category => category.id === id)?.label || id; }
function statusLabel(status: GraphicMailCmsStatus) { return ({ draft: 'Draft', scheduled: 'Scheduled', published: 'Published', archived: 'Archived' })[status]; }
function statusClass(status: GraphicMailCmsStatus) {
  return ({ draft: 'bg-gray-100 text-gray-700', scheduled: 'bg-blue-100 text-blue-800', published: 'bg-emerald-100 text-emerald-800', archived: 'bg-slate-200 text-slate-600' })[status];
}
function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

onMounted(loadMessages);
</script>
