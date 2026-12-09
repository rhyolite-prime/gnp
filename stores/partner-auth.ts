import { defineStore, skipHydrate } from 'pinia';
import type { PartnerSigninResponseModel } from '../models';

const STORAGE_KEY = 'partnerAuth';
const IDENTITY_COOKIE = 'gnp-partner-user-identity';
const PROFILE_COOKIE = 'gnp-partner-user-profile';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const COOKIE_OPTIONS = {
    maxAge: COOKIE_MAX_AGE,
    secure: true,
    sameSite: 'strict' as const,
    priority: 'medium' as const,
};

/**
 * The subset of the sign-in response we persist for display. The token lives in
 * its own cookie; the transient two-factor fields are not needed after login.
 */
type PartnerProfile = Pick<
    PartnerSigninResponseModel,
    'fullName' | 'partnerEmail' | 'partnerUserEmail' | 'partnerName' | 'partnerUserId'
>;

function toProfile(info: PartnerSigninResponseModel): PartnerProfile {
    return {
        fullName: info.fullName,
        partnerEmail: info.partnerEmail,
        partnerUserEmail: info.partnerUserEmail,
        partnerName: info.partnerName,
        partnerUserId: info.partnerUserId,
    };
}

function isProfile(value: unknown): value is PartnerProfile {
    return !!value && typeof value === 'object' && 'partnerName' in value && 'partnerEmail' in value;
}

export const usePartnerAuthStore = defineStore('partnerAuth', () => {
    const gnpPartnerUserIdentityCookie = useCookie<string | null>(IDENTITY_COOKIE, COOKIE_OPTIONS);

    // Persist the display metadata in a cookie as well as sessionStorage. A cookie
    // is readable during SSR and survives reloads, new tabs and browser restarts;
    // sessionStorage alone is per-tab and invisible to the server, which let
    // Pinia's SSR hydration wipe the restored partner name on every reload — the
    // dashboard then fell back to "Daily Graphic".
    const partnerProfileCookie = useCookie<PartnerProfile | null>(PROFILE_COOKIE, {
        ...COOKIE_OPTIONS,
        default: () => null,
    });

    const partner = ref<PartnerSigninResponseModel | null>(null);
    const isAuthenticated = ref(false);
    const accessToken = ref<string | null>(null);

    /**
     * Convenience getters used across the partner portal. They fall back to the
     * persisted cookie so the header and dashboard render correctly on the first
     * paint after a hard reload.
     */
    const partnerName = computed(() => partner.value?.partnerName || partnerProfileCookie.value?.partnerName || '');
    const partnerEmail = computed(() => partner.value?.partnerEmail || partnerProfileCookie.value?.partnerEmail || '');
    const partnerUserEmail = computed(() => partner.value?.partnerUserEmail || partnerProfileCookie.value?.partnerUserEmail || '');
    const fullName = computed(() => partner.value?.fullName || partnerProfileCookie.value?.fullName || '');
    const partnerUserId = computed(() => partner.value?.partnerUserId || partnerProfileCookie.value?.partnerUserId || '');

    /**
     * Writes the session to every persistence layer so the next reload, a new
     * tab, or a server render can all restore it.
     */
    function persistSession(info: PartnerSigninResponseModel) {
        gnpPartnerUserIdentityCookie.value = info.token;
        partnerProfileCookie.value = toProfile(info);
        if (import.meta.client) {
            try {
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
                    partner: info,
                    accessToken: info.token,
                    isAuthenticated: true,
                }));
            } catch {
                // sessionStorage can throw (e.g. private browsing); the cookies
                // above still persist the session.
            }
        }
    }

    /**
     * Sets the partner authentication data and persists it to storage
     * @param partnerInfo The sign-in response data for the partner
     */
    function setPartner(partnerInfo: PartnerSigninResponseModel | null) {
        if (!partnerInfo) {
            clearPartner();
            return;
        }
        partner.value = partnerInfo;
        isAuthenticated.value = true;
        accessToken.value = partnerInfo.token || null;
        persistSession(partnerInfo);
    }

    /**
     * Clears the partner authentication session from every persistence layer.
     */
    function clearPartner() {
        partner.value = null;
        isAuthenticated.value = false;
        accessToken.value = null;
        gnpPartnerUserIdentityCookie.value = null;
        partnerProfileCookie.value = null;
        if (import.meta.client) {
            try {
                sessionStorage.removeItem(STORAGE_KEY);
            } catch {
                // Ignore storage failures on logout.
            }
        }
    }

    /**
     * Restores the partner session. Prefers the freshest same-tab source
     * (sessionStorage, client only), then falls back to the cookies, which are
     * also readable during SSR and survive new tabs / browser restarts.
     */
    function initializeFromStorage() {
        let info: PartnerSigninResponseModel | null = null;
        let token: string | null = null;

        if (import.meta.client) {
            try {
                const raw = sessionStorage.getItem(STORAGE_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (parsed?.partner && parsed?.accessToken) {
                        info = parsed.partner;
                        token = parsed.accessToken;
                    }
                }
            } catch {
                // Clear corrupted storage so it can't keep breaking restoration.
                try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
            }
        }

        const cookieToken = gnpPartnerUserIdentityCookie.value;
        if (!token && cookieToken) {
            token = cookieToken;
        }
        if (!info && cookieToken && isProfile(partnerProfileCookie.value)) {
            info = {
                ...partnerProfileCookie.value,
                token: cookieToken,
                requiresTwoFactorAuth: false,
                requestId: '',
            };
        }

        if (!token) return;

        accessToken.value = token;
        isAuthenticated.value = true;
        if (info) partner.value = info;

        // Re-sync the persistence layers on the client only (never send Set-Cookie
        // from SSR). This also migrates legacy sessions that only had sessionStorage.
        if (import.meta.client && info) {
            persistSession(info);
        }
    }

    // Initialize on both server and client. Cookies are readable in both
    // environments, so SSR renders the correct metadata and the client restores
    // the session after a reload instead of being overwritten by hydration.
    initializeFromStorage();

    return {
        gnpPartnerUserIdentityCookie,
        // These refs are restored from cookie/sessionStorage above. Skip Pinia's
        // SSR hydration so the server's (possibly empty) payload cannot wipe them.
        partner: skipHydrate(partner),
        isAuthenticated: skipHydrate(isAuthenticated),
        accessToken: skipHydrate(accessToken),
        partnerName,
        partnerEmail,
        partnerUserEmail,
        fullName,
        partnerUserId,
        setPartner,
        clearPartner,
        initializeFromStorage,
    };
});
