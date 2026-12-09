import { usePartnerAuthStore } from '~/stores/partner-auth'

export default defineNuxtRouteMiddleware((to, from) => {
  const partnerAuthStore = usePartnerAuthStore()
  const cookie = useCookie('gnp-partner-user-identity')

  // The store restores itself from its cookies at creation time (on the server
  // and the client), so this is usually already populated after a reload.
  partnerAuthStore.initializeFromStorage()

  // If we have a token in the store, we're good
  if (partnerAuthStore.accessToken) {
    return
  }

  // If we have a cookie but no store token, try to restore
  if (cookie.value) {
    // Note: The store's initializeFromStorage handles this on the client-side,
    // but in middleware (which runs on both server and client), we ensure the token is set.
    partnerAuthStore.accessToken = cookie.value
    partnerAuthStore.isAuthenticated = true
    return
  }

  // If no token and no cookie, redirect to partner login
  // Avoid infinite redirect loop if we're already on the login page
  if (to.path !== '/partners/account/login') {
    return navigateTo('/partners/account/login')
  }
})
