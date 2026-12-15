export interface BaseApiResponse<T> {
    result: T;
    success: boolean;
    message: string;
    unAuthorizedRequest: boolean;
    error: Error;
    targetUrl?: string;
}

  

export interface Error {
    code: boolean;
    details: boolean;
    message: any;
    validationErrors: any;
}

export interface BaseEntityModel {
    id: string;
    createdAt: string;
}


export interface BasePaginationModel<T> {
    pageNo: number;
    totalCount: number;
    totalPages: number;
    data: T;

    lowerBound: number;
    upperBound: number;
}

export interface GnpUser extends BaseEntityModel  {
    email: string;
    firstName: string;
    lastName: string;
    userId: string;
    username: string;
    country: string;

    
}

export interface GnpUserAuthModel {
    email: string;
    fullName: string;
    token: number;
    userId: string;
    username: number
    
}

/**
 * `result` of the subscription checkout endpoints (`subscription/guest`, …).
 *
 * Besides the Paystack handles the API now returns a signed GNP identity so the
 * buyer can be signed in automatically: `token` is the JWT stored in the
 * `gnp-user-identity` cookie, plus the profile fields it was minted from. Those
 * profile fields are optional because older deployments only return the token.
 *
 * NOTE: `success` on the envelope can be `false` while this payload is still
 * present — Paystack may have failed to initialise while the account/token was
 * created — so callers must inspect `result`, not only `success`.
 */
export interface SubscriptionResponseModel {
    paymentUrl: string;
    reference: string;
    userId: string;
    /** JWT for the `gnp-user-identity` cookie; absent before this addition. */
    token?: string;
    username?: string;
    fullName?: string;
    email?: string;
}

/**
 * Body of POST `subscription/guest` — checkout started by a visitor who has no
 * account yet. The billing cycle rides along so the backend can price the plan
 * tier the buyer picked on /pricing, and `subscriptionPlanDescription` is the
 * human-readable label (e.g. `Combo - Monthly (GHS 48.90)`) stored on the
 * resulting subscription/payment record.
 */
export interface GuestSubscriptionPayload {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    subscriptionPlanId: string;
    subscriptionPlanDescription: string;
    billingCycle?: string;
    subscriptionType?: string;
}

/**
 * Body of POST `subscription/user` — a signed-in reader buying or renewing a
 * package from /pricing.
 *
 * Unlike `GuestSubscriptionPayload` there are no contact details: the bearer
 * token identifies the reader, so the API only needs to know what was bought.
 * `billingCycle` and the readable `subscriptionPlanDescription` keep payment
 * records self-describing after a plan is renamed or repriced.
 */
export interface MemberSubscriptionPayload {
    subscriptionPlanId: string;
    /** Display label for the purchase, e.g. `Daily Graphic (Monthly)`. */
    subscriptionPlanName: string;
    /** Receipt label, e.g. `Daily Graphic - Monthly (GHS 35.90)`. */
    subscriptionPlanDescription: string;
    billingCycle: string;
    subscriptionType?: string;
    price?: number;
}

export interface NewsPaperEntitlementResponseModel {
    hasAccess: boolean;
    newsPaperId: string;
    uniqueId: string;
}

export interface AccountStatusResponseModel {
    hasPassword: boolean;
    hasUsername: boolean;
    /**
     * True when the account is still on a system-generated provisional email
     * (e.g. from a guest purchase) and the reader must replace it with a
     * personal email address. Returned by `auth/check-account-status` as
     * `result.hasProvisionalEmail`.
     */
    hasProvisionalEmail: boolean;
    email?: string;
}

export interface PasswordResetResponseModel {
    status?: string;
    message?: string;
    email?: string;
    identifier?: string;
}

export interface ResetUnauthenticatedUserPasswordPayload {
    password: string;
    passwordConfirm: string;
    confirmPassword?: string;
    token: string;
}

export interface OtpResponseModel {
    requestId: string;
    expiry: string;
    email: string;
}


export interface VerifyOtpResponseModel {
    isValid: boolean;
    sessionId: string;
}


export interface SigninResponseModel {
    email: string;
    fullName: string;
    token: string;
    userId: string;
    username: string;
}

export interface AdminSigninResponseModel extends SigninResponseModel {
    /**
     * Permission ids granted to this admin user (e.g. "dashboard",
     * "subscribers.manage"). Absent/empty for accounts with no explicit grants;
     * "*" denotes a super-admin. Persisted via useAdminAuthStore().savePermissions().
     */
    permissions?: string[];
}

