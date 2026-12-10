<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
    <div class="max-w-md w-full text-center space-y-4">
      <div class="inline-flex items-center justify-center h-12 w-12 rounded-full bg-red-100 text-red-600 mb-2">
        <svg class="animate-spin h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      </div>
      <h2 class="text-xl font-bold text-gray-900">Redirecting to Sign In...</h2>
      <p class="text-sm text-gray-500">Opening login dialog on Graphic NewsPlus.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default'
});

useHead({
  title: 'Sign In - Graphic NewsPlus'
});

const showSignInModal = useState<boolean>('showSignInModal', () => false);

onMounted(() => {
  showSignInModal.value = true;
  navigateTo('/?al=t', { replace: true });
});
</script>
