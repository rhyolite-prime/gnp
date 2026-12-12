import type { BaseApiResponse } from '~/models';
import type { CommercialPartnerDirectoryReport, NewspaperEditionPerformanceReport, NewspaperEngagementReport, PartnerApiUsageReport, PartnerInvoiceReport, PartnerQuotaReport, PartnerSubscriberEngagementReport, PlanDistributionReport, SubscriberAccountStatusReport, SubscriberAccountStatusTablePage, SubscriberRetentionCohortsReport } from '~/models/reports';
import { getMockReportData, MOCK_PARTNERS_LIST } from '~/mocks/reports/index.js';

export interface ReportFilterDto {
  startDate?: string;
  endDate?: string;
  partnerId?: string | null;
  publicationId?: string;
  newspaperIds?: string[];
  status?: string;
  plan?: string;
  /** Subscription plan listing ID, used by subscriber account status, distribution, and retention reports. */
  planId?: string | null;
  channel?: string;
  /** Include chart blocks in the rendered report (client-side presentation toggle). */
  includeCharts?: boolean;
  pageNo?: number;
  pageSize?: number;
  /** Whether the subscriber-account report should include table columns, rows, and pagination. */
  addReportBreakdown?: boolean;
}

/**
 * Unified report service layer backed by plain JavaScript mock objects & arrays (`~/mocks/reports`).
 * When `gnp-api` C++ endpoints are ready on `https://api.graphicnewsplus.com/api/v1/reports/*`,
 * simply swap each handler to `const res = await apiPost('/reports/<slug>', dto); return res.result;`
 */
export const runReportById = async (reportId: string, dto: ReportFilterDto = {}) => {
  return getMockReportData(reportId, dto);
};

// 1. Revenue & Financial
export const generateSalesReport = async (dto: ReportFilterDto) => getMockReportData('sales_revenue', dto);
export const generateRevenueByPublicationReport = async (dto: ReportFilterDto) => getMockReportData('revenue_by_publication', dto);
export const generatePaymentTransactionsReport = async (dto: ReportFilterDto) => getMockReportData('payment_transactions', dto);
/** `POST /reports/partner-invoice` — resolves to a `PartnerInvoiceReport`. */
export const generatePartnerInvoice = async (dto: ReportFilterDto): Promise<PartnerInvoiceReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<PartnerInvoiceReport>>('reports/partner-invoice', '', {
    method: 'post',
    body: {
      partnerId: dto.partnerId,
      startDate: dto.startDate,
      endDate: dto.endDate,
    },
  });

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate partner invoice report');
  }

  return response.result;
};
export const generateSubscriptionRenewalsReport = async (dto: ReportFilterDto) => getMockReportData('subscription_renewals', dto);
export const generateSubscriptionExpiryReport = async (dto: ReportFilterDto) => getMockReportData('subscription_expiry_renewals', dto);
export const generateSingleCopyFunnelReport = async (dto: ReportFilterDto) => getMockReportData('single_copy_paywall_funnel', dto);

// 2. User & Subscriber
export const generateSubscriberDemographicsReport = async (dto: ReportFilterDto) => getMockReportData('subscriber_demographics', dto);

const buildSubscriberAccountStatusRequestBody = (dto: ReportFilterDto) => ({
  partnerId: dto.partnerId ?? null,
  startDate: dto.startDate,
  endDate: dto.endDate,
  planId: dto.planId ?? null,
  pageNo: dto.pageNo,
  pageSize: dto.pageSize,
  addReportBreakdown: dto.addReportBreakdown ?? false,
});

export const generateSubscriberAccountStatusReport = async (dto: ReportFilterDto): Promise<SubscriberAccountStatusReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<SubscriberAccountStatusReport>>(
    'reports/subscriber-account-status',
    '',
    {
      method: 'post',
      body: buildSubscriberAccountStatusRequestBody(dto),
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate subscriber account status report');
  }

  return response.result;
};

/** Fetches only one subscriber-account table page after the initial report request. */
export const generateSubscriberAccountStatusTableReport = async (dto: ReportFilterDto): Promise<SubscriberAccountStatusTablePage> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<SubscriberAccountStatusTablePage>>(
    'reports/subscriber-account-status/table',
    '',
    {
      method: 'post',
      body: buildSubscriberAccountStatusRequestBody(dto),
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to load subscriber account status report breakdown');
  }

  return response.result;
};

export const generatePlanDistributionReport = async (dto: ReportFilterDto): Promise<PlanDistributionReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<PlanDistributionReport>>(
    'reports/plan-distribution',
    '',
    {
      method: 'post',
      body: {
        startDate: dto.startDate,
        endDate: dto.endDate,
        planId: dto.planId ?? null,
      },
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate subscription plan distribution report');
  }

  return response.result;
};
export const generateSubscriberRetentionReport = async (dto: ReportFilterDto): Promise<SubscriberRetentionCohortsReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<SubscriberRetentionCohortsReport>>(
    'reports/subscriber-retention-cohorts',
    '',
    {
      method: 'post',
      body: {
        startDate: dto.startDate,
        endDate: dto.endDate,
        planId: dto.planId ?? null,
      },
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate subscriber retention cohorts report');
  }

  return response.result;
};

