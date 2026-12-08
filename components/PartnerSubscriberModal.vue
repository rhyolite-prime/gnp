<template>
  <div class="relative z-50" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>

    <div class="fixed inset-0 z-10 overflow-y-auto">
      <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div class="relative transform overflow-hidden rounded-lg bg-white px-4 pb-4 pt-5 text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-2xl sm:p-6">

          <div class="absolute right-0 top-0 hidden pr-4 pt-4 sm:block">
            <button
              type="button"
              class="rounded-md bg-white text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              @click="$emit('close')"
            >
              <span class="sr-only">Close</span>
              <XMarkIcon class="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div class="sm:flex sm:items-start">
            <div class="mx-auto flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 sm:mx-0 sm:h-10 sm:w-10">
              <component :is="isEditing ? PencilSquareIcon : UserPlusIcon" class="h-6 w-6 text-primary-600" aria-hidden="true" />
            </div>
            <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left w-full">
              <h3 class="text-base font-semibold leading-6 text-gray-900" id="modal-title">
                {{ isEditing ? 'Edit Subscriber' : 'Add New Subscriber' }}
              </h3>
              <p class="mt-1 text-sm text-gray-500">
                {{ isEditing
                  ? 'Update the details of the subscriber.'
                  : 'Enter the details of the new subscriber and choose how their subscription access is granted.' }}
              </p>

              <!-- Remaining quota hint -->
              <div
                v-if="!isEditing && typeof remainingQuota === 'number'"
                class="mt-3 flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold"
                :class="remainingQuota > 0
                  ? 'border-slate-200 bg-slate-50 text-slate-600'
                  : 'border-red-200 bg-red-50 text-red-700'"
              >
                <span class="flex items-center gap-1.5">
                  <TicketIcon class="h-4 w-4" />
                  Subscriber seats remaining
                </span>
                <span class="text-sm font-black text-slate-900">{{ remainingQuota }}</span>
              </div>

              <!-- ── Wizard progress ───────────────────────────────────────── -->
              <nav aria-label="Progress" class="mt-5">
                <ol role="list" class="flex items-start">
                  <li
                    v-for="(wizardStep, index) in wizardSteps"
                    :key="wizardStep.id"
                    :class="[
                      'relative flex flex-col items-center',
                      index < wizardSteps.length - 1 ? 'flex-1' : 'w-7 flex-none'
                    ]"
                  >
                    <!-- Connector runs between circles only, never behind the label text -->
                    <div
                      v-if="index < wizardSteps.length - 1"
                      class="absolute left-1/2 top-3.5 hidden h-0.5 w-full sm:block"
                      :class="currentStep > wizardStep.step ? 'bg-primary-600' : 'bg-slate-200'"
                      aria-hidden="true"
                    ></div>

                    <span
                      :class="[
                        'relative z-10 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors',
                        currentStep > wizardStep.step
                          ? 'bg-primary-600 text-white'
                          : currentStep === wizardStep.step
                            ? 'bg-primary-600 text-white ring-4 ring-primary-100'
                            : 'bg-slate-200 text-slate-500'
                      ]"
                      :aria-current="currentStep === wizardStep.step ? 'step' : undefined"
                    >
                      <CheckIcon v-if="currentStep > wizardStep.step" class="h-4 w-4" />
                      <span v-else>{{ wizardStep.step }}</span>
                    </span>

                    <span
                      :class="[
                        'mt-2 hidden max-w-full px-1 text-center text-[11px] font-semibold leading-tight sm:block',
                        currentStep >= wizardStep.step ? 'text-primary-700' : 'text-slate-500'
                      ]"
                    >
                      {{ wizardStep.label }}
                    </span>
                  </li>
                </ol>
                <!-- Compact step label for small screens -->
                <p class="mt-2 text-xs font-bold text-slate-700 sm:hidden">
                  Step {{ currentStep }} of {{ wizardSteps.length }} · {{ currentStepMeta.label }}
                </p>
              </nav>

              <form @submit.prevent="handleSubmit" class="mt-5">

                <!-- ══ STEP 1 — Subscriber details ═══════════════════════════ -->
                <div v-if="currentStep === 1" class="space-y-4">
                  <div>
                    <h4 class="text-sm font-bold text-slate-900">Subscriber details</h4>
                    <p class="mt-0.5 text-xs text-slate-500">Who is this seat being assigned to?</p>
                  </div>

                  <div class="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-6">
                    <div class="sm:col-span-3">
                      <label for="first-name" class="block text-sm font-medium leading-6 text-gray-900">First Name</label>
                      <div class="mt-2">
                        <input
                          v-model="form.firstName"
                          type="text"
                          name="first-name"
                          id="first-name"
                          autocomplete="given-name"
                          required
                          :class="[
                            'block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset placeholder:text-gray-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6',
                            showDetailsErrors && detailsErrors.firstName
                              ? 'ring-red-300 focus:ring-red-500'
                              : 'ring-gray-300 focus:ring-primary-600'
                          ]"
                        />
                        <p v-if="showDetailsErrors && detailsErrors.firstName" class="mt-1 flex items-center gap-1 text-xs font-semibold text-red-600">
                          <ExclamationTriangleIcon class="h-3.5 w-3.5" />
                          {{ detailsErrors.firstName }}
                        </p>
                      </div>
                    </div>

                    <div class="sm:col-span-3">
                      <label for="last-name" class="block text-sm font-medium leading-6 text-gray-900">Last Name</label>
                      <div class="mt-2">
                        <input
                          v-model="form.lastName"
                          type="text"
                          name="last-name"
                          id="last-name"
                          autocomplete="family-name"
                          required
                          :class="[
                            'block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset placeholder:text-gray-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6',
                            showDetailsErrors && detailsErrors.lastName
                              ? 'ring-red-300 focus:ring-red-500'
                              : 'ring-gray-300 focus:ring-primary-600'
                          ]"
                        />
                        <p v-if="showDetailsErrors && detailsErrors.lastName" class="mt-1 flex items-center gap-1 text-xs font-semibold text-red-600">
                          <ExclamationTriangleIcon class="h-3.5 w-3.5" />
                          {{ detailsErrors.lastName }}
                        </p>
                      </div>
                    </div>

                    <div class="sm:col-span-3">
                      <label for="phone" class="block text-sm font-medium leading-6 text-gray-900">Phone Number</label>
                      <div class="mt-2">
                        <input
                          v-model="form.phoneNumber"
                          type="text"
                          name="phone"
                          id="phone"
                          autocomplete="tel"
                          class="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-primary-600 sm:text-sm sm:leading-6"
                        />
                      </div>
                    </div>

                    <div class="sm:col-span-3">
                      <label for="email" class="block text-sm font-medium leading-6 text-gray-900">Email Address</label>
                      <div class="mt-2">
                        <input
                          v-model="form.email"
                          type="email"
                          name="email"
                          id="email"
                          autocomplete="email"
                          required
                          :class="[
                            'block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset placeholder:text-gray-400 focus:ring-2 focus:ring-inset sm:text-sm sm:leading-6',
                            showDetailsErrors && detailsErrors.email
                              ? 'ring-red-300 focus:ring-red-500'
                              : 'ring-gray-300 focus:ring-primary-600'
                          ]"
                        />
                        <p v-if="showDetailsErrors && detailsErrors.email" class="mt-1 flex items-center gap-1 text-xs font-semibold text-red-600">
                          <ExclamationTriangleIcon class="h-3.5 w-3.5" />
                          {{ detailsErrors.email }}
                        </p>
                      </div>
                    </div>
                  </div>

                  <!-- Edit mode: read-only subscription snapshot -->
                  <div v-if="isEditing" class="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div class="flex items-start gap-3">
                      <InformationCircleIcon class="h-5 w-5 flex-shrink-0 text-slate-500" />
                      <div class="text-sm">
                        <p class="font-semibold text-slate-800">Current subscription access</p>
                        <p class="mt-0.5 text-slate-600">
                          {{ formatPartnerDate(subscriber?.activatedOn) }} —
                          {{ formatPartnerDate(subscriber?.validUntil) }}
                        </p>
                        <p class="mt-1 text-xs text-slate-500">
                          Subscription access cannot be changed while editing. Remove and re-add the subscriber, or assign a plan, to change their access window.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- ══ STEP 2 — Subscription access ══════════════════════════ -->
                <div v-else-if="currentStep === 2" class="space-y-4">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 class="text-sm font-bold text-slate-900">Subscription access</h4>
                      <p class="mt-0.5 text-xs text-slate-500">Choose how {{ firstNameLabel }} receives access.</p>
                    </div>
                    <span
                      v-if="partnerWindow.isEstimated"
                      class="inline-flex items-center rounded-md bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20"
                    >
                      Estimated period
                    </span>
                  </div>

                  <!-- Partner's own subscription window -->
                  <div class="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                    <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Your partner subscription</p>
                    <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                      <span class="font-bold text-slate-900">{{ formatPartnerDate(partnerWindow.startDate) }}</span>
                      <ArrowRightIcon class="h-3.5 w-3.5 text-slate-400" />
                      <span class="font-bold text-slate-900">{{ formatPartnerDate(partnerWindow.endDate) }}</span>
                      <span v-if="partnerWindow.planName" class="text-slate-500">· {{ partnerWindow.planName }}</span>
                      <span v-if="partnerWindow.billingCycle" class="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                        {{ partnerWindow.billingCycle }}
                      </span>
                    </div>
                    <p class="mt-1.5 text-xs font-medium" :class="partnerDaysRemaining > 0 ? 'text-slate-500' : 'text-red-600'">
                      <template v-if="partnerDaysRemaining > 0">
                        {{ partnerDaysRemaining }} day{{ partnerDaysRemaining === 1 ? '' : 's' }} of subscription time remaining
                        ({{ partnerWindowDurationDays }} days total in this period).
                      </template>
                      <template v-else>
                        This partner subscription period has ended. Renew it before granting subscriber access.
                      </template>
                    </p>
                  </div>

                  <!-- Option 1: inherit the partner's full subscription -->
                  <div
                    :class="[
                      'relative rounded-xl border-2 transition-all',
                      mode === 'full'
                        ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-200'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    ]"
                  >
                    <button
                      type="button"
                      class="flex w-full items-start gap-3 p-4 text-left focus:outline-none"
                      @click="selectMode('full')"
                    >
                      <span
                        :class="[
                          'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2',
                          mode === 'full' ? 'border-primary-600 bg-primary-600' : 'border-slate-300'
                        ]"
                      >
                        <span v-if="mode === 'full'" class="h-2 w-2 rounded-full bg-white"></span>
                      </span>
                      <span class="min-w-0">
                        <span class="block text-sm font-bold text-slate-900">
                          Inherit full subscription on the partner account
                        </span>
                        <span class="mt-1 block text-xs leading-relaxed text-slate-600">
                          The subscriber shares your organisation's subscription window — the same start
                          and end dates as your partner account.
                        </span>
                        <span class="mt-2 flex flex-wrap items-center gap-1.5">
                          <span class="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700">
                            <CalendarDaysIcon class="h-3.5 w-3.5" />
                            {{ formatPartnerDate(partnerWindow.startDate) }} — {{ formatPartnerDate(partnerWindow.endDate) }}
                          </span>
                          <span class="rounded-md bg-primary-100 px-2 py-1 text-[11px] font-bold text-primary-700">
                            Full period
                          </span>
                        </span>
                      </span>
                    </button>
                  </div>

                  <!-- Option 2: define a duration inside the partner period -->
                  <div
                    :class="[
                      'relative rounded-xl border-2 transition-all',
                      mode === 'duration'
                        ? 'border-primary-600 bg-primary-50 ring-2 ring-primary-200'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    ]"
                  >
                    <button
                      type="button"
                      class="flex w-full items-start gap-3 p-4 text-left focus:outline-none"
                      @click="selectMode('duration')"
                    >
                      <span
                        :class="[
                          'mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2',
                          mode === 'duration' ? 'border-primary-600 bg-primary-600' : 'border-slate-300'
                        ]"
                      >
                        <span v-if="mode === 'duration'" class="h-2 w-2 rounded-full bg-white"></span>
                      </span>
                      <span class="min-w-0">
                        <span class="block text-sm font-bold text-slate-900">
                          Define a duration inside your subscription period
                        </span>
                        <span class="mt-1 block text-xs leading-relaxed text-slate-600">
                          Grant a shorter window. It starts today and must end on or before
                          <span class="font-semibold text-slate-800">{{ formatPartnerDate(partnerWindow.endDate) }}</span>.
                        </span>
                      </span>
                    </button>

                    <!-- Duration controls -->
                    <div v-if="mode === 'duration'" class="px-4 pb-4">
                      <div class="flex flex-col gap-2 sm:flex-row">
                        <div class="sm:w-32">
                          <label for="grant-duration" class="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Duration</label>
                          <input
                            id="grant-duration"
                            v-model.number="durationValue"
                            type="number"
                            min="1"
                            step="1"
                            class="block w-full rounded-lg border-slate-200 bg-white py-2 text-sm font-semibold text-slate-900 shadow-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                          />
                        </div>
                        <div class="sm:w-36">
                          <label for="grant-unit" class="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-500">Unit</label>
                          <select
                            id="grant-unit"
                            v-model="durationUnit"
                            class="block w-full rounded-lg border-slate-200 bg-white py-2 text-sm font-semibold text-slate-900 shadow-sm focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                          >
                            <option v-for="u in PARTNER_DURATION_UNITS" :key="u.value" :value="u.value">{{ u.label }}</option>
                          </select>
                        </div>
                        <div class="flex-1 sm:self-end sm:pb-2">
                          <span class="text-[11px] font-semibold text-slate-500">
                            Maximum allowed:
                            <span class="font-bold text-slate-800">{{ maxDurationInDays }} days</span>
                          </span>
                        </div>
                      </div>

                      <!-- Quick presets -->
                      <div v-if="durationPresets.length" class="mt-2 flex flex-wrap gap-1.5">
                        <button
                          v-for="preset in durationPresets"
                          :key="preset.label"
                          type="button"
                          class="rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-primary-400 hover:text-primary-700"
                          @click="applyPreset(preset)"
                        >
                          {{ preset.label }}
                        </button>
                      </div>
                    </div>
                  </div>

                  <!-- Inline validation for this step -->
                  <ul v-if="preview && preview.errors.length" class="space-y-1 rounded-lg bg-red-50 px-3 py-2 ring-1 ring-inset ring-red-200">
                    <li v-for="error in preview.errors" :key="error" class="flex items-start gap-1.5 text-xs font-semibold text-red-700">
                      <ExclamationTriangleIcon class="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
                      {{ error }}
                    </li>
                  </ul>
                </div>

                <!-- ══ STEP 3 — Review & confirm ═════════════════════════════ -->
                <div v-else class="space-y-4">
                  <div>
                    <h4 class="text-sm font-bold text-slate-900">Review &amp; confirm</h4>
                    <p class="mt-0.5 text-xs text-slate-500">Check the details below before saving.</p>
                  </div>

                  <!-- Subscriber summary -->
                  <div class="overflow-hidden rounded-xl border border-slate-200">
                    <div class="flex items-start justify-between gap-3 bg-slate-50 px-4 py-3">
                      <div class="flex items-center gap-3">
                        <span class="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-primary-600 to-indigo-600 text-sm font-bold text-white">
                          {{ initials }}
                        </span>
                        <div class="min-w-0">
                          <p class="truncate text-sm font-bold text-slate-900">{{ fullName }}</p>
                          <p class="truncate text-xs text-slate-500">{{ form.email || 'No email provided' }}</p>
                        </div>
                      </div>
                      <button type="button" class="flex-none text-xs font-bold text-primary-600 hover:text-primary-700" @click="goToStep(1)">
                        Edit
                      </button>
                    </div>
                    <dl v-if="form.phoneNumber" class="divide-y divide-slate-100 text-sm">
                      <div class="flex items-center justify-between px-4 py-2.5">
                        <dt class="text-slate-500">Phone</dt>
                        <dd class="font-semibold text-slate-900">{{ form.phoneNumber }}</dd>
                      </div>
                    </dl>
                  </div>

                  <!-- Subscription summary -->
                  <div v-if="preview" class="overflow-hidden rounded-xl border"
                    :class="preview.isValid ? 'border-primary-200' : 'border-red-200'"
                  >
                    <div class="flex items-center justify-between bg-slate-50 px-4 py-3">
                      <p class="text-[11px] font-bold uppercase tracking-wider" :class="preview.isValid ? 'text-primary-700' : 'text-red-700'">
                        Subscription access
                      </p>
                      <div class="flex items-center gap-2">
                        <span v-if="preview.isValid" class="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-1 text-[11px] font-bold text-green-700 ring-1 ring-inset ring-green-600/20">
                          <CheckCircleIcon class="h-3.5 w-3.5" /> Within your subscription
                        </span>
                        <button type="button" class="text-xs font-bold text-primary-600 hover:text-primary-700" @click="goToStep(2)">
                          Edit
                        </button>
                      </div>
                    </div>

                    <div class="px-4 py-3">
                      <p class="text-xs font-semibold text-slate-600">
                        {{ mode === 'full'
                          ? 'Inherits the full partner subscription'
                          : 'Custom duration inside your subscription period' }}
                      </p>

                      <div class="mt-3 grid grid-cols-3 gap-2">
                        <div class="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
                          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Access starts</p>
                          <p class="mt-0.5 text-sm font-extrabold text-slate-900">{{ formatPartnerDate(preview.startDate) }}</p>
                        </div>
                        <div class="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
                          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Access ends</p>
                          <p class="mt-0.5 text-sm font-extrabold text-slate-900">{{ formatPartnerDate(preview.endDate) }}</p>
                        </div>
                        <div class="rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200">
                          <p class="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total</p>
                          <p class="mt-0.5 text-sm font-extrabold text-slate-900">{{ preview.durationInDays }} <span class="text-xs font-semibold text-slate-500">days</span></p>
                        </div>
                      </div>

                      <!-- Coverage bar -->
                      <div class="mt-3">
                        <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600">
                          <span>
                            {{ mode === 'full' ? 'Matches your partner subscription — full inherited access' : 'Covers ' + preview.shareOfPartnerPeriod + '% of your remaining subscription time' }}
                          </span>
                          <span class="text-slate-400">Ends {{ formatPartnerDate(partnerWindow.endDate) }} at the latest</span>
                        </div>
                        <div class="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            class="h-full rounded-full transition-all duration-300"
                            :class="preview.isValid ? 'bg-primary-600' : 'bg-red-500'"
                            :style="{ width: Math.max(2, Math.min(preview.shareOfPartnerPeriod, 100)) + '%' }"
                          ></div>
                        </div>
                      </div>

                      <!-- Errors -->
                      <ul v-if="preview.errors.length" class="mt-3 space-y-1">
                        <li v-for="error in preview.errors" :key="error" class="flex items-start gap-1.5 text-xs font-semibold text-red-700">
                          <ExclamationTriangleIcon class="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
                          {{ error }}
                        </li>
                      </ul>

                      <!-- Acknowledgement -->
                      <label
                        v-if="preview.isValid"
                        class="mt-3 flex cursor-pointer items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 ring-1 ring-inset ring-slate-200"
                      >
                        <input
                          v-model="acknowledged"
                          type="checkbox"
                          class="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span class="text-xs font-semibold text-slate-700">
                          I confirm this subscriber will have access from
                          <span class="font-bold text-slate-900">{{ formatPartnerDate(preview.startDate) }}</span>
                          until
                          <span class="font-bold text-slate-900">{{ formatPartnerDate(preview.endDate) }}</span>
                          <template v-if="preview.mode === 'full'">
                            , matching my partner subscription inherited from
                            <span class="font-bold text-slate-900">{{ formatPartnerDate(preview.inheritedFrom) }}</span>
                          </template>
                          , never beyond my partner subscription expiry.
                        </span>
                      </label>
                    </div>
                  </div>
                </div>

                <!-- ── Navigation ─────────────────────────────────────────── -->
                <div class="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <button
                      type="button"
                      class="inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:w-auto"
                      @click="handleCancel"
                    >
                      {{ currentStep === 1 ? 'Cancel' : 'Back' }}
                    </button>
                    <span v-if="currentStep === 1" class="ml-2 hidden text-xs text-slate-400 sm:inline">
                      Esc to close
                    </span>
                  </div>

                  <div class="flex items-center gap-3 sm:justify-end">
                    <span
                      v-if="currentStep === 1 && showDetailsErrors && !detailsValid"
                      class="text-xs font-semibold text-red-600 sm:hidden"
                    >
                      Complete the required fields
                    </span>
                    <span
                      v-if="currentStep > 1 && !advanceBlockedReason"
                      class="hidden text-xs font-semibold text-slate-400 sm:block"
                    >
                      Step {{ currentStep }} of {{ wizardSteps.length }}
                    </span>
                    <span
                      v-else-if="advanceBlockedReason"
                      class="hidden max-w-[220px] truncate text-xs font-semibold text-amber-600 sm:block"
                      :title="advanceBlockedReason"
                    >
                      {{ advanceBlockedReason }}
                    </span>
                    <!-- Kept enabled so clicking it can explain what is missing. -->
                    <button
                      v-if="currentStep < wizardSteps.length"
                      type="button"
                      :disabled="loading"
                      :title="advanceBlockedReason || ''"
                      class="inline-flex w-full justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
                      @click="nextStep"
                    >
                      Continue
                      <ArrowRightIcon class="ml-1.5 h-4 w-4" />
                    </button>
                    <button
                      v-else
                      type="submit"
                      :disabled="submitDisabled"
                      :title="submitDisabledReason || ''"
                      class="inline-flex w-full justify-center rounded-md bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-500 sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span v-if="loading" class="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                      {{ loading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Add Subscriber') }}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  XMarkIcon,
  UserPlusIcon,
  PencilSquareIcon,
  TicketIcon,
  CalendarDaysIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  CheckIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/vue/24/outline'
import { reactive, ref, computed, watch, onMounted, onBeforeUnmount, type PropType } from 'vue'
import dayjs from 'dayjs'
import type { CommercialPartner, PartnerSubscriptionGrantMode } from '~/models'
import {
  PARTNER_DURATION_UNITS,
  resolvePartnerSubscriptionWindow,
  partnerWindowDurationInDays,
  remainingPartnerDays,
  durationInDays,
  buildSubscriberGrantPreview,
  formatPartnerDate as formatPartnerDateValue,
} from '~/utils/partnerSubscriptionWindow'

const formatPartnerDate = formatPartnerDateValue

const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  subscriber: {
    type: Object as PropType<any>,
    default: null,
  },
  /** The signed-in partner account — its own subscription window bounds every grant. */
  partner: {
    type: Object as PropType<CommercialPartner | null>,
    default: null,
  },
  /** Seats left on the partner account, used to warn before saving. */
  remainingQuota: {
    type: Number,
    default: undefined,
  },
  /** Optional preset for the grant mode (used by previews/tests). */
  initialMode: {
    type: String as PropType<PartnerSubscriptionGrantMode>,
    default: 'full',
  },
  initialDuration: {
    type: Number,
    default: 1,
  },
  initialUnit: {
    type: String as PropType<'days' | 'weeks' | 'months'>,
    default: 'months',
  },
})

