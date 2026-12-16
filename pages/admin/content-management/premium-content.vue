<template>
  <div class="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
    <header class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">Premium content operations</p>
        <h1 class="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">Premium Content CMS</h1>
        <p class="mt-2 max-w-2xl text-sm leading-6 text-gray-600">Create, schedule, and manage premium content tied to selected newspaper editions and pages.</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="inline-flex min-h-10 items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 text-sm font-semibold text-gray-700 hover:bg-gray-50" :disabled="isLoading" @click="loadMessages">
          <ArrowPathIcon class="h-4 w-4" :class="isLoading ? 'animate-spin' : ''" /> Refresh
        </button>
        <button type="button" class="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary-600 px-4 text-sm font-bold text-white shadow-sm hover:bg-primary-700" @click="openCreate">
          <PlusIcon class="h-4 w-4" /> Create premium content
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
            <p class="mt-1 line-clamp-2 max-w-4xl text-xs leading-5 text-gray-600">{{ item.preview || item.notes || item.bodyText }}</p>
            <p v-if="item.editionTitle" class="mt-1 text-xs font-semibold text-primary-800">{{ item.editionTitle }} · Pages {{ (item.pageNumbers || []).join(', ') }}</p>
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

                <form class="max-h-[calc(100dvh-5rem)] overflow-y-auto sm:max-h-[calc(100dvh-7rem)]" @submit.prevent="saveMessage">
                  <div class="border-b border-gray-100 px-4 py-4 sm:px-7">
                    <ol class="grid grid-cols-3 gap-2" aria-label="Premium content creation steps">
                      <li v-for="(step, index) in wizardSteps" :key="step.title" class="min-w-0">
                        <button type="button" class="flex w-full items-center gap-2 rounded-xl p-2 text-left sm:p-3" :class="wizardStep === index ? 'bg-primary-50 text-primary-800' : wizardStep > index ? 'text-emerald-800' : 'text-gray-400'" :aria-current="wizardStep === index ? 'step' : undefined" :disabled="index > wizardStep + 1" @click="jumpToStep(index)">
                          <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold" :class="wizardStep === index ? 'bg-primary-600 text-white' : wizardStep > index ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'">{{ index + 1 }}</span>
                          <span class="min-w-0"><span class="block truncate text-[11px] font-bold sm:text-xs">{{ step.title }}</span><span class="hidden truncate text-[10px] sm:block">{{ step.hint }}</span></span>
                        </button>
                      </li>
                    </ol>
                  </div>

                  <div class="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)]">
                    <div class="min-h-[360px] space-y-5 px-4 py-5 sm:px-7">
                      <section v-if="wizardStep === 0" class="space-y-4" aria-labelledby="wizard-edition-title">
                        <div>
                          <h3 id="wizard-edition-title" class="text-base font-bold text-gray-900">Choose categories and an edition</h3>
                          <p class="mt-1 text-xs leading-5 text-gray-500">Select the premium categories first. They’ll draft the headline, inbox summary, and reader notes for you.</p>
                        </div>
                        <fieldset>
                          <legend class="mb-2 text-xs font-bold text-gray-700">Premium categories <span class="text-red-600">*</span></legend>
                          <div class="grid grid-cols-2 gap-2">
                            <label v-for="category in PREMIUM_CONTENT_CATEGORIES" :key="category.id" class="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs" :class="form.categoryIds.includes(category.id) ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-gray-200 text-gray-700 hover:bg-gray-50'">
                              <input v-model="form.categoryIds" type="checkbox" :value="category.id" class="rounded border-gray-300 text-primary-600 focus:ring-primary-600" />
                              <span>{{ category.label }}</span>
                            </label>
                          </div>
                          <p class="mt-1 text-[10px] text-gray-500">{{ form.categoryIds.length }} selected · headline, summary and reader notes are generated from these categories.</p>
                        </fieldset>
                        <div class="border-t border-gray-100 pt-4">
                          <p class="mb-2 text-xs font-bold text-gray-700">Newspaper edition <span class="text-red-600">*</span></p>
                        <div class="flex gap-2">
                          <label class="relative min-w-0 flex-1">
                            <MagnifyingGlassIcon class="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <input v-model="editionSearch" class="h-10 w-full rounded-lg border-gray-300 pl-9 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="Search title or publication" aria-label="Search newspaper editions" @keydown.enter.prevent="loadEditions" />
                          </label>
                          <button type="button" class="min-h-10 rounded-lg border border-gray-300 px-3 text-xs font-bold text-gray-700 hover:bg-gray-50" :disabled="isLoadingEditions" @click="loadEditions">Search</button>
                        </div>
                        <p v-if="editionsError" class="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800" role="alert">{{ editionsError }}</p>
                        <div v-if="isLoadingEditions" class="space-y-2" role="status"><div v-for="n in 3" :key="n" class="h-16 animate-pulse rounded-xl bg-gray-100" /><p class="text-center text-xs text-gray-500">Loading editions…</p></div>
                        <div v-else class="max-h-[42dvh] space-y-2 overflow-y-auto pr-1">
                          <button v-for="edition in editions" :key="edition.id" type="button" class="flex min-h-[68px] w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors" :class="form.editionId === edition.id ? 'border-primary-400 bg-primary-50 ring-1 ring-primary-200' : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'" @click="selectEdition(edition)">
                            <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><NewspaperIcon class="h-5 w-5" /></span>
                            <span class="min-w-0 flex-1"><span class="block truncate text-sm font-bold text-gray-900">{{ edition.title }}</span><span class="mt-0.5 block truncate text-xs text-gray-600">{{ edition.publicationName }} · {{ formatEditionDate(edition.publicationDate) }}</span></span>
                            <CheckCircleIcon v-if="form.editionId === edition.id" class="h-5 w-5 shrink-0 text-primary-600" />
                          </button>
                          <p v-if="!editions.length" class="rounded-xl border border-dashed border-gray-300 p-6 text-center text-xs text-gray-500">No editions found. Try a different title or publication.</p>
                        </div>
                        <div v-if="selectedEdition" class="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900"><span class="font-bold">Selected:</span> {{ selectedEdition.title }} · {{ selectedEdition.publicationName }}</div>
                        </div>
                      </section>

                      <section v-else-if="wizardStep === 1" class="space-y-4" aria-labelledby="wizard-pages-title">
                        <div>
                          <h3 id="wizard-pages-title" class="text-base font-bold text-gray-900">Mark the premium pages</h3>
                          <p class="mt-1 text-xs leading-5 text-gray-500">Enter page numbers, separated by commas. Ranges are supported, for example <strong>2, 5–7</strong>.</p>
                        </div>
                        <div class="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs"><p class="font-bold text-gray-900">{{ selectedEdition?.title || form.editionTitle }}</p><p class="mt-0.5 text-gray-600">{{ selectedEdition?.publicationName || form.publicationName }} · {{ formatEditionDate(selectedEdition?.publicationDate || form.publicationDate) }}</p></div>
                        <div class="flex gap-2">
                          <label class="min-w-0 flex-1"><span class="mb-1 block text-xs font-semibold text-gray-700">Page numbers</span><input v-model="pageInput" inputmode="numeric" class="h-11 w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="e.g. 2, 5-7" aria-label="Page numbers" @keydown.enter.prevent="addPagesFromInput" /></label>
                          <button type="button" class="mt-5 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg bg-primary-600 px-4 text-xs font-bold text-white hover:bg-primary-700" @click="addPagesFromInput"><PlusIcon class="h-4 w-4" /> Add pages</button>
                        </div>
                        <p v-if="pageSelectionError" class="text-xs text-red-700" role="alert">{{ pageSelectionError }}</p>
                        <div class="rounded-xl border border-gray-200 p-3">
                          <div class="flex items-center justify-between gap-2"><p class="text-xs font-bold text-gray-900">Selected pages <span class="font-normal text-gray-500">({{ form.pageNumbers.length }})</span></p><button v-if="form.pageNumbers.length" type="button" class="text-xs font-semibold text-red-700 hover:underline" @click="clearSelectedPages">Clear all</button></div>
                          <div v-if="form.pageNumbers.length" class="mt-3 flex flex-wrap gap-2"><span v-for="page in form.pageNumbers" :key="page" class="inline-flex min-h-9 items-center gap-1 rounded-lg bg-blue-50 pl-3 pr-1 text-xs font-bold text-blue-900">Page {{ page }}<button type="button" class="flex h-7 w-7 items-center justify-center rounded-md text-blue-700 hover:bg-blue-100" :aria-label="`Remove page ${page}`" @click="removePage(page)"><XMarkIcon class="h-4 w-4" /></button></span></div>
                          <p v-else class="mt-2 text-xs text-gray-500">No pages selected yet.</p>
                        </div>
                        <p class="rounded-lg bg-amber-50 px-3 py-2 text-[11px] leading-5 text-amber-900">Only these pages will be available when readers open this premium content from Graphic Mail.</p>
                      </section>

                      <section v-else class="space-y-4" aria-labelledby="wizard-details-title">
                        <div><h3 id="wizard-details-title" class="text-base font-bold text-gray-900">Review the generated content</h3><p class="mt-1 text-xs leading-5 text-gray-500">A headline, inbox summary, and reader notes were drafted from your categories, edition, and page selection. You can edit any of them before publishing.</p></div>
                        <div><label for="gm-subject" class="mb-1.5 block text-xs font-bold text-gray-700">Premium content headline <span class="text-red-600">*</span></label><input id="gm-subject" v-model="form.subject" required maxlength="200" class="h-11 w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="e.g. Public tender notice — road rehabilitation" /></div>
                        <div><label for="gm-notes" class="mb-1.5 block text-xs font-bold text-gray-700">Notes for readers <span class="text-red-600">*</span></label><textarea id="gm-notes" v-model="form.notes" required rows="5" maxlength="8000" class="w-full rounded-lg border-gray-300 text-sm leading-6 focus:border-primary-500 focus:ring-primary-500" placeholder="Explain what the reader will find in the marked pages, key requirements, dates, or points to pay attention to." /><p class="mt-1 text-right text-[10px] text-gray-400">{{ form.notes.length }}/8,000</p></div>
                        <div><label for="gm-preview" class="mb-1.5 block text-xs font-bold text-gray-700">Inbox summary <span class="font-normal text-gray-500">(optional)</span></label><textarea id="gm-preview" v-model="form.preview" rows="2" maxlength="400" class="w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" placeholder="Short note shown in the Graphic Mail list" /></div>
                        <div class="grid gap-3 sm:grid-cols-2"><div><label for="gm-status" class="mb-1.5 block text-xs font-bold text-gray-700">Publication action</label><select id="gm-status" v-model="form.status" class="h-11 w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500"><option value="draft">Save as draft</option><option value="published">Publish now</option><option value="scheduled">Schedule for later</option></select></div><div v-if="form.status === 'scheduled'"><label for="gm-schedule" class="mb-1.5 block text-xs font-bold text-gray-700">Publish date and time</label><input id="gm-schedule" v-model="form.scheduledAtLocal" type="datetime-local" required class="h-11 w-full rounded-lg border-gray-300 text-sm focus:border-primary-500 focus:ring-primary-500" /></div></div>
                      </section>
                      <p v-if="formError" class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800" role="alert">{{ formError }}</p>
                    </div>

                    <aside class="border-t border-gray-200 bg-gray-50 px-4 py-5 sm:px-7 lg:border-l lg:border-t-0">
                      <p class="text-[11px] font-bold uppercase tracking-wider text-gray-500">Reader preview</p>
                      <article class="mt-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <div class="flex items-center gap-3 border-b border-gray-100 pb-3"><span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">GN</span><div class="min-w-0"><p class="truncate text-xs font-bold text-gray-900">Graphic NewsPlus</p><p class="truncate text-[10px] text-gray-500">Premium content alert</p></div></div>
                        <div class="pt-3"><div class="flex flex-wrap gap-1"><span v-for="categoryId in form.categoryIds" :key="categoryId" class="rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-800">{{ categoryLabel(categoryId) }}</span></div><h3 class="mt-3 text-sm font-bold leading-5 text-gray-900">{{ form.subject || 'Your premium content headline' }}</h3><p class="mt-2 whitespace-pre-line text-xs leading-5 text-gray-600">{{ form.preview || form.notes || 'Reader guidance appears here.' }}</p><div v-if="form.editionTitle" class="mt-3 rounded-lg bg-blue-50 p-2.5 text-[10px] font-semibold text-blue-900">{{ form.editionTitle }} · Pages {{ form.pageNumbers.join(', ') }}</div></div>
                      </article>
                      <div class="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-900"><p class="font-bold">Page access</p><p class="mt-1">The reader opens the selected newspaper edition directly and limits navigation to the pages marked in this wizard.</p></div>
                    </aside>
                  </div>

                  <div class="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 bg-white px-4 py-3 sm:px-7">
                    <button type="button" class="min-h-11 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50" @click="closeEditor">Cancel</button>
                    <div class="flex gap-2"><button v-if="wizardStep > 0" type="button" class="min-h-11 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-700 hover:bg-gray-50" @click="wizardStep--">Back</button><button v-if="wizardStep < wizardSteps.length - 1" type="button" class="min-h-11 rounded-lg bg-primary-600 px-5 text-sm font-bold text-white hover:bg-primary-700" @click="nextWizardStep">Continue</button><button v-else type="submit" :disabled="isSaving" class="inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-bold text-white disabled:opacity-60" :class="form.status === 'published' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-primary-600 hover:bg-primary-700'"><span v-if="isSaving" class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />{{ isSaving ? 'Saving…' : form.status === 'published' ? 'Publish content' : form.status === 'scheduled' ? 'Schedule content' : 'Save draft' }}</button></div>
                  </div>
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
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot } from '@headlessui/vue';
import {
  ArrowPathIcon,
  ArrowTopRightOnSquareIcon,
  CheckCircleIcon,
  EnvelopeIcon,
  MagnifyingGlassIcon,
  NewspaperIcon,
  PaperAirplaneIcon,
  PencilSquareIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/vue/24/outline';
import { PREMIUM_CONTENT_CATEGORIES } from '~/utils/contentCategories';
import { generatePremiumContentDraft } from '~/utils/premiumContentGeneration';
import type { NewsPaper } from '~/models';
import type { GraphicMailCmsMessage, GraphicMailCmsStatus, PremiumMailCategoryId } from '~/utils/graphicMailCms';
import { getNewsPaperPublications } from '~/services/admin';
import {
  createGraphicMailCmsMessage,
  deleteGraphicMailCmsMessage,
  fetchGraphicMailCms,
  setGraphicMailCmsMessageStatus,
  updateGraphicMailCmsMessage,
} from '~/services/graphicMailCms';

definePageMeta({ layout: 'admin', middleware: ['admin-auth'] });
useHead({ title: 'Premium Content CMS | Graphic NewsPlus' });
const { $toast } = useNuxtApp();

type EditionOption = {
  id: string;
  uniqueId: string;
  title: string;
  publicationId: string;
  publicationName: string;
  publicationDate: string;
};

const wizardSteps = [
  { title: 'Setup', hint: 'Categories and edition' },
  { title: 'Pages', hint: 'Mark premium pages' },
  { title: 'Guidance', hint: 'Review and publish' },
];
const items = ref<GraphicMailCmsMessage[]>([]);
const stats = ref({ total: 0, draft: 0, scheduled: 0, published: 0, archived: 0 });
const isLoading = ref(true);
const loadError = ref('');
const editorOpen = ref(false);
const isSaving = ref(false);
const editingId = ref<string | null>(null);
const formError = ref('');
const wizardStep = ref(0);
const editionSearch = ref('');
const isLoadingEditions = ref(false);
const editionsError = ref('');
const editions = ref<EditionOption[]>([]);
const selectedEdition = ref<EditionOption | null>(null);
const pageInput = ref('');
const pageSelectionError = ref('');
const filters = reactive({ q: '', categoryId: 'all', status: 'all' });
const form = reactive({
  subject: '',
  preview: '',
  bodyText: '',
  contentType: 'newspaper' as const,
  assetUrl: '',
  assetName: '',
  assetMimeType: '',
  assetSize: 0,
  editionId: '',
  editionUniqueId: '',
  editionTitle: '',
  publicationName: '',
  publicationDate: '',
  pageNumbers: [] as number[],
  notes: '',
  categoryIds: [] as PremiumMailCategoryId[],
  sourceName: '',
  sourceUrl: '',
  status: 'draft' as Exclude<GraphicMailCmsStatus, 'archived'>,
  scheduledAtLocal: '',
});
const lastGeneratedFields = ref({ subject: '', preview: '', notes: '' });
const isInitializingForm = ref(false);
watch(() => form.categoryIds.join('|'), () => {
  if (!isInitializingForm.value) regenerateAutoGeneratedFields();
}, { flush: 'sync' });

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
  if (q && !`${item.subject} ${item.preview} ${item.notes || ''} ${item.editionTitle || ''} ${item.publicationName || ''}`.toLowerCase().includes(q)) return false;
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
    loadError.value = err?.data?.statusMessage || err?.message || 'Unable to load Premium Content.';
  } finally {
    isLoading.value = false;
  }
}

