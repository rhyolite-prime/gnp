<template>
  <div class="bg-slate-900 min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
    <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5"></div>
    <div class="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 bg-primary-600/10 rounded-full blur-3xl"></div>

    <div class="max-w-md w-full relative z-10">
      <div class="bg-slate-800/50 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/10 p-8 sm:p-10 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/20">
          <ExclamationTriangleIcon class="h-8 w-8 text-amber-400" />
        </div>
        <h2 class="mt-6 text-xl font-bold text-white">Invitation link is incomplete</h2>
        <p class="mt-2 text-sm text-slate-400">
          This page needs your unique invitation token. Please open the complete link from your
          invitation email, or paste the token below.
        </p>

        <form class="mt-6 space-y-3 text-left" @submit.prevent="openToken">
          <label for="invite-token" class="block text-sm font-bold text-slate-300">Invitation token</label>
          <input
            id="invite-token"
            v-model="tokenInput"
            type="text"
            autocomplete="off"
            class="block w-full px-4 py-3 rounded-2xl bg-slate-900/50 border-white/10 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary-500 focus:border-transparent sm:text-sm transition-all shadow-inner"
            placeholder="Paste your invitation token"
          />
          <button
            type="submit"
            :disabled="!tokenInput.trim()"
            class="w-full flex justify-center items-center py-3.5 px-4 rounded-2xl text-base font-bold text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            Continue
          </button>
        </form>

        <NuxtLink
          to="/partners/account/login"
          class="mt-6 inline-block text-sm font-bold text-primary-500 hover:text-primary-400 transition-colors"
        >
          Back to Sign In
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ExclamationTriangleIcon } from '@heroicons/vue/24/outline'

definePageMeta({
  layout: 'default',
})

useHead({
  title: 'Accept Partner Invitation - Graphic NewsPlus',
  meta: [{ name: 'robots', content: 'noindex, nofollow' }],
})

const router = useRouter()
const tokenInput = ref('')

const openToken = () => {
  const token = tokenInput.value.trim()
  if (!token) return
  router.push(`/partner/accept-invitation/${encodeURIComponent(token)}`)
}
</script>