export interface PartnerSigninResponseModel {
    partnerEmail: string;
    partnerUserEmail?: string;
    fullName: string;
    token: string;
    partnerName: string;
    partnerUserId: string;
    requiresTwoFactorAuth: boolean;
    requestId: string;
}

/**
 * Result of `POST auth/verify-partner-invitation` — the invitation an admin user
 * opens from `/partner/accept-invitation/{token}` before setting a password.
 */
export interface PartnerInvitationVerification {
    invitationId: string;
    partnerId: string;
    partnerName: string;
    email: string;
    firstName: string;
    lastName: string;
    /** e.g. "Pending" — anything other than pending means it can no longer be accepted. */
    status: string;
    expiresAt: string;
}

/** Result of `POST auth/accept-partner-invitation`. */
export interface PartnerInvitationAcceptance {
    id: string;
    invitationId: string;
    partnerId: string;
    partnerName: string;
    email: string;
    status: string;
    acceptedAt: string;
    requireTwoFactorAuth: boolean;
}

export interface AcceptPartnerInvitationPayload {
    token: string;
    password: string;
    confirmPassword: string;
}

export interface AffiliateSigninResponseModel {
    affiliateNo: string;
    affiliateEmail: string;
    token: string;
    affiliateName: string;
    affiliateId: string;
    requiresTwoFactorAuth: boolean;
    requestId: string;
}

//partner sub account
export interface PartnerStats {
    activeMembers: number;
    activeMembersChange: number;
    activeMembersChangeType: string;
    activeSessions: number;
    activeSessionsChange: number;
    activeSessionsChangeType: string;
    engagementRate: number;
    engagementRateChange: number;
    engagementRateChangeType: string;
    remainingQuota: number;
    totalQuota: number;
    
}

export interface PartnerEngagementReport {
    totalReads: number;
    totalReadsChange: number;
    totalReadsChangeType: string;
    avgSessionDuration: string;
    avgSessionDurationChange: string;
    avgSessionDurationChangeType: string;
    newMembersOnboarded: number;
    newMembersOnboardedChange: number;
    newMembersOnboardedChangeType: string;
    activeReaders: number;
    activeReadersChange: number;
    activeReadersChangeType: string;
}


export interface PartnerAnalyticsCharts {
    partnerEmail: string;
    fullName: string;
    engagementData: { date: string, reads: number }[];
    topPublications: { name: string, reads: number, change: number }[];
}

export interface ApiUsageStats {
    totalRequests: number;
    successRate: number;
    avgLatency: number;
    errorCount: number;
    usageByEndpoint: { endpoint: string, count: number, successRate: number }[];
    usageOverTime: { date: string, count: number }[];
}

export interface PartnerSubscriber {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    profileImageUrl: string;
    isActive: string;
    lastActive: string;
    activatedOn: string;
    validUntil: string;
    
}


export interface NewsPaperIngestionResponse {
    id: string;
}

export interface Affiliate {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNo: string;
    status: string;
    dateJoined: string;
    totalEarnings: number;
    walletBalance: number;
    affiliateId: string;
    createdAt: string;
}

export interface ContentCategory {
    id: string;
    name: string;
    contentType: string;
    subsscriptionFee: string;
     
    createdAt: string;
}

export interface Video extends BaseEntityModel {
    
    filePath: string;
    id: string;
    thumbnailUrl: string;
    title: string;
    views: number;
    description: string;
    durationInMins: number;
    checksum?: string;
    createdBy?: string;
    downloads?: number;
    fileName?: string;
    fileSize?: number;
    format?: string;
    likes?: number;
    metadata?: string | Record<string, unknown> | null;
    modifiedAt?: string;
    modifiedBy?: string;
    status?: number;
    tags?: string | string[] | null;
}

export interface VideoPage extends BasePaginationModel<Video[]> {
    pageSize: number;
}




/** One record in `result` of POST news-papers/get-related-archived-content. */
export interface RelatedArchivedContent {

    fileType: string;
    newspaperId: string;
    pageNumber: number;
    /** Absolute thumbnail URL. */
    thumbnailId: string;
    publicationName: string;
    /** Not sent by the API at the moment; `newspaperId` identifies the page. */
    id?: string;
    tags: string[];
    publicationDate: string;

}