const emit = defineEmits(['close', 'save'])

const isEditing = computed(() => Boolean(props.subscriber))

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
})

// ── Subscription grant state ──────────────────────────────────────────────────
const mode = ref<PartnerSubscriptionGrantMode>(props.initialMode || 'full')
const durationValue = ref<number | string>(props.initialDuration ?? 1)
const durationUnit = ref<'days' | 'weeks' | 'months'>(props.initialUnit || 'months')
const acknowledged = ref(false)

const selectMode = (next: PartnerSubscriptionGrantMode) => {
  mode.value = next
}

const partnerWindow = computed(() => resolvePartnerSubscriptionWindow(props.partner))
const partnerWindowDurationDays = computed(() => partnerWindowDurationInDays(partnerWindow.value))
const partnerDaysRemaining = computed(() => remainingPartnerDays(partnerWindow.value))

/** Longest window a subscriber can be granted: today (or partner start) → partner expiry. */
const maxDurationInDays = computed(() => {
  const { startDate, endDate } = partnerWindow.value
  if (!endDate || !startDate) return 0
  const today = dayjs().startOf('day')
  const start = today.isAfter(dayjs(startDate).startOf('day')) ? today : dayjs(startDate).startOf('day')
  const diff = dayjs(endDate).startOf('day').diff(start, 'day')
  return diff > 0 ? diff : 0
})

