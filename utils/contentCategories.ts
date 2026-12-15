export type ContentCategory = {
  id: string;
  label: string;
  group: string;
  query: string;
  /** True when this category is a premium alert/notice type that requires a paid subscription. */
  premium?: boolean;
};

export const CONTENT_CATEGORIES = [
  { id: 'vacancy', label: 'Vacancy', group: 'Opportunities', query: 'vacancy', premium: true },
  { id: 'for_sale', label: 'For Sale', group: 'Marketplace', query: 'for sale', premium: true },
  { id: 'auctions', label: 'Auction Sale', group: 'Marketplace', query: 'auction', premium: true },
  { id: 'tender', label: 'Tender', group: 'Opportunities', query: 'tender', premium: true },
  { id: 'press_releases', label: 'Press Releases', group: 'Notices & announcements', query: 'press release', premium: true },
  { id: 'expression_of_interest', label: 'Expression of Interest', group: 'Opportunities', query: 'expression of interest', premium: true },
  { id: 'procurement_notice', label: 'Procurement Notice', group: 'Opportunities', query: 'procurement notice', premium: true },
  { id: 'invitation_for_tenders', label: 'Invitation to tenders', group: 'Opportunities', query: 'tenders', premium: true },

  { id: 'we_are_hiring', label: 'We are hiring', group: 'Opportunities', query: 'hiring', premium: false },
  { id: 'leases', label: 'Leases', group: 'Marketplace', query: 'leases', premium: false },
  { id: 'wanted', label: 'Wanted', group: 'Marketplace', query: 'wanted', premium: false },
  { id: 'advertisements', label: 'Advertisements', group: 'Marketplace', query: 'advertisements', premium: false },
  { id: 'electronic_sales', label: 'Electronic sales', group: 'Marketplace', query: 'electronics', premium: false },
  { id: 'promotions', label: 'Promotions', group: 'Marketplace', query: 'promotions', premium: false },
  { id: 'summits', label: 'Summits', group: 'Opportunities', query: 'summit', premium: false },
  { id: 'opinions', label: 'Opinions', group: 'News & perspectives', query: 'opinion', premium: false },
  { id: 'global_outlook', label: 'Global outlook', group: 'News & perspectives', query: 'international', premium: false },
  { id: 'gender', label: 'Gender', group: 'News & perspectives', query: 'gender', premium: false },
  { id: 'politics', label: 'Politics', group: 'News & perspectives', query: 'politics', premium: false },
  { id: 'regional_news', label: 'Regional news', group: 'News & perspectives', query: 'regional', premium: false },
  { id: 'education', label: 'Education', group: 'News & perspectives', query: 'education', premium: false },
  { id: 'business', label: 'Business', group: 'Lifestyle & finance', query: 'business', premium: false },
  { id: 'sports', label: 'Sports', group: 'News & perspectives', query: 'sports', premium: false },
  { id: 'cars', label: 'Cars', group: 'Lifestyle & finance', query: 'cars', premium: false },
  { id: 'banking', label: 'Banking', group: 'Lifestyle & finance', query: 'banking', premium: false },
  { id: 'exchange_rates', label: 'Exchange rates', group: 'Lifestyle & finance', query: 'exchange rates', premium: false },
] as const satisfies readonly ContentCategory[];

export type ContentCategoryId = typeof CONTENT_CATEGORIES[number]['id'];
export type ContentTopic = `content_${ContentCategoryId}`;
export const contentTopic = (id: ContentCategoryId): ContentTopic => `content_${id}`;

export function normalizeContentSelection(value: unknown): ContentCategoryId[] {
  if (!Array.isArray(value)) return [];
  const valid = new Set<string>(CONTENT_CATEGORIES.map(item => item.id));
  return [...new Set(value.filter((id): id is ContentCategoryId => typeof id === 'string' && valid.has(id)))];
}

/** Categories that require a paid content-alert subscription (monetised notices). */
export const PREMIUM_CONTENT_CATEGORIES = CONTENT_CATEGORIES.filter((c) => c.premium);

export function isPremiumContentCategory(id: string): boolean {
  return PREMIUM_CONTENT_CATEGORIES.some((c) => c.id === id);
}

export function getPremiumContentCategories(ids: string[]) {
  const wanted = new Set(ids);
  return PREMIUM_CONTENT_CATEGORIES.filter((c) => wanted.has(c.id));
}

/** Premium content-alert subscription pricing (per month). */
export const CONTENT_ALERT_PRICE_GHS = 1;
export const CONTENT_ALERT_FLAT_PRICE_GHS = 5;
export const CONTENT_ALERT_FLAT_PRICE_MIN_CATEGORIES = 5;
export const CONTENT_ALERT_CURRENCY = 'GHS';
export function getContentAlertPriceGhs(categoryCount: number): number {
  const count = Math.max(0, Math.floor(categoryCount));
  return Math.min(count * CONTENT_ALERT_PRICE_GHS, CONTENT_ALERT_FLAT_PRICE_GHS);
}
export const CONTENT_ALERT_PRICE_LABEL = `GHS ${CONTENT_ALERT_PRICE_GHS.toFixed(2)}/month per category for up to ${CONTENT_ALERT_FLAT_PRICE_MIN_CATEGORIES - 1} categories; GHS ${CONTENT_ALERT_FLAT_PRICE_GHS.toFixed(2)}/month flat for ${CONTENT_ALERT_FLAT_PRICE_MIN_CATEGORIES} or more`;

export const CONTENT_ALERT_CHANNELS = [
  { id: 'in_app', label: 'In-app notifications', description: 'Get alerts inside Graphic NewsPlus.' },
  { id: 'email', label: 'Email', description: 'Receive alerts in your inbox.' },
  { id: 'sms', label: 'SMS', description: 'Get a text message when new content is published.' },
] as const;

export type ContentAlertChannel = (typeof CONTENT_ALERT_CHANNELS)[number]['id'];

export const CONTENT_ALERTS_STORAGE_KEY = 'gnp-content-alert-subscription-v1';