export interface NewsPaper {
    documentId: string;
    editionNumber: string;
    fileType: string;
    fullDescription: string;
    publicationId: string;
    publicationName: string;
    id: string;
    price: string;
    publicationDate: string;
    publishedDate: string;
    slug: string;
    storageService: string;
    thumbnailId: string;
    featuredStories: FeaturedStory[]
    tags: []
    categories: []
    title: string;
    isPublished: boolean;
    createdAt: string;
    views: number;
    sales: number;
    uniqueId: string;
    isFree: boolean;
    isPopular: boolean;
    isArchived: boolean;
    
}

export interface FeaturedStory {
    title: string;
    description: string;
}



export interface UserSubscription extends BaseEntityModel {
    subscriptionIdentifier: string;
    userId: string;
    username: string;
    email: string;
    currentSubscriptionPlanId: string;
    startDate: string;
    endDate: string;
    currentBillingCycle: string;
    isActive: boolean;
    nextRenewalDate: string;
    fee: number;
}

/** Price of one plan for one billing cycle (e.g. the `Monthly` entry of `pricing`). */
export interface SubscriptionPricingTier {
    price: number;
    savePercentage: number;
}

export interface SubscriptionPlan extends BaseEntityModel {
    name: string;
    description: string;
    targetPublications: string[];
    /** Free-form server value; the public pricing page understands regular/bundle/premium. */
    planType: string;
    createdAt: string;
    updatedAt?: string | null;
    pricing: Record<string, SubscriptionPricingTier>;
}

export interface Campaign extends BaseEntityModel {

    channel: string;
    isActive: boolean;
    messageBody: string;
    name: string;
    subject: string;
    targetAudience: string;
    status: string;
    scheduledTime: string;
    campaignType: string;
    engagement: number; // number of people who received it/number of people who clicked
    reach: number; // number of people who received it
    clicks: number; // number of people who clicks

}

export interface ArticleImages {
  float_fulltext: string;
  float_intro: string;
  image_fulltext: string;
  image_fulltext_alt: string;
  image_fulltext_caption: string;
  image_intro: string;
  image_intro_alt: string;
  image_intro_caption: string;
}

export interface ArticleMetadata {
  author: string;
  rights: string;
  robots: string;
}

export interface ArticleAttributes {
  access: number;
  alias: string;
  asset_id: number;
  created: string;
  created_by: number;
  created_by_alias: string;
  featured: number;
  featured_down: string | null;
  featured_up: string | null;
  hits: number;
  id: number;
  images: ArticleImages;
  language: string;
  metadata: ArticleMetadata;
  metadesc: string;
  metakey: string;
  modified: string;
  note: string;
  publish_down: string | null;
  publish_up: string;
  state: number;
  tags: any[];
  text: string;
  title: string;
  typeAlias: string;
  version: number;
}

export interface RelationshipData {
  id: string;
  type: string;
}

export interface ArticleRelationships {
  category: {
    data: RelationshipData;
  };
  created_by: {
    data: RelationshipData;
  };
  tags: {
    data: RelationshipData[];
  };
}

export interface Article {
  id: string;
  type: string;
  attributes: ArticleAttributes;
  relationships: ArticleRelationships;
}

export interface Payment extends BaseEntityModel {

    userName: string;
    userEmail: string;
    packageName: string;
    amountPaid: string;
    receiptNo: string;
    transactionReference: string;
    status: string;
}

export interface SubscriberAccessDetails {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  country: string;
  isActive: boolean;
  /** Derived, matches the admin subscriber-list filters. */
  accountType: 'regular' | 'partner' | 'affiliate';
  partnerId: string | null;
  partnerName: string | null;
  /** ISO-8601 UTC, e.g. "2026-10-23T08:12:00Z"; null when never active. */
  lastActive: string | null;
  /** ISO-8601 UTC. */
  createdAt: string;
  /** null when the subscriber has no active subscription row. */
  subscription: SubscriberSubscription | null;
}


export interface SubscriberSubscription {
  subscriptionIdentifier: string;
  subscriptionId: string;
  subscriptionPlanId: string | null;
  /** Falls back to subscriptionPlanDescription when the plan row is missing. */
  planName: string;
  planType: string | null;
  /** Passed through as stored, e.g. "Monthly" (not re-cased). */
  billingCycle: string;
  subscriptionPlanDescription: string;
  /** Discounted, cycle-aware, e.g. "GHS 89.00 / month"; null if no price. */
  pricing: string | null;
  /** subscription_plans.target_publications, verbatim. */
  targetPublications: string[];
  /** Subset of targetPublications that are absolute URLs. */
  paths: string[];
  /** One row per entitled newspaper edition, newest edition first. */
  newspaperEntitlements: NewspaperEntitlement[];
  isActive: boolean;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD */
  endDate: string;
  /** Currently always equals endDate. */
  nextRenewalDate: string;
  /** Clamped at 0. */
  daysRemaining: number;
  entitlementCount: number;
}