const durationPresets = computed(() => {
  const presets: { label: string; value: number; unit: 'days' | 'weeks' | 'months' }[] = [
    { label: '1 month', value: 1, unit: 'months' },
    { label: '3 months', value: 3, unit: 'months' },
    { label: '6 months', value: 6, unit: 'months' },
    { label: '1 year', value: 12, unit: 'months' },
  ]
  return presets.filter(p => durationInDays(p.value, p.unit) <= maxDurationInDays.value)
})

const applyPreset = (preset: { value: number; unit: 'days' | 'weeks' | 'months' }) => {
  durationValue.value = preset.value
  durationUnit.value = preset.unit
}

const preview = computed(() => {
  if (isEditing.value) return null
  return buildSubscriberGrantPreview({
    mode: mode.value,
    partnerWindow: partnerWindow.value,
    durationValue: durationValue.value,
    durationUnit: durationUnit.value,
  })
})

// ── Wizard ───────────────────────────────────────────────────────────────────
interface WizardStep {
  step: number
  id: string
  label: string
}

/** Edit mode has a single step: subscription access is not editable in place. */
const wizardSteps = computed<WizardStep[]>(() =>
  isEditing.value
    ? [{ step: 1, id: 'details', label: 'Subscriber details' }]
    : [
        { step: 1, id: 'details', label: 'Subscriber details' },
        { step: 2, id: 'subscription', label: 'Subscription access' },
        { step: 3, id: 'review', label: 'Review & confirm' },
      ]
)