async function loadEditions() {
  isLoadingEditions.value = true;
  editionsError.value = '';
  try {
    const result: any = await getNewsPaperPublications({ pageNo: 1, pageSize: 100, query: editionSearch.value.trim() });
    const records = Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : [];
    editions.value = records
      .filter((paper: NewsPaper) => paper?.id && paper.isPublished && !paper.isArchived)
      .map((paper: NewsPaper) => ({
        id: String(paper.id),
        uniqueId: String(paper.id),
        title: String(paper.title || 'Untitled edition'),
        publicationId: String(paper.publicationId || ''),
        publicationName: String(paper.publicationName || 'Newspaper'),
        publicationDate: String(paper.publicationDate || paper.publishedDate || ''),
      }));
    if (selectedEdition.value && !editions.value.some(item => item.id === selectedEdition.value?.id)) {
      editions.value.unshift(selectedEdition.value);
    }
  } catch (err: any) {
    editionsError.value = err?.data?.message || err?.message || 'Unable to load newspaper editions.';
  } finally {
    isLoadingEditions.value = false;
  }
}

function resetForm() {
  editingId.value = null;
  formError.value = '';
  wizardStep.value = 0;
  pageInput.value = '';
  pageSelectionError.value = '';
  selectedEdition.value = null;
  isInitializingForm.value = true;
  lastGeneratedFields.value = { subject: '', preview: '', notes: '' };
  Object.assign(form, {
    subject: '', preview: '', bodyText: '', contentType: 'newspaper', assetUrl: '', assetName: '', assetMimeType: '', assetSize: 0,
    editionId: '', editionUniqueId: '', editionTitle: '', publicationName: '', publicationDate: '', pageNumbers: [], notes: '',
    categoryIds: [], sourceName: '', sourceUrl: '', status: 'draft', scheduledAtLocal: '',
  });
  isInitializingForm.value = false;
}
function openCreate() {
  resetForm();
  editorOpen.value = true;
  void loadEditions();
}
function selectEdition(edition: EditionOption) {
  if (form.editionId !== edition.id) form.pageNumbers = [];
  selectedEdition.value = edition;
  Object.assign(form, {
    editionId: edition.id,
    editionUniqueId: edition.uniqueId,
    editionTitle: edition.title,
    publicationName: edition.publicationName,
    publicationDate: edition.publicationDate,
    sourceName: edition.publicationName,
  });
  pageSelectionError.value = '';
  regenerateAutoGeneratedFields();
}
function regenerateAutoGeneratedFields() {
  const generated = generatePremiumContentDraft(form.categoryIds, form.editionTitle, form.pageNumbers);
  if (!generated) return;
  if (!form.subject.trim() || form.subject === lastGeneratedFields.value.subject) form.subject = generated.subject;
  if (!form.preview.trim() || form.preview === lastGeneratedFields.value.preview) form.preview = generated.preview;
  if (!form.notes.trim() || form.notes === lastGeneratedFields.value.notes) form.notes = generated.notes;
  lastGeneratedFields.value = generated;
}
function jumpToStep(index: number) {
  if (index < wizardStep.value) wizardStep.value = index;
  else if (index === wizardStep.value + 1) nextWizardStep();
}
function nextWizardStep() {
  formError.value = '';
  if (wizardStep.value === 0 && !form.categoryIds.length) {
    formError.value = 'Choose at least one premium category to continue.';
    return;
  }
  if (wizardStep.value === 0 && !form.editionId) {
    formError.value = 'Choose a newspaper edition to continue.';
    return;
  }
  if (wizardStep.value === 1 && !form.pageNumbers.length) {
    formError.value = 'Add at least one page from this edition.';
    return;
  }
  wizardStep.value = Math.min(wizardSteps.length - 1, wizardStep.value + 1);
}
function addPagesFromInput() {
  pageSelectionError.value = '';
  const raw = pageInput.value.trim();
  if (!raw) {
    pageSelectionError.value = 'Enter one or more page numbers.';
    return;
  }
  const additions: number[] = [];
  for (const part of raw.split(',')) {
    const match = part.trim().match(/^(\d+)\s*(?:[-–—]\s*(\d+))?$/);
    if (!match) {
      pageSelectionError.value = 'Use page numbers separated by commas, such as 2, 5-7.';
      return;
    }
    const first = Number(match[1]);
    const last = Number(match[2] || match[1]);
    if (first < 1 || last < first || last > 1000 || last - first > 199) {
      pageSelectionError.value = 'Pages must be between 1 and 1000; each range can contain at most 200 pages.';
      return;
    }
    for (let page = first; page <= last; page += 1) additions.push(page);
  }
  const combined = [...new Set([...form.pageNumbers, ...additions])].sort((a, b) => a - b);
  if (combined.length > 200) {
    pageSelectionError.value = 'Select no more than 200 pages for one premium content item.';
    return;
  }
  form.pageNumbers = combined;
  pageInput.value = '';
  regenerateAutoGeneratedFields();
}
function removePage(page: number) {
  form.pageNumbers = form.pageNumbers.filter(value => value !== page);
  regenerateAutoGeneratedFields();
}
function clearSelectedPages() {
  form.pageNumbers = [];
  regenerateAutoGeneratedFields();
}
function formatEditionDate(value: string) {
  if (!value) return 'Date not provided';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium' }).format(date);
}
function toLocalDateTime(value: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
function openEdit(item: GraphicMailCmsMessage) {
  isInitializingForm.value = true;
  editingId.value = item.id;
  formError.value = '';
  wizardStep.value = 0;
  pageInput.value = '';
  pageSelectionError.value = '';
  selectedEdition.value = item.editionId ? {
    id: item.editionId,
    uniqueId: item.editionUniqueId || item.editionId,
    title: item.editionTitle || 'Newspaper edition',
    publicationId: '',
    publicationName: item.publicationName || item.sourceName || 'Newspaper',
    publicationDate: item.publicationDate || '',
  } : null;
  Object.assign(form, {
    subject: item.subject,
    preview: item.preview,
    bodyText: '',
    contentType: 'newspaper',
    assetUrl: '', assetName: '', assetMimeType: '', assetSize: 0,
    editionId: item.editionId || '',
    editionUniqueId: item.editionUniqueId || '',
    editionTitle: item.editionTitle || '',
    publicationName: item.publicationName || '',
    publicationDate: item.publicationDate || '',
    pageNumbers: [...(item.pageNumbers || [])],
    notes: item.notes || item.bodyText || '',
    categoryIds: [...item.categoryIds],
    sourceName: item.publicationName || item.sourceName,
    sourceUrl: '',
    status: item.status === 'archived' ? 'draft' : item.status,
    scheduledAtLocal: toLocalDateTime(item.scheduledAt),
  });
  lastGeneratedFields.value = { subject: form.subject, preview: form.preview, notes: form.notes };
  isInitializingForm.value = false;
  editorOpen.value = true;
  void loadEditions();
}
function closeEditor() {
  if (isSaving.value) return;
  editorOpen.value = false;
}
async function saveMessage() {
  formError.value = '';
  if (!form.editionId || !form.editionUniqueId) {
    wizardStep.value = 0;
    formError.value = 'Choose a newspaper edition.';
    return;
  }
  if (!form.pageNumbers.length) {
    wizardStep.value = 1;
    formError.value = 'Select at least one page from the edition.';
    return;
  }
  if (!form.categoryIds.length) {
    formError.value = 'Choose at least one premium category.';
    return;
  }
  if (!form.notes.trim()) {
    formError.value = 'Add notes to guide the reader.';
    return;
  }
  if (form.status === 'scheduled' && !form.scheduledAtLocal) {
    formError.value = 'Choose a date and time to schedule this content.';
    return;
  }
  let scheduledAt: string | null = null;
  if (form.status === 'scheduled') {
    const parsedDate = new Date(form.scheduledAtLocal);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
      formError.value = 'The scheduled time must be in the future.';
      return;
    }
    scheduledAt = parsedDate.toISOString();
  }
  const payload = {
    subject: form.subject,
    preview: form.preview,
    bodyText: '',
    contentType: 'newspaper',
    assetUrl: '', assetName: '', assetMimeType: '', assetSize: 0,
    editionId: form.editionId,
    editionUniqueId: form.editionUniqueId,
    editionTitle: form.editionTitle,
    publicationName: form.publicationName,
    publicationDate: form.publicationDate,
    pageNumbers: [...form.pageNumbers],
    notes: form.notes,
    categoryIds: [...form.categoryIds],
    sourceName: form.publicationName,
    sourceUrl: '',
    status: form.status,
    scheduledAt,
  };
  isSaving.value = true;
  try {
    if (editingId.value) await updateGraphicMailCmsMessage(editingId.value, payload);
    else await createGraphicMailCmsMessage(payload);
    $toast?.success?.(form.status === 'published' ? 'Premium content published to Graphic Mail.' : form.status === 'scheduled' ? 'Premium content scheduled.' : 'Premium content draft saved.');
    editorOpen.value = false;
    await loadMessages();
  } catch (err: any) {
    formError.value = err?.data?.statusMessage || err?.message || 'Unable to save premium content.';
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