export type NewspaperEntitlement =
  | EntitledEdition
  | UnavailableEntitlement;

/** The edition row exists and is readable. */
export interface EntitledEdition {
  id: string;
  uniqueId: string;
  isAvailable: true;
  title: string;
  slug: string;
  /** Decimal string, e.g. "2.10". */
  price: string;
  editionNumber: string;
  /** May be an empty string. */
  fullDescription: string;
  isPublished: boolean;
  isFree: boolean;
  publicationId: string;
  publicationName: string;
  /** YYYY-MM-DD */
  publicationDate: string;
  /** Entitlement's own createdAt when present, else ISO-8601 UTC of the edition. */
  createdAt: string;
}

/** Entitlement points at an id with no newspapers row; kept so access isn't hidden. */
export interface UnavailableEntitlement {
  id: string;
  uniqueId: string;
  isAvailable: false;
  publicationDate: null;
  /** null when the entitlement entry carried no createdAt. */
  createdAt: string | null;
}

/** Narrows the union. */
export const isEntitledEdition = (
  e: NewspaperEntitlement,
): e is EntitledEdition => e.isAvailable === true;


export interface Coupon extends BaseEntityModel {

    code: string;
    userId: string;
    username: string;
    discount: string;
    description: string
    discountAsPercentage: boolean;
    validTill: string;
    usageQuota: number;
    usageCount: number;
    status: string;
    
}

export interface IngestionJob extends BaseEntityModel {

    publicationDate: string;
    ingestedBy: string;
    percentageCompletion: string;
    status: string;
    createdAt: string;
}

export interface SubscriptionSummary {
    subscriptionPlanDescription: string;
    subscriberCount: number;
    subscriptionPlanId: string;
}


export interface CommercialPartner extends BaseEntityModel {

    name: string;
    partnerIdentifier: string;
    contactName: string;
    contactEmail: string;
    accountType: string;
    contactPhone: string;
    billingEmail: string;
    organizationLogo: string;
    defaultSubscriptionPlanId: string;
    defaultSubscriptionPlanName: string;
    currency: string;
    status: string;
    subscriberQuota: number;
    remainingQuota: number;
    subAccountEnabled: boolean;
    requireTwoFactorAuth: boolean;
    createdAt: string;
    /** Billing cycle of the partner's own (inherited) subscription, e.g. Annual / Monthly. */
    defaultBillingCycle?: string;
    /** Start date of the partner account's subscription — inherited by new subscribers. */
    subscriptionStartDate?: string;
    /** Expiry date of the partner account's subscription — the ceiling for inherited access. */
    subscriptionEndDate?: string;
}

/**
 * How a subscriber added by a partner admin receives subscription access.
 *
 * - `full`     → inherits the partner account's full subscription window (start → end)
 * - `duration` → a shorter window that must sit inside the partner's subscription period
 */
export type PartnerSubscriptionGrantMode = 'full' | 'duration';

/** Payload sent to `partners/create-subscriber` for the subscription grant choice. */
export interface PartnerSubscriberGrantPayload {
    subscriptionGrantMode: PartnerSubscriptionGrantMode;
    subscriptionStartDate: string;
    subscriptionEndDate: string;
    durationInDays: number | null;
    inheritsPartnerSubscription: boolean;
}

export interface UserAccountMetaData {
  subscriptions: [];
  transactions: [];
  bioData: BioData;
}


export interface BioData {
  fullname: string;
  hasPasskeys: boolean;
  username: string;
  email: string;
  phoneNumber: string;
}

export interface Subscriber extends BaseEntityModel {

    firstName: string;
    lastName: string;
    email: string;
    phoneNumber?: string;
    createdAt: string;
    partnerId: string;
    subscriptionPlanDescription: string;
    isActve: boolean;
}

export interface AdminUser extends BaseEntityModel {

    firstName: string;
    lastName: string;
    email: string;
    username: string;
    phoneNumber?: string;
    isActive: boolean;
    roles: [];
    userGroups: [];
    createdAt: string;
}


export interface Publication extends BaseEntityModel {

    description: string;
    isActive: boolean;
    name: string;
    price: string;
}


export interface CommercialPartnerStat extends BaseEntityModel {

    name: string;
    value: number;
    change: string;
    changeType: string;
    icon: any;
    bgColor: string;
    iconColor: string;
    prefix: string;
    suffix: string;
     
}