const currentStep = ref(1)
const lastStep = computed(() => wizardSteps.value.length)

const currentStepMeta = computed<WizardStep>(
  () => wizardSteps.value.find(s => s.step === currentStep.value) ?? wizardSteps.value[0]!
)

const goToStep = (step: number) => {
  currentStep.value = Math.min(Math.max(step, 1), lastStep.value)
  if (currentStep.value !== 1) showDetailsErrors.value = false
}

/** Step-1 validation: required identity fields + basic email shape. */
const detailsErrors = computed(() => {
  const errors: Record<string, string> = {}
  if (!form.firstName.trim()) errors.firstName = 'First name is required.'
  if (!form.lastName.trim()) errors.lastName = 'Last name is required.'
  if (!form.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  return errors
})

const detailsValid = computed(() => Object.keys(detailsErrors.value).length === 0)

const quotaExhausted = computed(
  () => typeof props.remainingQuota === 'number' && props.remainingQuota <= 0 && !isEditing.value
)

/** Whether the current step allows moving forward. */
const canAdvance = computed(() => {
  if (currentStep.value === 1) return detailsValid.value
  if (currentStep.value === 2) return Boolean(preview.value?.isValid)
  return true
})

const advanceBlockedReason = computed(() => {
  if (currentStep.value === 1) {
    return detailsValid.value ? '' : Object.values(detailsErrors.value)[0] || 'Complete the required fields.'
  }
  if (currentStep.value === 2) {
    return preview.value?.isValid ? '' : preview.value?.errors[0] || 'Select how subscription access is granted.'
  }
  return ''
})

const submitDisabled = computed(() => {
  if (props.loading) return true
  if (isEditing.value) return !detailsValid.value
  if (quotaExhausted.value) return true
  if (!detailsValid.value) return true
  if (!preview.value?.isValid) return true
  return !acknowledged.value
})

const submitDisabledReason = computed(() => {
  if (quotaExhausted.value) return 'No subscriber seats remaining on your partner account.'
  if (!detailsValid.value) return Object.values(detailsErrors.value)[0] || 'Complete the required fields.'
  if (!preview.value?.isValid) return preview.value?.errors[0] || 'Complete the subscription access details.'
  if (!acknowledged.value) return 'Tick the confirmation box to enable saving.'
  return ''
})

/** Errors are hidden until the admin actually tries to move past step 1. */
const showDetailsErrors = ref(false)

const nextStep = () => {
  if (!canAdvance.value) {
    if (currentStep.value === 1) showDetailsErrors.value = true
    return
  }
  if (currentStep.value === 1) showDetailsErrors.value = false
  goToStep(currentStep.value + 1)
}

/** "Back" walks the wizard backwards; on step 1 it cancels the wizard. */
const handleCancel = () => {
  if (currentStep.value === 1) {
    emit('close')
    return
  }
  goToStep(currentStep.value - 1)
}

const initials = computed(() => {
  const first = form.firstName.trim().charAt(0)
  const last = form.lastName.trim().charAt(0)
  return (first + last).toUpperCase() || '?'
})

const fullName = computed(() => {
  const name = `${form.firstName.trim()} ${form.lastName.trim()}`.trim()
  return name || 'New subscriber'
})

const firstNameLabel = computed(() => form.firstName.trim() || 'this subscriber')

// ── Keyboard support ─────────────────────────────────────────────────────────
const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  // Alt+Arrow keys jump between steps, matching the Continue / Back buttons.
  if (event.altKey && event.key === 'ArrowRight' && currentStep.value < lastStep.value && canAdvance.value) {
    event.preventDefault()
    nextStep()
  }
  if (event.altKey && event.key === 'ArrowLeft' && currentStep.value > 1) {
    event.preventDefault()
    goToStep(currentStep.value - 1)
  }
}

