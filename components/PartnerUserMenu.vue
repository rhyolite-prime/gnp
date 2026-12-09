<template>
  <Menu as="div" class="relative">
    <MenuButton
      class="flex max-w-[14rem] items-center gap-2 rounded-lg p-2 text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
      aria-label="Partner account menu"
    >
      <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">{{ initials }}</span>
      <span class="hidden min-w-0 sm:block">
        <span class="block truncate text-sm font-semibold text-gray-900">{{ displayName }}</span>
        <span v-if="email" class="block truncate text-xs text-gray-500">{{ email }}</span>
      </span>
      <ChevronDownIcon class="hidden h-4 w-4 shrink-0 text-gray-500 sm:block" aria-hidden="true" />
    </MenuButton>

    <MenuItems class="absolute right-0 z-50 mt-2 w-72 origin-top-right rounded-xl border border-gray-100 bg-white py-1 shadow-lg focus:outline-none">
      <!-- Profile summary -->
      <div class="border-b border-gray-100 px-4 py-3">
        <div class="flex items-start gap-3">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">{{ initials }}</span>
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-gray-900">{{ displayName }}</p>
            <p v-if="email" class="truncate text-xs text-gray-500">{{ email }}</p>
            <p v-if="partnerName" class="mt-1 inline-flex max-w-full items-center gap-1 rounded-md bg-gray-100 px-1.5 py-0.5 text-[11px] font-semibold text-gray-600">
              <BuildingOfficeIcon class="h-3 w-3 shrink-0" />
              <span class="truncate">{{ partnerName }}</span>
            </p>
          </div>
        </div>
      </div>

      <!-- Profile info -->
      <div class="border-b border-gray-100 px-4 py-3">
        <p class="mb-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">Profile info</p>
        <dl class="space-y-1.5 text-xs">
          <div class="flex items-start justify-between gap-3">
            <dt class="text-gray-500">Name</dt>
            <dd class="truncate text-right font-semibold text-gray-800">{{ displayName }}</dd>
          </div>
          <div v-if="email" class="flex items-start justify-between gap-3">
            <dt class="text-gray-500">Email</dt>
            <dd class="truncate text-right font-semibold text-gray-800" :title="email">{{ email }}</dd>
          </div>
          <div v-if="partnerName" class="flex items-start justify-between gap-3">
            <dt class="text-gray-500">Partner</dt>
            <dd class="truncate text-right font-semibold text-gray-800">{{ partnerName }}</dd>
          </div>
        </dl>
      </div>

      <MenuItem v-slot="{ active }">
        <NuxtLink
          to="/partners/dashboard"
          :class="[active ? 'bg-gray-50 text-primary-700' : 'text-gray-700', 'flex items-center gap-2 px-4 py-2.5 text-sm']"
        >
          <Squares2X2Icon class="h-4 w-4 text-gray-400" aria-hidden="true" />
          Dashboard
        </NuxtLink>
      </MenuItem>
      <MenuItem v-slot="{ active }">
        <NuxtLink
          to="/partners/dashboard/users"
          :class="[active ? 'bg-gray-50 text-primary-700' : 'text-gray-700', 'flex items-center gap-2 px-4 py-2.5 text-sm']"
        >
          <UsersIcon class="h-4 w-4 text-gray-400" aria-hidden="true" />
          User management
        </NuxtLink>
      </MenuItem>
      <MenuItem v-slot="{ active }">
        <NuxtLink
          to="/partners/dashboard/settings"
          :class="[active ? 'bg-gray-50 text-primary-700' : 'text-gray-700', 'flex items-center gap-2 px-4 py-2.5 text-sm']"
        >
          <Cog6ToothIcon class="h-4 w-4 text-gray-400" aria-hidden="true" />
          Account settings
        </NuxtLink>
      </MenuItem>

      <div class="my-1 border-t border-gray-100"></div>

      <MenuItem v-slot="{ active }">
        <button
          type="button"
          :class="[active ? 'bg-red-50 text-red-700' : 'text-gray-700', 'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm']"
          @click="signOut"
        >
          <ArrowRightOnRectangleIcon class="h-4 w-4 text-gray-400" aria-hidden="true" />
          Log out
        </button>
      </MenuItem>
    </MenuItems>
  </Menu>
</template>

<script setup lang="ts">
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/vue'
import {
  ChevronDownIcon,
  BuildingOfficeIcon,
  Squares2X2Icon,
  UsersIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/vue/24/outline'
import { usePartnerAuthStore } from '~/stores/partner-auth'

const authStore = usePartnerAuthStore()

// Both values come from the store's cookie-backed getters, so they survive a
// reload before the partner ref is repopulated.
const email = computed(() => authStore.partnerEmail || '')
const partnerName = computed(() => authStore.partnerName || '')
const displayName = computed(() => authStore.fullName || email.value || 'Partner admin')
const initials = computed(() =>
  displayName.value
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase()
)

const signOut = async () => {
  authStore.clearPartner()
  await navigateTo('/partners/account/login')
}
</script>