export interface GnpDocumentResponseModel extends BaseEntityModel {

    documentId: string;
    thumbnailId: string;
    success: true;
    message: string;
    
}



export interface CommercialPartnerApiKey extends BaseEntityModel {
    partnerId: string;
    partnerName: string;
    clientId: string;
    clientSecret?: string; // Only present on creation result
    label: string;
    scopes: string[];
    allowedIps: string[];
    isActive: boolean;
    expiresAt?: string;
    lastUsedAt?: string;
}

export interface Role extends BaseEntityModel {
    name: string;
    description: string;
    partnerId: string;
    permissions: string[]
    
}

export interface UserGroup extends BaseEntityModel {
    id: string;
    title: string;
    parentId: string;
    roles: [];
    activeUsers: string,
    blockedUsers: string,
}

export interface Permission {

    systemName: string;
    friendlyName: string;
    subPermissions: SubPermission[];
    
}

export interface SubPermission {
    
    id: number;
    systemName: string;
    friendlyName: string;
     
    
}

export interface PartnerInvoice extends BaseEntityModel {
    partnerId: string;
    partnerName: string;
    partnerEmail: string;
    invoiceNumber: string;
    description: string;
    invoiceAmount: string;
    balance: string;
    billingCycle: string;
    currency: string;
    status: string;
    dueDate: string;
    paidAt?: string;
}

export interface PartnerInvoiceStat {
    overdueAmount: number;
    pendingInvoices: number;
    totalInvoiced: number;
    totalPaid: number;
    
}

export interface PartnerSubscriberSubscriptionSummary {
    subscriptionSummary: SubscriberSubscriptionSummary;
    renewalHistory: RenewalHistory[];
}


export interface SubscriberSubscriptionSummary {
    billingCycle: string;
    daysRemaining: number;
    activatedOn: string;
    validUntil: string;
    dueDate?: string;
    package: string;
    subscriptionId: string;
}

export interface RenewalHistory {
    amount: string;
    date: string;
    package: string;
    reference: string;
    status: string;
}

export * from './games';
export * from './reports';
export * from './pushNotifications';



// ── Archives search ───────────────────────────────────────────────────────────
// POST news-papers/search-archives

/** Date sort direction on publicationDate. Omit for "Most Relevant" (backend default). */
export type ArchiveSortOrder = 'asc' | 'desc';

/** Request body for POST news-papers/search-archives. */
export interface ArchiveSearchRequest {
    pageNo: number;
    pageSize: number;
    query: string;
    /** yyyy-MM-dd or "" when unset. */
    dateFrom: string;
    /** yyyy-MM-dd or "" when unset. */
    dateTo: string;
    /** yyyy-MM-dd or "" when unset. */
    publicationDate: string;
    /** Set only when a year is picked from the "Browse Collections" tab. Omitted otherwise. */
    publicationYear?: number;
    /** 'desc' = Newest First, 'asc' = Oldest First. Omitted for Most Relevant. */
    sortOrder?: ArchiveSortOrder;
}

/** A single matching newspaper page returned by the archive search. */
export interface ArchiveSearchItem {
    id: string;
    newspaperId: string;
    publicationId: string;
    publicationName: string;
    publicationDate: string;
    editionNumber: string;
    documentId: string;
    pageNumber: number;
    fileType: number;
    contentType: string;
    categories: string[];
    tags: string[];
    relevance: number;
    snippet: string;
    supportingText: string;
    /** Usually an absolute thumbnail URL; may be empty. */
    thumbnailId: string;
    isFree: boolean;
    views: number;
}

/** Paged payload carried in `result` of the archive search response. */
export interface ArchiveSearchResult {
    data: ArchiveSearchItem[];
    pageNo: number;
    pageSize: number;
    query: string;
    totalCount: number;
    totalPages: number;
    lowerBound: number;
    upperBound: number;
}

/** Envelope returned by POST news-papers/search-archives. */
export interface ArchiveSearchResponse {
    error: { code?: boolean; details?: boolean; message?: any; validationErrors?: any } | null;
    message: string;
    result: ArchiveSearchResult | null;
    success: boolean;
    targetUrl: string;
}

// ── Archive access (reader detail page) ───────────────────────────────────────
// GET subscription/validate-archive-access/{id} — tells the detail page whether
// the current reader may read the archived document.

/** Asset kinds the archive API reports in `metadata.fileType`. */
export type ArchiveFileType = 'IMAGE' | 'PDF' | 'TEXT' | string;