onMounted(() => {
  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  if (typeof document !== 'undefined') {
    document.removeEventListener('keydown', onKeydown)
  }
})

// Reset the acknowledgement whenever the grant changes — the admin must re-confirm.
watch(
  () => [mode.value, durationValue.value, durationUnit.value, partnerWindow.value.startDate, partnerWindow.value.endDate],
  () => {
    acknowledged.value = false
  }
)

watch(
  () => props.subscriber,
  (newVal) => {
    currentStep.value = 1
    if (newVal) {
      form.firstName = newVal.firstName || ''
      form.lastName = newVal.lastName || ''
      form.email = newVal.email || ''
      form.phoneNumber = newVal.phoneNumber || ''
    } else {
      form.firstName = ''
      form.lastName = ''
      form.email = ''
      form.phoneNumber = ''
      mode.value = props.initialMode || 'full'
      durationValue.value = props.initialDuration ?? 1
      durationUnit.value = props.initialUnit || 'months'
      acknowledged.value = false
    }
  },
  { immediate: true }
)

const handleSubmit = () => {
  // Guard: submission is only possible from the final step with a valid grant.
  if (currentStep.value !== lastStep.value) {
    nextStep()
    return
  }
  if (submitDisabled.value) return

  const payload: Record<string, any> = { ...form }

  if (!isEditing.value && preview.value) {
    payload.subscriptionGrantMode = preview.value.mode
    payload.subscriptionStartDate = preview.value.startDate
    payload.subscriptionEndDate = preview.value.endDate
    payload.durationInDays = preview.value.durationInDays
    payload.inheritsPartnerSubscription = preview.value.mode === 'full'
  }

  emit('save', payload)
}
</script>
