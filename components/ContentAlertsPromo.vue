<template>
  <section class="bg-white py-10 sm:py-12" aria-labelledby="content-alerts-promo-heading">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 shadow-sm">
        <div class="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:p-10">
          <div>
            <div class="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-amber-800">
              <span class="relative flex h-2 w-2" aria-hidden="true">
                <span class="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-amber-600"></span>
              </span>
              Premium content alerts
            </div>
            <h2 id="content-alerts-promo-heading" class="mt-4 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Never miss a vacancy, tender, or auction notice.
            </h2>
            <p class="mt-3 max-w-2xl text-sm leading-7 text-stone-600 sm:text-base">
              Subscribe to premium content categories and get notified the moment new
              <span class="font-semibold text-stone-800">Vacancies, For Sale notices, Auction Sales, Tenders, Press Releases</span>,
              and other premium notices are published.
            </p>

            <div class="mt-5 flex flex-wrap gap-2">
              <span v-for="category in PREMIUM_CONTENT_CATEGORIES" :key="category.id" class="inline-flex items-center rounded-full border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700">
                {{ category.label }}
              </span>
            </div>

            <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button type="button" class="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-primary-600 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600" @click="open()">
                Subscribe to content alerts
                <svg class="h-4 w-4" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11.5m0 0-4.5-4.5m4.5 4.5L11 14.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <p class="text-sm text-stone-600">
                <span class="font-semibold text-stone-900">{{ CONTENT_ALERT_PRICE_LABEL }}</span>
                <span class="text-stone-400"> · </span>
                <span>small monthly fee</span>
              </p>
            </div>
          </div>

          <div class="rounded-2xl border border-stone-200 bg-white/80 p-5 backdrop-blur">
            <p class="text-sm font-bold text-stone-900">Standard notification channels</p>
            <ul class="mt-4 space-y-4">
              <li v-for="channel in CONTENT_ALERT_CHANNELS" :key="channel.id" class="flex items-start gap-3">
                <span class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                  <svg v-if="channel.id === 'in_app'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 0 0 5.454-1.31A8.967 8.967 0 0 1 18 9.75V9A6 6 0 0 0 6 9v.75a8.967 8.967 0 0 1-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 0 1-5.714 0m5.714 0a3 3 0 1 1-5.714 0"/></svg>
                  <svg v-else-if="channel.id === 'email'" class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"/></svg>
                  <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3"/></svg>
                </span>
                <span>
                  <span class="block text-sm font-semibold text-stone-900">{{ channel.label }}</span>
                  <span class="block text-sm text-stone-500">{{ channel.description }}</span>
                </span>
              </li>
            </ul>

            <p v-if="hasActiveRequest" class="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              You have a subscription request on this device{{ record?.status === 'pending_payment' ? ' (payment confirmation pending)' : '' }}.
              <button type="button" class="font-semibold underline underline-offset-2" @click="open()">View / update</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { CONTENT_ALERT_CHANNELS, CONTENT_ALERT_PRICE_LABEL, PREMIUM_CONTENT_CATEGORIES } from '~/utils/contentCategories';
import { useContentAlerts } from '~/composables/useContentAlerts';

const { open, hasActiveRequest, record } = useContentAlerts();
</script>