/** `result.metadata` of subscription/validate-archive-access/{id}. */
export interface ArchiveAccessMetadata {
    fileType: ArchiveFileType;
    /** The single flag the page must branch on: false → paywall. */
    hasAccess: boolean;
    /** Newspaper/edition id the document belongs to. */
    newspaperId: string;
    /** yyyy-MM-dd. */
    publicationDate: string;
    publicationName: string;
    tags: string[];
}

/** `result` of subscription/validate-archive-access/{id}. */
export interface ArchiveAccessResult {
    metadata: ArchiveAccessMetadata | null;
}

/** Envelope returned by GET subscription/validate-archive-access/{id}. */
export interface ArchiveAccessResponse extends BaseApiResponse<ArchiveAccessResult | null> {
    targetUrl?: string;
}

// ── Archived Newspapers & Pages browser (admin) ────────────────────────────────────────────────
// GET admin/archives/decades + GET admin/archives/editions — mock-backed via ~/mocks/archivedNewspapers.
// Two display modes: "Collections by Years" (decade cards) and "By Dates" (date groups + thumbnails).

/** Per-year edition coverage inside a decade collection. */
export interface ArchiveYearStat {
    year: number;
    editionCount: number;
}

/** One decade collection card ("1950's", "1960's", ...). */
export interface ArchiveDecadeCollection {
    id: string;
    /** e.g. "1970's" */
    label: string;
    startYear: number;
    endYear: number;
    editionCount: number;
    pageCount: number;
    publicationsCovered: number;
    description: string;
    yearStats: ArchiveYearStat[];
}

/** One archived newspaper edition (with digitized page metadata). */
export interface ArchivedNewspaperEdition {
    id: string;
    title: string;
    slug: string;
    publicationId: string;
    publicationName: string;
    editionNumber: string;
    /** yyyy-MM-dd */
    publicationDate: string;
    pageCount: number;
    digitizedPages: number;
    ocrStatus: 'complete' | 'partial' | 'pending';
    price: string;
    isFree: boolean;
    isPublished: boolean;
    thumbnailId: string;
    documentId: string;
    storageService: string;
    createdAt: string;
    views: number;
}

/** One publication-date group in the "By Dates" mode. */
export interface ArchiveDateGroup {
    /** yyyy-MM-dd */
    date: string;
    /** e.g. "Saturday, 6 March 1957" */
    label: string;
    editionCount: number;
    pageCount: number;
    editions: ArchivedNewspaperEdition[];
}

/** Coverage chips shown above both display modes. */
export interface ArchiveCoverageSummary {
    decades: number;
    editions: number;
    pages: number;
    publications: number;
    ocrCompletePct: number;
    dateSpan: string;
}

// ── Partner API request logs (admin) ──────────────────────────────────────────
// GET admin/get-partner-api-request-logs
// NOTE: item field names below are assumptions until confirmed against the API.

/** Query string for GET admin/get-partner-api-request-logs. Unset filters are omitted. */
export interface PartnerApiRequestLogQuery {
    partnerId: string;
    query?: string;
    method?: string;
    /** Sent as "true" / "false" only when filtering by outcome. */
    isSuccessful?: boolean;
    /** yyyy-MM-dd */
    dateFrom?: string;
    /** yyyy-MM-dd */
    dateTo?: string;
    pageNo: number;
    pageSize: number;
}

/** One partner API request. `requestBody` / `responseBody` may be JSON objects or JSON strings. */
export interface PartnerApiRequestLog {
    id: string;
    partnerId: string;
    method: string;
    endpoint: string;
    statusCode: number;
    isSuccessful: boolean;
    durationMs?: number;
    ipAddress?: string;
    apiKeyLabel?: string;
    requestBody?: unknown;
    responseBody?: unknown;
    createdAt: string;
}

// ── Subscriber Newspaper Access (admin) ────────────────────────────────────────────────────────
// The list is served by getSubscriberNewspapers() in services/admin.ts
// (GET admin/get-subscriber-newspapers/{id}?accessType=&query=&publicationId=&status=&isFree=&isArchived=&startDate=&endDate=&pageNo=&pageSize=).
// Filtering + pagination happen server-side; the subscriber profile above the list comes from
// getSubscriberAccessDetails() (GET admin/get-subscriber-access/{id}).
// Mirrors gnp-api tables: user_subscriptions.newspaper_entitlements, purchase_attempts,
// GrantNewsPaperAccessDto grants, and free `newspapers` editions.