// 3. Content & Newspaper
export const generateNewspaperEngagementReport = async (dto: ReportFilterDto): Promise<NewspaperEngagementReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<NewspaperEngagementReport>>(
    'reports/newspaper-engagement',
    '',
    {
      method: 'post',
      body: {
        startDate: dto.startDate,
        endDate: dto.endDate,
      },
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate newspaper engagement and sales report');
  }

  return response.result;
};
export const generateContentInventoryReport = async (dto: ReportFilterDto) => getMockReportData('content_inventory', dto);
export const generateNewspaperEditionPerformanceReport = async (dto: ReportFilterDto): Promise<NewspaperEditionPerformanceReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<NewspaperEditionPerformanceReport>>(
    'reports/edition-performance',
    '',
    {
      method: 'post',
      body: {
        startDate: dto.startDate,
        endDate: dto.endDate,
        ...(dto.newspaperIds?.length ? { newspaperIds: dto.newspaperIds } : {}),
      },
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate newspaper edition performance report');
  }

  return response.result;
};
export const generateMultimediaOriginalsReport = async (dto: ReportFilterDto) => getMockReportData('multimedia_originals_performance', dto);

// 4. Commercial Partner (B2B)
export const generateCommercialPartnerDirectoryReport = async (dto: Pick<ReportFilterDto, 'pageNo' | 'pageSize'> = {}): Promise<CommercialPartnerDirectoryReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<CommercialPartnerDirectoryReport>>(
    'reports/commercial-partners',
    '',
    {
      method: 'post',
      body: {
        pageNo: dto.pageNo,
        pageSize: dto.pageSize,
      },
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate commercial partner directory report');
  }

  return response.result;
};

export const generatePartnerEngagementReport = async (dto: ReportFilterDto): Promise<PartnerSubscriberEngagementReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<PartnerSubscriberEngagementReport>>(
    'reports/partner-engagement',
    '',
    {
      method: 'post',
      body: {
        startDate: dto.startDate,
        endDate: dto.endDate,
      },
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate partner subscriber engagement report');
  }

  return response.result;
};
export const generatePartnerQuotaReport = async (): Promise<PartnerQuotaReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<PartnerQuotaReport>>(
    'reports/partner-quota',
    '',
    {
      method: 'post',
      body: {},
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate partner quota and usage report');
  }

  return response.result;
};
export const generatePartnerApiUsageReport = async (dto: ReportFilterDto): Promise<PartnerApiUsageReport> => {
  const response = await gnpAdminUserHttpClient<BaseApiResponse<PartnerApiUsageReport>>(
    'reports/partner-api-usage',
    '',
    {
      method: 'post',
      body: {
        partnerId: dto.partnerId ?? null,
        startDate: dto.startDate,
        endDate: dto.endDate,
      },
    },
  );

  if (!response?.success || !response.result) {
    throw new Error(response?.message || 'Unable to generate partner API usage report');
  }

  return response.result;
};

// 5. Marketing & Campaigns
export const generateCampaignPerformanceReport = async (dto: ReportFilterDto) => getMockReportData('campaign_performance', dto);
export const generateCouponUsageReport = async (dto: ReportFilterDto) => getMockReportData('coupon_usage', dto);
export const generateAffiliatePerformanceReport = async (dto: ReportFilterDto) => getMockReportData('affiliate_performance', dto);
export const generateAffiliatePayoutReport = async (dto: ReportFilterDto) => getMockReportData('affiliate_payout_reconciliation', dto);
export const generatePushNotificationReport = async (dto: ReportFilterDto) => getMockReportData('push_notification_analytics', dto);

// 6. Historical Archives & AI RAG
export const generateArchiveRagReport = async (dto: ReportFilterDto) => getMockReportData('archive_rag_intelligence', dto);
export const generateInstitutionalArchiveCreditsReport = async (dto: ReportFilterDto) => getMockReportData('institutional_archive_credits', dto);

// 7. Interactive Games & Puzzles
export const generateGamesEngagementReport = async (dto: ReportFilterDto) => getMockReportData('games_engagement_retention', dto);

// 8. Admin & Security Audits
export const generateAdminRolesReport = async () => getMockReportData('admin_roles', {});
export const generateApiKeyAuditReport = async (dto: ReportFilterDto) => getMockReportData('api_key_audit', dto);
export const generateSecurityAuditLogsReport = async (dto: ReportFilterDto) => getMockReportData('security_audit_logs', dto);
export const generateSupportTicketsSlaReport = async (dto: ReportFilterDto) => getMockReportData('support_tickets_sla', dto);

export const sendPartnerInvoiceAsEmail = async (_payload: ReportFilterDto) => {
  return true;
};

export const getMockPartnersDirectory = () => MOCK_PARTNERS_LIST;
