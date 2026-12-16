import type { ContentCategoryId } from '~/utils/contentCategories';

/**
 * Fictional Graphic Mail records for UI/demo fallback only.
 * These notices are not live announcements; keep `isSample` true so the inbox
 * can label them clearly and never use them as authoritative content.
 */
export type GraphicMailMockMessage = {
  id: string;
  subject: string;
  preview: string;
  details: string;
  categoryId: ContentCategoryId;
  categoryLabel: string;
  source: string;
  date: string;
  href: string;
  pageNumber?: number;
  isSample: true;
};

export const GRAPHIC_MAIL_MOCK_MESSAGES: GraphicMailMockMessage[] = [
  {
    id: 'sample-vacancy-001',
    subject: 'Sample: Communications Officer — applications open',
    preview: 'The fictional Coastal Development Authority is inviting applications for a Communications Officer based in Cape Coast.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Coastal Development Authority invites qualified applicants to apply for the position of Communications Officer. The successful candidate will support public information campaigns, prepare media briefs, and coordinate community outreach.\n\nLocation: Cape Coast\nEmployment: Full-time\nMinimum qualification: Bachelor’s degree in Communications, Public Relations, or a related field, with at least three years of relevant experience.\n\nApplication deadline: 30 January 2027\nHow to apply: Submit a CV and cover letter through the authority’s recruitment desk.\n\nThis illustrative notice is included only to demonstrate how a vacancy alert appears in Graphic Mail.',
    categoryId: 'vacancy',
    categoryLabel: 'Vacancy',
    source: 'Coastal Development Authority · Sample',
    date: '2026-12-12T09:00:00.000Z',
    href: '#',
    isSample: true,
  },
  {
    id: 'sample-tender-002',
    subject: 'Sample: Invitation to tender for classroom renovations',
    preview: 'A fictional district education office has opened a competitive tender for renovation works at three public basic schools.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Akwapim North District Education Office invites sealed tenders from qualified and eligible contractors for renovation works at three public basic schools. The works include roof repairs, classroom repainting, replacement of damaged doors, and accessible washroom improvements.\n\nTender reference: ANDEO/WKS/026/2026\nSite visit: 19 December 2026 at 10:00 GMT\nSubmission deadline: 12 January 2027 at 12:00 GMT\n\nTender documents may be collected from the sample procurement desk during business hours.\n\nThis illustrative notice is included only to demonstrate how a tender alert appears in Graphic Mail.',
    categoryId: 'tender',
    categoryLabel: 'Tender',
    source: 'Akwapim North District Education Office · Sample',
    date: '2026-12-11T12:15:00.000Z',
    href: '#',
    isSample: true,
  },
  {
    id: 'sample-auction-003',
    subject: 'Sample: Public auction of recovered vehicles',
    preview: 'A fictional public agency will auction a small group of inspected utility vehicles by sealed bid in Tema.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Sample Public Assets Agency gives notice of a public auction of recovered utility vehicles. Lots will be sold to the highest eligible bidders, subject to the auction terms.\n\nViewing: 5–7 January 2027, 09:00–15:00 GMT\nAuction venue: Sample Logistics Yard, Community 12, Tema\nBid submission deadline: 9 January 2027 at 11:00 GMT\n\nProspective bidders should inspect each lot before submitting a bid. A refundable participation deposit is required.\n\nThis illustrative notice is included only to demonstrate how an auction alert appears in Graphic Mail.',
    categoryId: 'auctions',
    categoryLabel: 'Auction Sale',
    source: 'Sample Public Assets Agency · Sample',
    date: '2026-12-10T08:30:00.000Z',
    href: '#',
    isSample: true,
  },
  {
    id: 'sample-procurement-004',
    subject: 'Sample: Procurement notice for medical consumables',
    preview: 'A fictional regional health directorate is seeking suppliers for a one-year framework agreement covering essential medical consumables.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Sample Regional Health Directorate invites expressions of interest from eligible suppliers for a one-year framework agreement to supply essential medical consumables to participating facilities.\n\nProcurement method: National competitive tender\nLots: Gloves and protective wear; wound-care supplies; basic diagnostic consumables\nTender document fee: GHS 250.00 (sample amount)\nSubmission deadline: 22 January 2027 at 14:00 GMT\n\nSuppliers may submit for one or more lots. All documents and dates in this notice are fictional.\n\nThis illustrative notice is included only to demonstrate how a procurement alert appears in Graphic Mail.',
    categoryId: 'procurement_notice',
    categoryLabel: 'Procurement Notice',
    source: 'Sample Regional Health Directorate · Sample',
    date: '2026-12-09T10:00:00.000Z',
    href: '#',
    isSample: true,
  },
  {
    id: 'sample-press-release-005',
    subject: 'Sample: New community enterprise support programme announced',
    preview: 'A fictional development agency has announced a pilot grant programme for early-stage businesses outside the capital.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Sample Enterprise Growth Agency today announced a pilot programme to provide training and small grants to eligible early-stage businesses in selected districts. The programme will prioritise locally led projects that create sustainable employment.\n\nApplications open: 6 January 2027\nInformation session: 8 January 2027 at 10:00 GMT\nPilot districts: Sample districts in the Central and Eastern regions\n\nProgramme information and dates shown here are fictional and provided for interface demonstration only.',
    categoryId: 'press_releases',
    categoryLabel: 'Press Releases',
    source: 'Sample Enterprise Growth Agency · Sample',
    date: '2026-12-08T14:45:00.000Z',
    href: '#',
    isSample: true,
  },
  {
    id: 'sample-eoi-006',
    subject: 'Sample: Expression of interest — digital skills training partner',
    preview: 'A fictional youth initiative is inviting training organisations to submit an expression of interest for a regional digital skills programme.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Sample Youth Opportunity Initiative invites registered training providers to submit an expression of interest to deliver practical digital skills training to young adults. Shortlisted providers will be invited to submit a full technical and financial proposal.\n\nProgramme areas: Web fundamentals, digital marketing, workplace productivity\nRequired experience: At least two completed youth training programmes\nEOI deadline: 15 January 2027 at 16:00 GMT\n\nThis illustrative notice is included only to demonstrate how an expression-of-interest alert appears in Graphic Mail.',
    categoryId: 'expression_of_interest',
    categoryLabel: 'Expression of Interest',
    source: 'Sample Youth Opportunity Initiative · Sample',
    date: '2026-12-07T11:20:00.000Z',
    href: '#',
    isSample: true,
  },
  {
    id: 'sample-invitation-007',
    subject: 'Sample: Invitation to tender — supply of office equipment',
    preview: 'A fictional municipal assembly invites bids from qualified suppliers for laptops, printers, and networking equipment.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Sample Municipal Assembly invites sealed bids from qualified suppliers for the supply and delivery of office equipment. Bidders may submit for any or all lots.\n\nLot 1: Laptop computers\nLot 2: Network printers and consumables\nLot 3: Network switches and accessories\n\nDeadline: 18 January 2027 at 12:00 GMT\nBid opening: 18 January 2027 at 12:30 GMT\n\nThis illustrative notice is included only to demonstrate how an invitation-to-tender alert appears in Graphic Mail.',
    categoryId: 'invitation_for_tenders',
    categoryLabel: 'Invitation to tenders',
    source: 'Sample Municipal Assembly · Sample',
    date: '2026-12-06T09:10:00.000Z',
    href: '#',
    isSample: true,
  },
  {
    id: 'sample-sale-008',
    subject: 'Sample: For-sale notice — surplus office furniture',
    preview: 'A fictional public institution is offering surplus desks, filing cabinets, and meeting-room furniture for sale.',
    details: 'SAMPLE NOTICE — This is fictional demo content.\n\nThe Sample Public Works Institute invites interested members of the public to inspect and submit offers for surplus office furniture sold in lots. Items are offered as seen and must be collected by the buyer.\n\nInspection: 14–16 January 2027, 09:00–15:00 GMT\nOffer deadline: 20 January 2027 at 12:00 GMT\nCollection location: Sample Works Compound, Accra\n\nAll names, dates, and terms in this example are fictional.',
    categoryId: 'for_sale',
    categoryLabel: 'For Sale',
    source: 'Sample Public Works Institute · Sample',
    date: '2026-12-05T13:00:00.000Z',
    href: '#',
    isSample: true,
  },
];