/** How a subscriber gained access to one newspaper edition. */
export type SubscriberAccessSource =
    | 'plan_entitlement'
    | 'single_copy_purchase'
    | 'promo_grant'
    | 'free_access';

/** Derived access state as of today: revoked | expired | expiring_soon | active */
export type SubscriberAccessStatus = 'active' | 'expiring_soon' | 'expired' | 'revoked';

/** One row of the "newspapers a subscriber can access" list (access record + edition). */
export interface SubscriberNewspaperAccessRow {
    id: string;
    subscriberId: string;
    newspaperId: string;
    accessType: SubscriberAccessSource;
    accessTypeLabel: string;
    /** Human-readable source (plan name, `Order PAY-…`, `Promo …`, or `Free edition`). */
    grantedVia: string;
    /** Backend reference: subscription identifier, purchase attempt reference, or promo code. */
    sourceReference: string;
    grantedAt: string;
    /** Permanent copies (single-copy buys / free editions) have `null`. */
    expiresAt: string | null;
    revoked: boolean;
    accessStatus: SubscriberAccessStatus;
    newspaper: {
        id: string;
        title: string;
        slug: string;
        price: string;
        isFree: boolean;
        publicationId: string;
        publicationName: string;
        editionNumber: string;
        isPopular: boolean;
        fullDescription: string;
        isPublished: boolean;
        publishedDate: string;
        createdAt: string;
    };
}

/** Filter-aware summary chips for the access list. */
export interface SubscriberAccessSummary {
    total: number;
    planEntitlement: number;
    singleCopy: number;
    promoGrant: number;
    freeAccess: number;
    active: number;
    expiringSoon: number;
    expired: number;
    revoked: number;
}

/** Subscriber + plan snapshot shown at the top of the Subscriber Newspapers page. */
export interface SubscriberAccessProfile {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    country: string;
    isActive: boolean;
    accountType: 'regular' | 'partner' | 'affiliate';
    partnerId: string | null;
    partnerName: string | null;
    lastActive: string;
    createdAt: string;
    subscription: {
        subscriptionIdentifier: string;
        subscriptionPlanId: string;
        planName: string;
        planType: string;
        billingCycle: string;
        subscriptionPlanDescription: string;
        pricing: string;
        targetPublications: string[];
        newspaperEntitlements: string[];
        isActive: boolean;
        startDate: string;
        endDate: string;
        nextRenewalDate: string | null;
    } | null;
}

/** Paginated `result` of GET admin/subscribers/{subscriberId}/newspaper-access. */
export interface SubscriberNewspaperAccessPage {
    subscriber: SubscriberAccessProfile | null;
    summary: SubscriberAccessSummary | null;
    data: SubscriberNewspaperAccessRow[];
    pageNo: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    lowerBound: number;
    upperBound: number;
}

// ── Enterprise Subscribers (admin) ─────────────────────────────────────────────────────────────
// Onboard & approve enterprise orgs, onboard their seats manually / via CSV, assign packages.
// Mock-backed via ~/mocks/enterpriseSubscribers; contracts documented in services/enterpriseSubscribers.ts.

export type EnterpriseAccountType = 'corporate' | 'institution' | 'government' | 'sme';
export type EnterpriseStatus = 'pending' | 'active' | 'suspended' | 'rejected';

/** Subscription package available to enterprise subscribers (`subscription_plans`). */
export interface EnterprisePackage {
    id: string;
    name: string;
    planType: 'standard' | 'premium' | 'corporate';
    description: string;
    pricing: string;
    targetPublications: string[];
    userQuota: number;
    billingCycles: string[];
}

/** One enterprise organization row. */
export interface EnterpriseSubscriber {
    id: string;
    organizationName: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    accountType: EnterpriseAccountType;
    address: string;
    region: string;
    packageId: string | null;
    packageName: string | null;
    billingCycle: string | null;
    subscriberQuota: number;
    enrolledUsers: number;
    status: EnterpriseStatus;
    createdAt: string;
    approvedAt: string | null;
    approvedBy: string | null;
    rejectionReason?: string;
}

/** One onboarded seat (user) under an enterprise. */
export interface EnterpriseUserRow {
    id: string;
    enterpriseId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    source: 'manual' | 'csv';
    status: 'active';
    createdAt: string;
}

/** One parsed CSV row (with validation state) from the enterprise users import. */
export interface EnterpriseCsvRow {
    /** Source line number in the uploaded file (1-based, header aware). */
    line: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    valid: boolean;
    error: string;
}

