import { PREMIUM_CONTENT_CATEGORIES } from './contentCategories.ts';
import type { PremiumMailCategoryId } from './graphicMailCms.ts';

export interface GeneratedPremiumContentDraft {
  subject: string;
  preview: string;
  notes: string;
}

const HEADLINE_BY_CATEGORY: Record<PremiumMailCategoryId, string> = {
  vacancy: 'Vacancy opportunity',
  for_sale: 'For sale',
  auctions: 'Auction notice',
  tender: 'Tender opportunity',
  press_releases: 'Press release',
  expression_of_interest: 'Expression of interest',
  procurement_notice: 'Procurement notice',
  invitation_for_tenders: 'Invitation for tenders',
};

const GUIDANCE_BY_CATEGORY: Record<PremiumMailCategoryId, string> = {
  vacancy: 'Check the role requirements, eligibility, application method and closing date.',
  for_sale: 'Review the item or property description, price, seller details and contact instructions.',
  auctions: 'Review the listed lots, viewing arrangements, bidding terms and auction date.',
  tender: 'Check the scope, eligibility, required documents, submission method and deadline.',
  press_releases: 'Review the full announcement, organizations, dates and any stated next steps.',
  expression_of_interest: 'Check the qualification criteria, required documents, submission channel and deadline.',
  procurement_notice: 'Review the procurement requirements, bid instructions and submission deadline.',
  invitation_for_tenders: 'Review the tender scope, eligibility requirements, bid documents and closing date.',
};

function listWithAnd(values: string[]): string {
  if (values.length < 2) return values[0] || '';
  return `${values.slice(0, -1).join(', ')} and ${values[values.length - 1]}`;
}

export function generatePremiumContentDraft(
  categoryIds: readonly PremiumMailCategoryId[],
  editionTitle = '',
  pageNumbers: readonly number[] = [],
): GeneratedPremiumContentDraft | null {
  const categories = PREMIUM_CONTENT_CATEGORIES.filter(category => categoryIds.includes(category.id));
  if (!categories.length) return null;

  const labels = categories.map(category => category.label);
  const headlineLabels = categories.map(category => HEADLINE_BY_CATEGORY[category.id]);
  const edition = editionTitle.trim() || 'Newspaper edition';
  const pages = pageNumbers.length
    ? `page${pageNumbers.length === 1 ? '' : 's'} ${[...pageNumbers].sort((a, b) => a - b).join(', ')}`
    : 'the pages selected in the next step';

  return {
    subject: `${headlineLabels.join(' + ')} — ${edition}`.slice(0, 200),
    preview: `Categories: ${listWithAnd(labels)}. In ${edition}, find the related notices on ${pages}. Open the marked pages in the newspaper PDF.`.slice(0, 400),
    notes: `${labels.length === 1 ? `This ${labels[0].toLowerCase()} notice is` : `These ${listWithAnd(labels).toLowerCase()} notices are`} on ${pages} of ${edition}. ${[...new Set(categories.map(category => GUIDANCE_BY_CATEGORY[category.id]))].join(' ')} Use the selected PDF page(s) as the source of truth.`,
  };
}