// ── Newspaper PDF Reader Page-View Engagement & Analytics ────────────────────
// Instrumented on `pages/newspapers/[id]/open.vue` + `components/NewspaperReader.vue`
// and dispatched to `POST news-papers/update-user-engagement`.

export type EngagementDeviceType = 'mobile' | 'tablet' | 'web';

export type PdfPageNavigationTrigger =
    | 'initial'
    | 'next'
    | 'previous'
    | 'jump'
    | 'headline'
    | 'scrub';

export type EngagementFlushReason =
    | 'unmount'
    | 'pagehide'
    | 'edition_switch'
    | 'manual';

/** Event emitted by `<NewspaperReader>` once the PDF document metadata is loaded. */
export interface PdfReaderDocumentLoadedEvent {
    /** Total number of pages in the loaded PDF document. */
    totalPages: number;
}

/** Event emitted by `<NewspaperReader>` whenever an individual page is viewed. */
export interface PdfReaderPageViewEvent {
    /** 1-based page number inside the PDF document (`1..totalPages`). */
    pageNumber: number;
    /** Total number of pages in the PDF document. */
    totalPages: number;
    /** Previous 1-based page number, or `null` on initial open. */
    previousPage: number | null;
    /** Interaction that caused navigation to this page. */
    trigger: PdfPageNavigationTrigger;
}

/** Per-page engagement breakdown within a newspaper PDF reading session. */
export interface NewspaperPageViewMetric {
    /** 1-based PDF page number (`1..totalPages`). */
    pageNumber: number;
    /** Number of times this individual page was viewed in the session. */
    viewCount: number;
    /** Accumulated active reading time spent on this page in seconds. */
    timeSpentSeconds: number;
    /** ISO-8601 timestamp when this page was first viewed in the session. */
    firstViewedAt: string;
    /** ISO-8601 timestamp when this page was most recently viewed in the session. */
    lastViewedAt: string;
}

/**
 * Backend reporting & analytics payload formed on `open.vue` and sent to
 * `POST news-papers/update-user-engagement`.
 *
 * Retains top-level fields (`newspaperId`, `timeSpentSeconds`, `deviceType`,
 * `userAgent`) for backward compatibility with `gnp-api` while supplying
 * per-page view counts (`pageViewCounts`, `pageViews`) and edition-level
 * readership funnel metrics (`pagesRead`, `totalPageViews`, `readingProgress`).
 */
export interface NewspaperEngagementPayload {
    /** Client-generated UUID identifying this single reading session. */
    sessionId: string;
    /** Canonical newspaper UUID (`NewsPaper.id`). */
    newspaperId: string;
    /** Entitlement / route `uniqueId` passed to `/api/pdf`. */
    uniqueId: string;
    /** Parent publication UUID (`NewsPaper.publicationId`). */
    publicationId: string;
    /** Human-readable publication name (e.g. `"Daily Graphic"`). */
    publicationName: string;
    /** Edition publication date normalized to `YYYY-MM-DD`. */
    publicationDate: string;
    /** Edition number when available. */
    editionNumber: string;
    /** Total number of pages in the PDF edition. */
    totalPages: number;
    /** Count of distinct pages viewed (`user_reading_history.pages_read`). */
    pagesRead: number;
    /** Sum of `viewCount` across all viewed pages in the session. */
    totalPageViews: number;
    /** Percentage (`0`–`100`, max 2 decimals) of `totalPages` read (`user_reading_history.reading_progress`). */
    readingProgress: number;
    /** Highest 1-based page number reached during the session. */
    furthestPageReached: number;
    /** Most recent 1-based page number viewed before emitting the payload. */
    lastPageViewed: number;
    /** Total active reading time across the session in whole seconds. */
    timeSpentSeconds: number;
    /** Direct lookup map of 1-based page number (`"1"`, `"2"`, …) -> view count. */
    pageViewCounts: Record<string, number>;
    /** Per-page view counts, dwell times, and timestamps ordered ascending by `pageNumber`. */
    pageViews: NewspaperPageViewMetric[];
    /** Reader device classification (`mobile` | `tablet` | `web`). */
    deviceType: EngagementDeviceType;
    /** Browser User-Agent string. */
    userAgent: string;
    /** Reader viewport size in CSS pixels when available. */
    viewport?: {
        width: number;
        height: number;
    };
    /** Lifecycle reason that triggered flushing this payload. */
    flushReason: EngagementFlushReason;
    /** ISO-8601 timestamp when the reading session started. */
    startedAt: string;
    /** ISO-8601 timestamp when the payload was formed (`user_reading_history.last_read_at`). */
    endedAt: string;
}

